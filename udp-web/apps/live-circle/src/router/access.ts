import type {
  ComponentRecordType,
  GenerateMenuAndRoutesOptions,
  RouteRecordRaw,
  RouteRecordStringComponent,
} from '@udp/types';

import type { MenuResponse } from '#/api/account/types';

import { generateAccessible } from '@udp/access';
import { preferences } from '@udp/preferences';
import { useAccessStore } from '@udp/stores';

import { getAllMenusApi } from '#/api/account';
import { IFrameView, WujieLayout } from '#/layouts';
import { isWujieMode } from '#/utils/wujieHelper';

const forbiddenComponent = () => import('#/views/_core/fallback/forbidden.vue');

/**
 * 对于组件为空的路由，检查对应的 view 文件是否存在，存在则补上组件路径
 */
function fillEmptyComponents(
  routes: RouteRecordStringComponent[],
  pageMap: ComponentRecordType,
) {
  routes.forEach((route) => {
    if (!route.component && route.meta?.path) {
      const viewPath = `../views${route.meta.path}/index.vue`;
      if (pageMap[viewPath]) {
        route.component = viewPath;
      }
    }
    if (route.children) {
      fillEmptyComponents(route.children, pageMap);
    }
  });
}

async function generateAccess(options: GenerateMenuAndRoutesOptions) {
  const pageMap: ComponentRecordType = import.meta.glob('../views/**/*.vue');

  const layoutMap: ComponentRecordType = {
    WujieLayout,
    IFrameView,
  };

  const accessStore = useAccessStore();

  // 格式化静态路由
  const staticRoutes: RouteRecordStringComponent[] = formatStaticRoutes(
    options.routes,
  );

  return await generateAccessible(preferences.app.accessMode, {
    ...options,
    fetchMenuListAsync: async () => {
      const applicationId = options.applicationId || '1';

      const menuRes = await getAllMenusApi(applicationId);

      const syncMenus = formatMenu(menuRes);

      // 对于组件为空的路由，检查对应的 view 文件是否存在，存在则补上组件路径
      fillEmptyComponents(syncMenus, pageMap);

      // 去重：确保路由名全局唯一
      deduplicateRouteNames(syncMenus);

      const accessCodes = accessStore.accessCodes;
      const permissionCodes = [
        ...new Set([...accessCodes, ...setPermissionCode(menuRes)]),
      ];
      accessStore.setAccessCodes(permissionCodes);

      return [...staticRoutes, ...syncMenus];
    },
    forbiddenComponent,
    layoutMap,
    pageMap,
  });
}

/**
 * 静态菜单数据格式化
 */
function formatStaticRoutes(
  routes: RouteRecordRaw[],
): RouteRecordStringComponent[] {
  return routes.map((item) => {
    const { component: _component, children: _children, ...rest } = item;

    const route: RouteRecordStringComponent = {
      ...rest,
      path: item.path,
      name: item.name,
      component: item.children?.length ? '' : `../views${item.path}/index.vue`,
      meta: item.meta,
    };

    if (item.children) {
      route.children = formatStaticRoutes(item.children);
    }

    return route;
  });
}

/**
 * 获取组件路径
 */
function getComponentPath(menu: MenuResponse): string {
  const { hasVisibleChildren } = checkChildren(menu);
  if (hasVisibleChildren) {
    return '';
  }

  return menu.component || `../views${menu.url}/index.vue`;
}

/**
 * 动态菜单数据格式化
 */
function formatMenu(
  menus: MenuResponse[],
  parent?: any,
): RouteRecordStringComponent[] {
  return menus
    .filter((menu) => menu.menuType !== 2)
    .map((menu) => {
      return menuToRoute({ menu, parent }) as RouteRecordStringComponent;
    });
}

/**
 * 计算菜单层级
 */
function calculateMenuLevel(menu: MenuResponse, parent?: any): number {
  if (menu.menuType === 0) {
    return 0;
  }

  if (!parent) {
    return 1;
  }

  const parentLevel = parent.meta?.menuLevel;
  const parentMenuType = parent.menuType;
  const parentIsGroup = parent.meta?.isGroup || parentMenuType === 0;

  if (parentIsGroup || parentMenuType === 0) {
    return 1;
  }

  if (parentLevel !== undefined && parentLevel !== null) {
    if (parentLevel === 0) return 1;
    if (parentLevel === 1) return 2;
    if (parentLevel === 2) return 3;
    return parentLevel + 1;
  }

  if (parentMenuType === 1) {
    return 2;
  }

  return 1;
}

