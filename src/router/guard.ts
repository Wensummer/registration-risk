import type { Router } from 'vue-router';

import { preferences } from '@udp/preferences';
import { useAccessStore } from '@udp/stores';
import { startProgress, stopProgress } from '@udp/utils';

import { accessRoutes, coreRouteNames } from '#/router/routes';
import { initCustomIcons } from '#/utils/init-icons';

import { generateAccess } from './access';

import { ElMessage } from 'element-plus';

/**
 * 子应用路由是否已加载的标记
 */
let subAppRoutesLoaded = false;

function setupCommonGuard(router: Router) {
  const loadedPaths = new Set<string>();

  router.beforeEach((to) => {
    to.meta.loaded = loadedPaths.has(to.path);

    if (!to.meta.loaded && preferences.transition?.progress) {
      startProgress();
    }
    return true;
  });

  router.afterEach((to) => {
    loadedPaths.add(to.path);

    if (preferences.transition?.progress) {
      stopProgress();
    }
  });
}

/**
 * 权限访问守卫配置 - 子应用版本
 * 主应用已处理登录认证，子应用只需要加载菜单和路由
 */
function setupAccessGuard(router: Router) {
  router.beforeEach(async (to, from) => {
    const accessStore = useAccessStore();

    // 基本路由，这些路由不需要进入权限拦截
    const isLocalRoot = import.meta.env.DEV && to.name === 'Root';
    if (coreRouteNames.includes(to.name as string) && !isLocalRoot) {
      return true;
    }

    // 使用模块级变量检查路由是否已加载
    if (subAppRoutesLoaded) {
      return true;
    }

    // 初始化自定义图标
    await initCustomIcons();

    console.log('子应用加载菜单和路由...');

    ElMessage({
      duration: 1500,
      message: '正在加载中...',
    });

    // 标记正在加载，防止重复加载
    subAppRoutesLoaded = true;

    // 加载菜单和路由
    try {
      const { accessibleMenus, accessibleRoutes } = await generateAccess({
        router,
        routes: accessRoutes,
      });

      accessStore.setAccessMenus(accessibleMenus);
      accessStore.setAccessRoutes(accessibleRoutes);
    } catch (error) {
      console.error('[guard] 加载菜单路由失败:', error);
      // 加载失败，重置标记允许重试
      subAppRoutesLoaded = false;
    }

    // 标记路由已加载
    accessStore.setIsAccessChecked(true);

    // 本地开发模式：根路径重定向到规则引擎
    if (import.meta.env.DEV && to.path === '/') {
      console.log('[guard] 本地开发模式，根路径重定向到 /rule-engine');
      return { path: '/rule-engine', replace: true };
    }

    // 重定向到目标路由
    const redirectPath = (from.query.redirect ?? to.fullPath) as string;
    let decodedPath = decodeURIComponent(redirectPath);

    // 在 wujie 模式下，如果路径不以 /appCode/ 开头，添加前缀
    const isWujie = !!(window?.__POWERED_BY_WUJIE__ || window?.$wujie);
    const appCode = import.meta.env.VITE_APP_CODE;

    if (isWujie && decodedPath && !decodedPath.startsWith(`/${appCode}/`) && decodedPath !== '/') {
      decodedPath = `/${appCode}${decodedPath.startsWith('/') ? decodedPath : '/' + decodedPath}`;
    }

    console.log('[guard] 重定向路径:', { original: redirectPath, decoded: decodedPath, isWujie });

    // 如果目标路径与当前要去的路径相同，直接放行，避免无限重定向
    if (decodedPath === to.fullPath || decodedPath === to.path) {
      return true;
    }

    return {
      path: decodedPath,
      replace: true,
    };
  });
}

function createRouterGuard(router: Router) {
  setupCommonGuard(router);
  setupAccessGuard(router);
}

export { createRouterGuard };
