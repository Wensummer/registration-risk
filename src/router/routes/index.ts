import type { RouteRecordRaw } from 'vue-router';

import { traverseTreeValues } from '@udp/utils';

import { coreRoutes, fallbackNotFoundRoute } from './core';

const staticRoutes: RouteRecordRaw[] = [
  {
    component: () => import('#/views/overview/index.vue'),
    meta: {
      icon: 'lucide:layout-dashboard',
      order: 10,
      title: '监管总览',
    },
    name: 'Overview',
    path: '/overview',
  },
  {
    component: () => import('#/views/warnings/index.vue'),
    meta: {
      icon: 'lucide:triangle-alert',
      order: 20,
      title: '风险预警',
    },
    name: 'Warnings',
    path: '/warnings',
  },
  {
    component: () => import('#/views/rectification/index.vue'),
    meta: {
      icon: 'lucide:clipboard-check',
      order: 30,
      title: '整改工单',
    },
    name: 'Rectification',
    path: '/rectification',
  },
  {
    component: () => import('#/views/rule-labels/index.vue'),
    meta: {
      icon: 'lucide:tags',
      order: 40,
      title: '规则与标签',
    },
    name: 'RuleLabels',
    path: '/rule-labels',
  },
  {
    component: () => import('#/views/topics/index.vue'),
    meta: {
      icon: 'lucide:chart-no-axes-combined',
      order: 50,
      title: '专题下钻',
    },
    name: 'Topics',
    path: '/topics',
  },
  {
    component: () => import('#/views/topics/index.vue'),
    meta: {
      hideInMenu: true,
      title: '专题详情',
    },
    name: 'TopicDetail',
    path: '/topics/:topicKey',
  },
  {
    component: () => import('#/views/ai-analysis/index.vue'),
    meta: {
      hideInMenu: true,
      title: 'AI分析详情',
    },
    name: 'AiAnalysis',
    path: '/ai-analysis/:pageKey',
  },
];

const routes: RouteRecordRaw[] = [
  ...coreRoutes,
  ...staticRoutes,
  fallbackNotFoundRoute,
];

const coreRouteNames = traverseTreeValues(coreRoutes, (route) => route.name);

const accessRoutes: RouteRecordRaw[] = [];

export { accessRoutes, coreRouteNames, routes, staticRoutes };