/**
 * 根据层级获取缩进值
 */
function getIndentByLevel(level: number): number {
  const indentMap: Record<number, number> = {
    0: 0,
    1: 0,
    2: 16,
    3: 24,
  };
  return indentMap[level] || 0;
}

/**
 * 菜单转路由
 */
function menuToRoute({
  menu,
  parent,
}: {
  menu: MenuResponse;
  parent?: any;
}): RouteRecordStringComponent & { children?: RouteRecordStringComponent[] } {
  const appCode = import.meta.env.VITE_APP_CODE;

  let path: string;
  if (menu.url?.startsWith('http')) {
    path = `/${menu.id}`;
  } else if (appCode && isWujieMode()) {
    path = menu.url
      ? `/${appCode}${menu.url}`
      : `/${appCode}/${menu.id}`;
  } else {
    path = menu.url || `/${menu.id}`;
  }

  const { hasVisibleChildren, hasChildren } = checkChildren(menu);

  // 用 url 最后一段作为路由名，与原静态路由名一致（如 /eventCenter/checkOrder → checkOrder）
  const urlLastSegment = menu.url ? menu.url.split('/').filter(Boolean).pop() || '' : '';
  const name = urlLastSegment || menu.id || menu.menuName;

  const componentPath =
    hasChildren && !hasVisibleChildren
      ? ''
      : getComponentPath(menu);

  const menuLevel = calculateMenuLevel(menu, parent);
  const indent = getIndentByLevel(menuLevel);

  const route: RouteRecordStringComponent & {
    children?: RouteRecordStringComponent[];
  } = {
    path: (menu as any).isHideChildrenInMenu ? '' : path,
    name,
    component: componentPath,
    meta: {
      title: menu.menuName,
      icon: menu.icon,
      isGroup: menu.menuType === 0,
      order: menu.orderBy || 0,
      hideInMenu: menu.visual === 1,
      hideInTab: false,
      ...(parent?.meta?.hideChildrenInMenu ? { activePath: parent.path } : {}),
      hideChildrenInMenu: hasChildren && !hasVisibleChildren,
      path: menu.url,
      ignoreAccess: menu.stopUse === 1,
      menuLevel,
      indent,
      ...(menu.target === '新窗口' &&
        menu.url?.startsWith('http') && {
        link: menu.url,
      }),
      ...(menu.target === 'IFRAME' &&
        menu.url?.startsWith('http') && {
        iframeSrc: menu.url,
      }),
    },
  };

  if (hasChildren) {
    route.children = formatMenu(menu.children || [], route);
  }

  return route;
}

/**
 * 路由名去重，确保全局唯一
 * 遍历所有路由，如果发现重复名称，给子路由加后缀
 */
function deduplicateRouteNames(routes: RouteRecordStringComponent[]) {
  const usedNames = new Set<string>();

  const walk = (routeList: RouteRecordStringComponent[]) => {
    routeList.forEach((route) => {
      let routeName = route.name as string;
      if (usedNames.has(routeName)) {
        const newName = `${routeName}_dup`;
        console.warn(`[access] 路由名重复，"${routeName}" 重命名为 "${newName}"，path: ${route.path}`);
        route.name = newName;
        routeName = newName;
      }
      usedNames.add(routeName);
      if (route.children) {
        walk(route.children);
      }
    });
  };

  walk(routes);
}

/**
 * 检查子菜单
 */
function checkChildren(menu: MenuResponse) {
  let hasChildren = false;
  let hasVisibleChildren = false;
  if (
    menu.children?.length &&
    menu.children.some((child) => child.menuType !== 2)
  ) {
    hasChildren = true;
    if (menu.children.some((child) => child.visual !== 1)) {
      hasVisibleChildren = true;
    }
  }
  return {
    hasChildren,
    hasVisibleChildren,
  };
}

/**
 * 设置权限码
 */
function setPermissionCode(menus: MenuResponse[]): string[] {
  const permissionCodes: string[] = [];

  const extractPermissionCodes = (menuList: MenuResponse[]) => {
    menuList.forEach((menu) => {
      if (menu.menuType === 2 && menu.permissionCode) {
        permissionCodes.push(menu.permissionCode);
      }

      if (menu.children && menu.children.length > 0) {
        extractPermissionCodes(menu.children);
      }
    });
  };

  extractPermissionCodes(menus);
  return permissionCodes;
}

export { generateAccess };
