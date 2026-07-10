import type { RouteRecordRaw } from 'vue-router';

import { traverseTreeValues } from '@udp/utils';

import { coreRoutes, fallbackNotFoundRoute } from './core';

// 核心布局组件同步加载，提升首屏渲染速度
import BasicLayout from '#/layouts/basic.vue';

// const dynamicRouteFiles = import.meta.glob('./modules/**/*.ts', {
//   eager: true,
// });

// 有需要可以自行打开注释，并创建文件夹
// const externalRouteFiles = import.meta.glob('./external/**/*.ts', { eager: true });
// const staticRouteFiles = import.meta.glob('./static/**/*.ts', { eager: true });

/** 动态路由 */
// const dynamicRoutes: RouteRecordRaw[] = mergeRouteModules(dynamicRouteFiles);

/** 外部路由列表，访问这些页面可以不需要Layout，可能用于内嵌在别的系统(不会显示在菜单中) */
// const externalRoutes: RouteRecordRaw[] = mergeRouteModules(externalRouteFiles);
// const staticRoutes: RouteRecordRaw[] = mergeRouteModules(staticRouteFiles);
// fjl modify
const staticRoutes: RouteRecordRaw[] = [
  {
    name: 'HomeRoot',
    meta: {
      hideInMenu: true, // 隐藏父级分组
      isGroup: true,
      title: '首页分组',
    },
    path: '/home-parent',
    children: [
      // 2026年6月10日 fjl modify 注释 Home 路由，不再跳转 /home
      // {
      //   name: 'Home',
      //   path: '/home',
      //   meta: {
      //     icon: 'hx-fill-built-in:home-5-fill',
      //     title: '首页',
      //     affixTab: true,
      //     order: -1000,
      //     hideInMenu: true,
      //     hideSidebar: true, // 2026年6月4日 fjl modify 隐藏左侧菜单
      //   },
      //   component: () => import('#/views/home/index.vue'),
      // },
      {
        name: 'PersonalCenter',
        path: '/personal-center',
        meta: {
          hideInMenu: true,
          icon: 'lucide:user',
          title: '个人中心',
        },
        component: () => import('#/views/personal-center/index.vue'),
      },
    ],
  },
  {
    name: 'NavHome',
    path: '/navHome',
    meta: {
      hideInMenu: true,
      hideInTab: true,
      title: '导航首页',
      noBasicLayout: true,
    },
    component: () => import('#/views/navHome/index.vue'),
  },
  {
    name: 'Screen',
    path: '/screen',
    meta: {
      hideInMenu: true,
      hideInTab: true,
      title: '数据大屏',
      noBasicLayout: true,
    },
    component: () => import('#/views/screen/index.vue'),
  },
];
const externalRoutes: RouteRecordRaw[] = [];

/** 路由列表，由基本路由、外部路由和404兜底路由组成
 *  无需走权限验证（会一直显示在菜单中） */
const routes: RouteRecordRaw[] = [
  ...coreRoutes,
  ...externalRoutes,
  ...staticRoutes,
  fallbackNotFoundRoute,
];

/** 基本路由列表，这些路由不需要进入权限拦截 */
const coreRouteNames = traverseTreeValues(coreRoutes, (route) => route.name);

/** 有权限校验的路由列表，包含动态路由和静态路由 */
const accessRoutes = [...staticRoutes];
export { accessRoutes, coreRouteNames, routes };
