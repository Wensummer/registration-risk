/**
 * 无界微前端相关配置工具
 * @description 处理无界应用挂载、路由跳转、事件监听等
 */
import type { Router } from 'vue-router';

import { useAccessStore } from '@udp/stores';

import type { MenuResponse } from '#/api/account/types';

export const nonMenuUrls: string[] = [];

/** 缓存无界传入的菜单数据，供路由守卫使用 */
let cachedWujieMenus: MenuResponse[] | null = null;

/**
 * 获取无界传入的菜单数据
 * @returns 菜单树数据（MenuResponse[]），非无界环境返回 null
 */
export function getWujieMenus(): MenuResponse[] | null {
  return cachedWujieMenus;
}

/**
 * 检查是否在无界环境中运行
 */
export function isWujieMode(): boolean {
  return !!(window?.__POWERED_BY_WUJIE__ || window?.$wujie);
}

/**
 * 获取无界传入的 props
 */
export function getWujieProps(): Record<string, any> {
  if (!isWujieMode()) {
    return {};
  }
  return window.$wujie?.props || {};
}

/**
 * 将树形菜单数据平铺为一维数组
 */
function flattenMenus(treeMenus: any[]): any[] {
  const result: any[] = [];

  function traverse(menus: any[]) {
    if (!Array.isArray(menus)) return;
    menus.forEach((menu) => {
      result.push(menu);
      if (menu.children && Array.isArray(menu.children)) {
        traverse(menu.children);
      }
    });
  }

  traverse(treeMenus);
  return result;
}

/**
 * 无界应用挂载时的统一初始化入口
 * @param router - Vue Router 实例
 */
export function setupWujieIntegration(router: Router): {
  cleanup: () => void;
  initialRoute: string | null;
} {
  if (!isWujieMode()) {
    console.log('[wujie] 不在无界环境中运行');
    return {
      cleanup: () => {},
      initialRoute: null,
    };
  }

  console.log('[wujie] 在无界环境中运行');
  const props = getWujieProps();
  console.log('[wujie] 无界传入的 props:', props);

  // 使用主应用直接传入的权限码
  if (props.permissionCodes && Array.isArray(props.permissionCodes)) {
    const accessStore = useAccessStore();
    const mergedCodes = [...new Set([...accessStore.accessCodes, ...props.permissionCodes])];
    accessStore.setAccessCodes(mergedCodes);
    console.log('[wujie] 权限码初始化完成，共', mergedCodes.length, '个');
  }

  // 获取初始路由路径
  // 优先从 routeQuery 中获取，如果没有则从 routePath 获取
  let initialRoute: string | null = null;

  if (props.routeQuery && Object.keys(props.routeQuery).length > 0) {
    // 如果有 routeQuery，可以从中获取路由信息
    console.log('[wujie] routeQuery:', props.routeQuery);
  }

  // 从主应用菜单数据中提取路由信息
  const allMenuUrls: string[] = [];
  if (props.menus && Array.isArray(props.menus)) {
    cachedWujieMenus = props.menus;
    const flattenedMenus = flattenMenus(props.menus);
    const nonMenuList = flattenedMenus.filter(
      (item: any) => item.visual === 1 && item.menuType === 1,
    );
    nonMenuList.forEach((item: any) => {
      if (item.url) nonMenuUrls.push(item.url);
    });
    flattenedMenus.forEach((item: any) => {
      if (item.url) allMenuUrls.push(item.url);
    });
  }

  // 监听子应用路由变化，通知主应用
  const cleanupRouteGuard = router.afterEach((to) => {
    // 只处理属于当前子应用的路由
    const isOwnRoute = allMenuUrls.some((url) => to.path.includes(url));
    if (!isOwnRoute) return;
    if (props.onSubAppRouteChange) {
      const isNonMenu = nonMenuUrls.find((url) => to.path.includes(url));
      if (!isNonMenu) {
        // 拼接 appCode 前缀，用于主应用菜单和 tabbar 高亮
        const fullPath = `${to.path}`;
        console.log('[wujie] wggl通知主应用路由变化:', fullPath);
        props.onSubAppRouteChange({ to: fullPath });
      }
    }
  });

  return {
    cleanup: () => {
      cleanupRouteGuard();
    },
    initialRoute,
  };
}

// 扩展 Window 接口类型
declare global {
  interface Window {
    __POWERED_BY_WUJIE__?: boolean;
    $wujie?: {
      props?: Record<string, any>;
      bus?: {
        $on: (event: string, handler: (...args: any[]) => void) => void;
        $off: (event: string, handler?: (...args: any[]) => void) => void;
        $emit: (event: string, ...args: any[]) => void;
      };
    };
  }
}
