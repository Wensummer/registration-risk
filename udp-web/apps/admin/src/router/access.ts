import type {
  ComponentRecordType,
  GenerateMenuAndRoutesOptions,
  RouteRecordRaw,
  RouteRecordStringComponent,
} from '@udp/types';

import type { ApplicationResponse, MenuResponse } from '#/api/login/types';

import { generateAccessible } from '@udp/access';
import { preferences } from '@udp/preferences';
import { useAccessStore, useUserStore } from '@udp/stores';
import { cloneDeep } from '@udp/utils';

import { getAllMenusApi } from '#/api/login';
import { requestClient } from '#/api/request';
import { BasicLayout, IFrameView } from '#/layouts';

const forbiddenComponent = () => import('#/views/_core/fallback/forbidden.vue');

const isFileId = (val: string | undefined) => {
  if (!val) return false;
  return !val.startsWith('http') && !val.startsWith('/') && !val.startsWith('data:') && !val.includes(':');
};

async function resolveMenuIcons(menus: MenuResponse[]) {
  const promises: Promise<void>[] = [];
  const resolve = (menu: MenuResponse) => {
    if (isFileId(menu.icon)) {
      promises.push(
        requestClient
          .get(`/api/common/preview/file?id=${encodeURIComponent(menu.icon!)}`, {
            responseType: 'blob',
            responseReturn: 'raw',
          })
          .then((res) => {
            menu.icon = URL.createObjectURL(res.data);
          })
          .catch(() => {}),
      );
    }
    menu.children?.forEach(resolve);
  };
  menus.forEach(resolve);
  await Promise.all(promises);
}

async function generateAccess(options: GenerateMenuAndRoutesOptions) {
  const pageMap: ComponentRecordType = import.meta.glob('../views/**/*.vue');

  const layoutMap: ComponentRecordType = {
    BasicLayout,
    IFrameView,
  };

  const accessStore = useAccessStore();

  const staticRoutes: RouteRecordStringComponent[] = formatStaticRoutes(
    options.routes,
  );

  return await generateAccessible(preferences.app.accessMode, {
    ...options,
    fetchMenuListAsync: async () => {
      const applicationId = options.applicationId || '1';
      const menuRes = await getAllMenusApi(applicationId);
      await resolveMenuIcons(menuRes); 
      // fjl modify
      // 内置应用（后台管理）菜单处理
      // 存储原始菜单数据（包含隐藏菜单，用于传递给子应用）
      accessStore.setRawAccessMenus(applicationId, menuRes as any);
      const syncMenus = formatMenu(menuRes, applicationId);
      const currentAppPermissionCodes = setPermissionCode(menuRes);
      // 按应用存储权限码
      accessStore.setRawAccessCodes(applicationId, currentAppPermissionCodes);
      // 合并所有应用的权限码（用于全局权限判断）
      const accessCodes = accessStore.accessCodes;
      const permissionCodes = [
        ...new Set([...accessCodes, ...currentAppPermissionCodes]),
      ];
      accessStore.setAccessCodes(permissionCodes);

      // 检查菜单是否为空
      // const isEmptyMenus = !syncMenus || syncMenus.length === 0;

      // 如果菜单为空，提示用户
      // if (isEmptyMenus) {
      //   ElMessage.warning(`当前账号暂无可用菜单，请联系管理员分配权限`);
      // }

      // fjl modify
      if (
        preferences.header.hasSystemNav &&
        accessStore.accessSystemNavs?.length
      ) {
        // fjl modify
        // 首页不添加到任何应用的 children 中，保持独立
        const menus = [...syncMenus];
        const newApplications = accessStore.accessSystemNavs.map((item) => {
          return {
            ...item,
            ...(item?.meta?.id === applicationId ? { children: menus } : {}),
          };
        });
        accessStore.setAccessSystemNavs(newApplications);
        // fjl modify
        // 返回时将首页添加到最前面，但不属于任何应用
        return [...hideStaticRoutes(staticRoutes), ...cloneDeep(newApplications)];
      }

      // 当没有系统导航时，也总是包含静态路由，确保首页等基础功能可用
      return [...hideStaticRoutes(staticRoutes), ...syncMenus];
    },
    // 可以指定没有权限跳转403页面
    forbiddenComponent,
    // 如果 route.meta.menuVisibleWithForbidden = true
    layoutMap,
    pageMap,
  });
}

