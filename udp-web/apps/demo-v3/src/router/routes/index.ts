import type { RouteRecordRaw } from 'vue-router';

import { traverseTreeValues } from '@udp/utils';

import { coreRoutes, fallbackNotFoundRoute } from './core';

/** 静态路由列表 */
const staticRoutes: RouteRecordRaw[] = [];

/** 所有路由组成的列表 */
const routes: RouteRecordRaw[] = [
  ...coreRoutes,
  ...staticRoutes,
  fallbackNotFoundRoute,
];

/** 基本路由列表，这些路由不需要进入权限拦截 */
const coreRouteNames = traverseTreeValues(coreRoutes, (route) => route.name);

/** 有权限校验的路由列表，包含动态路由和静态路由 */
const accessRoutes = [...staticRoutes];

export { accessRoutes, coreRouteNames, routes, staticRoutes };
