import type { RouteRecordRaw } from 'vue-router';

import { LOGIN_PATH } from '@udp/constants';

import { $t } from '#/locales';

// 核心布局组件同步加载，提升首屏渲染速度
import BasicLayout from '#/layouts/basic.vue';
const AuthPageLayout = () => import('#/views/login/index.vue');
// sso三方认证空白页面
const SSOPageLayout = () => import('#/views/login/sso/index.vue');


/** 全局404页面 */
const fallbackNotFoundRoute: RouteRecordRaw = {
  component: () => import('#/views/_core/fallback/not-found.vue'),
  meta: {
    hideInBreadcrumb: true,
    hideInMenu: true,
    hideInTab: true,
    title: '404',
  },
  name: 'FallbackNotFound',
  path: '/:path(.*)*',
};

/** 基本路由，这些路由是必须存在的 */
const coreRoutes: RouteRecordRaw[] = [
  /**
   * 根路由
   * 使用基础布局，作为所有页面的父级容器，子级就不必配置BasicLayout。
   * 此路由必须存在，且不应修改
   */
  {
    component: BasicLayout,
    meta: {
      title: '首页',
    },
    name: 'Root',
    path: '/',
    redirect: '/navHome', // 2026年6月10日 fjl modify
    children: [
      {
        name: 'WebSocketDebug',
        path: 'ws',
        meta: {
          icon: 'lucide:activity',
          title: 'WebSocket调试',
          hideInMenu: true,
        },
        component: () => import('#/views/system/websocket-debug.vue'),
      },
    ],
  },
  {
    component: AuthPageLayout,
    meta: {
      hideInTab: true,
      title: 'Authentication',
    },
    name: 'Authentication',
    path: '/auth',
    redirect: LOGIN_PATH,
    children: [
      {
        name: 'AuthLogin',
        path: 'login',
        // component: () => import('#/views/_core/authentication/login.vue'),
        component: () => import('#/views/login/components/login-form.vue'),
        meta: {
          title: $t('page.auth.login'),
        },
      },
      // {
      //   name: 'CodeLogin',
      //   path: 'code-login',
      //   component: () => import('#/views/_core/authentication/code-login.vue'),
      //   meta: {
      //     title: $t('page.auth.codeLogin'),
      //   },
      // },
      // {
      //   name: 'QrCodeLogin',
      //   path: 'qrcode-login',
      //   component: () =>
      //     import('#/views/_core/authentication/qrcode-login.vue'),
      //   meta: {
      //     title: $t('page.auth.qrcodeLogin'),
      //   },
      // },
      {
        name: 'UpdatePassword',
        path: 'update-password',
        component: () => import('#/views/login/components/update-password.vue'),
        meta: {
          title: $t('page.auth.updatePassword'),
        },
      },
    ],
  },
  {
    component: SSOPageLayout,
    name: 'SsoAuthentication',
    meta: {
      hideInTab: true,
      title: 'SsoAuthentication',
    },
    path: '/sso',
  }
];

export { coreRoutes, fallbackNotFoundRoute };