/**
 * 静态菜单数据格式化
 * @param routes
 * @returns
 */
function formatStaticRoutes(
  routes: RouteRecordRaw[],
): RouteRecordStringComponent[] {
  return routes.map((item) => {
    // 创建一个基础路由对象，排除 component 和 children 属性
    const { component: _component, children: _children, ...rest } = item;

    // 构建符合 RouteRecordStringComponent 类型的路由对象
    const route: RouteRecordStringComponent = {
      ...rest,
      path: item.path,
      name: item.name,
      // 如果有子路由，component 设为空字符串，否则设置为相应的组件路径
      component: item.children?.length ? '' : `../views${item.path}/index.vue`,
      meta: item.meta,
    };

    // 递归处理子路由
    if (item.children) {
      route.children = formatStaticRoutes(item.children);
    }

    return route;
  });
}

/**
 * 将静态路由标记为隐藏（仅用于路由注册，不显示在菜单中）
 */
function hideStaticRoutes(
  routes: RouteRecordStringComponent[],
): RouteRecordStringComponent[] {
  return routes.map((route) => ({
    ...route,
    meta: { ...route.meta, hideInMenu: true },
    children: route.children
      ? route.children.map((child) => ({
          ...child,
          meta: { ...child.meta, hideInMenu: true },
        }))
      : [],
  }));
}

export function formatApplication(applications: ApplicationResponse[]) {
  // const accessStore = useAccessStore();
  const userStore = useUserStore();
  const accessStore = useAccessStore();
  return applications.map((item) => {
    return {
      name: item.appName,
      path: item.appType === 1 ? item.url : `/${item.appCode}_${item.id}`,
      meta: {
        appCode: item.appCode,
        title: item.appName,
        icon: item.icon,
        id: item.id,
        url: typeof item.url === 'string' ? item.url : '', // fjl modify
        openInNewWindow: item.appType === 1,
        ...(item.appType === 1 && {
          link: `${item.url}?centerToken=${accessStore.accessToken}`,
        }),
      },
      component: '',
      children: [],
    };
  });
}

/**
 * 获取组件路径
 * @param menu 菜单对象
 * @param applicationId 应用ID
 * @returns 组件路径
 */
function getComponentPath(menu: MenuResponse, applicationId: string): string {
  // 如果有子菜单，返回空字符串
  const { hasVisibleChildren } = checkChildren(menu);
  if (hasVisibleChildren) {
    return '';
  }

  // 如果是内置应用（后台管理）
  // 严格检查：applicationId 必须是字符串 '1'
  const isBuiltInApp = applicationId === '1' || String(applicationId) === '1';

  if (isBuiltInApp) {
    return menu.component || `../views${menu.url}/index.vue`;
  }

  // 其他情况返回wujie_submenu组件（仅用于非内置应用的微前端）
  return '../views/wujie-submenu/index.vue';
}

/**
 * 动态菜单数据格式化
 * @param menus
 * @returns
 */
function formatMenu(
  menus: MenuResponse[],
  applicationId: string,
  parent?: any,
): RouteRecordStringComponent[] {
  const accessStore = useAccessStore();
  const applicationInfo = accessStore.accessSystemNavs.find(
    (item) => item?.meta?.id === applicationId,
  );

  return menus
    .filter((menu) => menu.menuType !== 2)
    .map((menu) => {
      // 传递 applicationId 和 applicationInfo，确保递归时 applicationId 不会丢失
      const route = menuToRoute({
        menu,
        parent,
        applicationInfo,
        applicationId,
      });
      return route as RouteRecordStringComponent;
    });
}

