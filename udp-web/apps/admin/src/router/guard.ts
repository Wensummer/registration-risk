import type { Router } from 'vue-router';

import { LOGIN_PATH } from '@udp/constants';
import { preferences, updatePreferences } from '@udp/preferences';
import { useAccessStore, useSystemStore, useUserStore } from '@udp/stores';
import { startProgress, stopProgress } from '@udp/utils';

import { ElMessage } from 'element-plus';

import { getAllApplicationsApi } from '#/api/login';
import { $t } from '#/locales';
import { accessRoutes, coreRouteNames } from '#/router/routes';
// import websocketService from '#/utils/websocket';
import { useAuthStore } from '#/store';
import { initCustomIcons } from '#/utils/init-icons';

import { formatApplication, generateAccess } from './access';

import WujieVue from 'wujie-vue3'; // fjl modify

/**
 * 通用守卫配置
 * @param router
 */
function setupCommonGuard(router: Router) {
  // 记录已经加载的页面
  const loadedPaths = new Set<string>();

  router.beforeEach((to) => {
    to.meta.loaded = loadedPaths.has(to.path);

    // 页面加载进度条
    if (!to.meta.loaded && preferences.transition.progress) {
      startProgress();
    }
    return true;
  });

  router.afterEach((to) => {
    // 记录页面是否加载,如果已经加载，后续的页面切换动画等效果不在重复执行

    loadedPaths.add(to.path);

    // 关闭页面加载进度条
    if (preferences.transition.progress) {
      stopProgress();
    }
  });
}

/**
 * 延迟加载其他系统的路由
 */
function scheduleDelayedLoad(
  systems: any[],
  immediateSystemId: string,
  router: Router,
) {
  const needsDelayedLoad = systems.filter(
    (system) =>
      (system?.meta?.id as string) !== immediateSystemId &&
      !system?.meta?.openInNewWindow,
  );
  if (needsDelayedLoad.length === 0) return;

  setTimeout(async () => {
    const loadOtherSystems = needsDelayedLoad.map(async (system) => {
      try {
        const applicationId: string = (system?.meta?.id as string) || '1';
        const { accessibleMenus: menus, accessibleRoutes: routes } =
          await generateAccess({
            router,
            routes: accessRoutes,
            applicationId,
          });
        const accessStore = useAccessStore();
        accessStore.setAccessMenus(menus);
        accessStore.setAccessRoutes(routes);
      } catch (error) {
        console.error(`加载系统 ${system?.meta?.id} 路由失败:`, error);
      }
    });
    await Promise.allSettled(loadOtherSystems);
  }, 100);
}

/**
 * 递归检查菜单树中是否存在指定路径
 */
function menuPathExists(menus: any[], path: string): boolean {
  for (const menu of menus) {
    if (menu.path === path) return true;
    if (menu.children?.length && menuPathExists(menu.children, path)) return true;
  }
  return false;
}

/**
 * 初始化系统路由：加载应用列表、生成路由
 */
async function initSystemRoutes(router: Router, toPath: string) {
  const accessStore = useAccessStore();

  console.log(
    '重新加载。。。。。。。。。。。。。。。',
    toPath,
    toPath.split('/'),
  );

  ElMessage({
    duration: 1500,
    message: `${$t('common.loadingMenu')}...`,
  });

  const applicationRes = await getAllApplicationsApi();
  if (!applicationRes.length) {
    accessStore.setIsAccessChecked(true);
    return;
  }
  accessStore.setAccessSystemNavs(formatApplication(applicationRes));

  // 优先生成当前访问系统的路由，避免刷新404
  const firstPath = toPath.split('/')[1];
  const targetSystem = accessStore.accessSystemNavs.find(
    (item) => item?.meta?.appCode === firstPath,
  );
  const firstAppId = String(accessStore.accessSystemNavs[0]?.meta?.id || '1');
  const immediateSystemId = targetSystem
    ? (targetSystem?.meta?.id as string) || firstAppId
    : firstAppId;

  const { accessibleMenus, accessibleRoutes } = await generateAccess({
    router,
    routes: accessRoutes,
    applicationId: immediateSystemId,
  });
  accessStore.setAccessMenus(accessibleMenus);
  accessStore.setAccessRoutes(accessibleRoutes);

  // 验证配置的首页路由是否在动态菜单中存在
  const systemStore = useSystemStore();
  const currentHomeRoute = systemStore.homeRoute;
  if (currentHomeRoute && currentHomeRoute !== preferences.app.defaultHomePath) {
    const exists = menuPathExists(accessibleMenus, currentHomeRoute);
    if (!exists) {
      systemStore.setHomeRoute(preferences.app.defaultHomePath);
    }
  }

  // 检查目标路由是否已在已加载的系统中注册
  const resolved = router.resolve(toPath);
  const routeNotFound =
    !resolved.name || resolved.name === 'FallbackNotFound';

  if (routeNotFound) {
    // 目标路由不在当前加载的系统中，立即加载所有剩余系统
    const remainingSystems = accessStore.accessSystemNavs.filter(
      (system) =>
        String(system?.meta?.id) !== String(immediateSystemId) &&
        !system?.meta?.openInNewWindow,
    );
    await Promise.allSettled(
      remainingSystems.map(async (system) => {
        try {
          const applicationId = String(system?.meta?.id || '1');
          const { accessibleMenus: menus, accessibleRoutes: routes } =
            await generateAccess({
              router,
              routes: accessRoutes,
              applicationId,
            });
          accessStore.setAccessMenus(menus);
          accessStore.setAccessRoutes(routes);
        } catch (error) {
          console.error(`加载系统 ${system?.meta?.id} 路由失败:`, error);
        }
      }),
    );
  } else {
    // 目标路由已找到，其他系统延迟加载不阻塞首屏
    scheduleDelayedLoad(
      accessStore.accessSystemNavs,
      immediateSystemId,
      router,
    );
  }

  // fjl modify 预加载所有子应用（非内置应用、非新窗口打开的应用）
  accessStore.accessSystemNavs.forEach((app) => {
    if (app.meta?.openInNewWindow) return;
    if (!app.meta?.appCode || !app.meta?.url) return;
    // 跳过内置应用（id 为 '1'）
    if (app.meta?.id === '1') return;
    const appUrl = app.meta.url as string;
    let preloadUrl: string;
    if (appUrl.startsWith('http')) {
      preloadUrl = appUrl;
    } else if (import.meta.env.DEV) {
      // 开发环境：用环境变量配置的子应用域名
      preloadUrl = `${import.meta.env.VITE_SUB_APP_BASE_URL}${appUrl}`;
    } else {
      // 生产环境：用当前页面域名
      preloadUrl = `${window.location.origin}${appUrl}`;
    }
    // console.log('预加载url', app.meta.appCode, preloadUrl);

    WujieVue.preloadApp({
      name: app.meta.appCode as string,
      url: preloadUrl,
    });
  });

  // 标记路由已检查
  accessStore.setIsAccessChecked(true);
}

