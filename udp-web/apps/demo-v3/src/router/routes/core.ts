import type { RouteRecordRaw } from 'vue-router';

const BasicLayout = () => import('#/layouts/basic.vue');
const WujieLayout = () => import('#/layouts/wujie-layout.vue');

function isWujieMode(): boolean {
  return !!(window?.__POWERED_BY_WUJIE__ || window?.$wujie);
}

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
  {
    component: isWujieMode() ? WujieLayout : BasicLayout,
    meta: {
      title: '首页',
    },
    name: 'Root',
    path: '/',
    children: [],
  },
];

export { coreRoutes, fallbackNotFoundRoute };