/**
 * 计算菜单层级
 * @param menu 菜单对象
 * @param parent 父菜单对象（可能是 MenuResponse 或 route 对象）
 * @returns 菜单层级：0=分类，1=一级菜单，2=二级菜单，3=三级菜单
 */
function calculateMenuLevel(menu: MenuResponse, parent?: any): number {
  // 分类不算菜单层级，返回 0
  if (menu.menuType === 0) {
    return 0;
  }

  // 如果没有父菜单，则是一级菜单
  if (!parent) {
    return 1;
  }

  // 优先使用 parent.meta?.menuLevel（route 对象的情况）
  const parentLevel = parent.meta?.menuLevel;

  // 如果 parent 是 MenuResponse 对象，检查 menuType
  const parentMenuType = parent.menuType;
  const parentIsGroup = parent.meta?.isGroup || parentMenuType === 0;

  // 一级菜单：父级是分类（menuType=0 或 isGroup=true）
  if (parentIsGroup || parentMenuType === 0) {
    return 1;
  }

  // 如果父级有 menuLevel，则基于父级层级计算
  if (parentLevel !== undefined && parentLevel !== null) {
    if (parentLevel === 0) {
      return 1; // 父级是分类，当前是一级菜单
    }
    if (parentLevel === 1) {
      return 2; // 父级是一级菜单，当前是二级菜单
    }
    if (parentLevel === 2) {
      return 3; // 父级是二级菜单，当前是三级菜单
    }
    // 继续递归（支持更深层级）
    return parentLevel + 1;
  }

  // 如果父级是 MenuResponse 且 menuType=1，尝试递归计算
  if (parentMenuType === 1) {
    // 如果父级没有 menuLevel，默认认为父级是一级菜单
    return 2;
  }

  // 默认返回一级菜单
  return 1;
}

/**
 * 根据层级获取缩进值
 * @param level 菜单层级
 * @returns 缩进值（px）
 */
function getIndentByLevel(level: number): number {
  const indentMap: Record<number, number> = {
    0: 0, // 分类
    1: 0, // 一级菜单
    2: 16, // 二级菜单：16px
    3: 24, // 三级菜单：24px
  };
  return indentMap[level] || 0;
}

/**
 * 解析路由路径
 */
function resolveRoutePath(menu: MenuResponse, applicationInfo?: any): string {
  if (menu.url?.startsWith('http')) {
    return `/${menu.id}`;
  }
  if (
    applicationInfo?.meta?.id !== '1' &&
    applicationInfo?.meta?.appCode &&
    typeof applicationInfo?.meta?.appCode === 'string'
  ) {
    return menu.url
      ? `/${applicationInfo?.meta?.appCode}${menu.url}`
      : `/${applicationInfo?.meta?.appCode}/${menu.id}`;
  }
  return menu.url || `/${menu.id}`;
}

/**
 * 构建路由 meta 信息
 */
function buildRouteMeta(
  menu: MenuResponse,
  parent: any,
  hasChildren: boolean,
  hasVisibleChildren: boolean,
  componentApplicationId: string | undefined,
  applicationInfo: any,
  menuLevel: number,
  indent: number,
): Record<string, any> {
  const meta: Record<string, any> = {
    title: menu.menuName,
    icon: menu.icon,
    isGroup: menu.menuType === 0,
    order: menu.orderBy || 0,
    hideInMenu: menu.visual === 1, // visual: 0=可见, 1=隐藏
    hideInTab: false,
    hideChildrenInMenu: hasChildren && !hasVisibleChildren,
    path: typeof menu.url === 'string' ? menu.url : '', // fjl modify
    // 如果菜单被停用，则隐藏
    ignoreAccess: menu.stopUse === 1, // stopUse: 0=启用, 1=停用
    menuLevel,
    indent,
  };

  if (parent?.meta?.hideChildrenInMenu) {
    meta.activePath = parent.path;
  }

  // 仅对外部子应用（applicationId !== '1'）生效
  if (componentApplicationId !== '1' && applicationInfo?.meta?.appCode) {
    meta.componentKey = applicationInfo.meta.appCode as string;
  }

  // 根据 target 设置外链或 iframe
  if (menu.target === '新窗口' && menu.url?.startsWith('http')) {
    meta.link = menu.url;
  }
  if (menu.target === 'IFRAME' && menu.url?.startsWith('http')) {
    meta.iframeSrc = menu.url;
  }

  // 2026年7月1日 fjl modify 指定应用全宽展示：隐藏左侧菜单 + 内容区顶满（去除外层默认 padding）
  // hideSidebar：在 use-mixed-menu.ts 的 sidebarVisible 中判断
  // hideContentPadding：在 basic/layout.vue 中据此把内容区 padding 置 0
  const FULL_CONTENT_APP_CODES = ['ai-agent'];
  if (
    componentApplicationId !== '1' &&
    applicationInfo?.meta?.appCode &&
    FULL_CONTENT_APP_CODES.includes(applicationInfo.meta.appCode as string)
  ) {
    meta.hideSidebar = true;
    meta.hideContentPadding = true;
  }

  return meta;
}