/**
 * 根据菜单数据调整布局状态
 * - 无菜单：显示顶部栏（可退出登录），隐藏侧边栏
 * - 有菜单：确保侧边栏正常显示
 */
function ensureLayoutState() {
  const accessStore = useAccessStore();
  const hasMenus = accessStore.accessMenus.length > 0;

  if (hasMenus) {
    // 确保侧边栏启用（可能被上次无菜单状态禁用）
    if (!preferences.sidebar.enable) {
      updatePreferences({ sidebar: { enable: true } });
    }
    return;
  }

  // 无菜单：显示顶部栏，隐藏侧边栏
  const updates: any = {
    header: { enable: true, hidden: false },
    sidebar: { enable: false },
  };
  // full-content 模式下 header 会被隐藏，需切换到 mixed-nav
  if (preferences.app.layout === 'full-content') {
    updates.app = { layout: 'mixed-nav' };
  }
  updatePreferences(updates);
}

/**
 * 解析重定向路径
 */
function resolveRedirectPath(to: any, from: any): string {
  return (from.query.redirect ??
    (to.path === preferences.app.defaultHomePath
      ? preferences.app.defaultHomePath
      : to.fullPath)) as string;
}

/**
 * 处理核心路由（登录页等）
 */
function handleCoreRoute(to: any, accessToken: string) {
  if (to.path === LOGIN_PATH && accessToken) {
    const systemStore = useSystemStore();
    return decodeURIComponent(
      (to.query?.redirect as string) ||
      systemStore.homeRoute ||
        preferences.app.defaultHomePath,
    );
  }
  return true;
}

/**
 * 处理未登录用户的路由
 */
function handleNoAccessToken(to: any) {
  if (to.meta.ignoreAccess) return true;

  if (to.fullPath !== LOGIN_PATH) {
    return {
      path: LOGIN_PATH,
      // fjl modify
      query: {},
      replace: true,
    };
  }
  return to;
}

/**
 * 权限访问守卫配置
 * @param router
 */
function setupAccessGuard(router: Router) {
  router.beforeEach(async (to, from) => {
    const accessStore = useAccessStore();
    const userStore = useUserStore();
    const authStore = useAuthStore();
    const systemStore = useSystemStore();

    // 基本路由，这些路由不需要进入权限拦截
    if (coreRouteNames.includes(to.name as string)) {
      return handleCoreRoute(to, accessStore.accessToken);
    }

    // accessToken 检查
    if (!accessStore.accessToken) {
      return handleNoAccessToken(to);
    }

    // 是否已经生成过动态路由
    if (accessStore.isAccessChecked) {
      return true;
    }

    // 生成路由表
    if (!userStore.userInfo) {
      await authStore.fetchUserInfo();
    }
    if (!userStore.accountInfo) {
      await authStore.fetchAccountInfo();
    }
    // 初始化自定义图标 - 必须在路由渲染前完成，否则菜单图标可能不显示
    await initCustomIcons().catch((error) => {
      console.warn('Failed to init custom icons:', error);
    });

    const homeRouteBeforeInit = systemStore.homeRoute;

    if (!accessStore.accessSystemNavs?.length) {
      await initSystemRoutes(router, to.path);
    }

    ensureLayoutState();

    let redirectPath = resolveRedirectPath(to, from);

    // 如果目标是默认首页且存在配置的首页路由，使用配置值
    if (
      redirectPath === preferences.app.defaultHomePath &&
      systemStore.homeRoute &&
      systemStore.homeRoute !== preferences.app.defaultHomePath
    ) {
      redirectPath = systemStore.homeRoute;
    }

    // 如果配置的首页路由在菜单中不存在（被更新为默认），且目标为旧首页，重定向到默认首页
    if (
      homeRouteBeforeInit &&
      homeRouteBeforeInit !== systemStore.homeRoute &&
      redirectPath === homeRouteBeforeInit
    ) {
      redirectPath = systemStore.homeRoute;
    }

    return {
      ...router.resolve(decodeURIComponent(redirectPath)),
      replace: true,
    };
  });
}

/**
 * 项目守卫配置
 * @param router
 */
function createRouterGuard(router: Router) {
  /** 通用 */
  setupCommonGuard(router);
  /** 权限访问 */
  setupAccessGuard(router);
}

export { createRouterGuard };