function menuToRoute({
  menu,
  parent,
  applicationInfo,
  applicationId,
}: {
  applicationId?: string;
  applicationInfo?: any;
  menu: MenuResponse;
  parent?: any;
}): RouteRecordStringComponent & { children?: RouteRecordStringComponent[] } {
  const { hasVisibleChildren, hasChildren } = checkChildren(menu);

  const currentApplicationId = applicationId || applicationInfo?.meta?.id;
  const name = `${currentApplicationId || ''}-${menu.id}`;
  const componentApplicationId = applicationId || applicationInfo?.meta?.id;
  const componentPath =
    hasChildren && !hasVisibleChildren
      ? ''
      : getComponentPath(menu, componentApplicationId);

  const menuLevel = calculateMenuLevel(menu, parent);
  const indent = getIndentByLevel(menuLevel);
  const path = resolveRoutePath(menu, applicationInfo);

  const route: RouteRecordStringComponent & {
    children?: RouteRecordStringComponent[];
  } = {
    path: (menu as any).isHideChildrenInMenu ? '' : path,
    name: hasChildren && !hasVisibleChildren ? `${name}Parent` : name,
    component: componentPath,
    meta: buildRouteMeta(
      menu,
      parent,
      hasChildren,
      hasVisibleChildren,
      componentApplicationId,
      applicationInfo,
      menuLevel,
      indent,
    ),
  };

  // 递归处理子菜单
  if (hasChildren) {
    // 按上面隐藏子菜单数据格式，有隐藏子菜单时，component 设为空字符串，且实际component通过第一个子菜单实现
    if (!hasVisibleChildren && menu.children) {
      menu.children.unshift({
        ...menu,
        children: [],
        isHideChildrenInMenu: true,
      } as any);
    }

    // 关键修复：递归时传递 applicationId，而不是 applicationInfo?.meta?.id
    // 这样可以确保即使 applicationInfo 为 null，applicationId 也不会丢失
    const childApplicationId = applicationId || applicationInfo?.meta?.id;
    route.children = formatMenu(menu.children || [], childApplicationId, route);
  }

  return route;
}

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
 * @param menus
 * @returns
 */
function setPermissionCode(menus: MenuResponse[]) {
  const permissionCodes: string[] = [];

  // 递归遍历菜单树，提取所有menuType === 2的菜单的permissionCode
  const extractPermissionCodes = (menuList: MenuResponse[]) => {
    menuList.forEach((menu) => {
      // 如果是按钮类型(menuType === 2)且有权限码，则添加到结果数组
      if (menu.menuType === 2 && menu.permissionCode) {
        permissionCodes.push(menu.permissionCode);
      }

      // 递归处理子菜单
      if (menu.children && menu.children.length > 0) {
        extractPermissionCodes(menu.children);
      }
    });
  };

  extractPermissionCodes(menus);
  return permissionCodes;
}

export { generateAccess };
