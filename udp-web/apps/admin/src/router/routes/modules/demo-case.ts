import type { RouteRecordRaw } from 'vue-router';

import { BasicLayout } from '#/layouts';
import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'ic:baseline-preview',
      keepAlive: true,
      order: 1000,
      title: $t('page.demoCase.title'),
    },
    name: 'DemoCase',
    path: '/demo-case',
    children: [
      {
        name: 'SealUsage',
        path: '/demo-case/seal-usage',
        component: () => import('#/views/demo-case/seal-usage/index.vue'),
        meta: {
          affixTab: true,
          icon: 'mdi:seal',
          title: $t('page.demoCase.sealUsage'),
        },
      },
      {
        name: 'ButtonDemo',
        path: '/demo-case/button',
        component: () => import('#/views/demo-case/button/index.vue'),
        meta: {
          icon: 'mdi:button-cursor',
          title: $t('page.demoCase.button'),
        },
      },
      {
        name: 'ContainerDemo',
        path: '/demo-case/container',
        component: () => import('#/views/demo-case/container/index.vue'),
        meta: {
          icon: 'mdi:view-dashboard',
          title: $t('page.demoCase.container'),
        },
      },
      {
        name: 'LinkDemo',
        path: '/demo-case/link',
        component: () => import('#/views/demo-case/link/index.vue'),
        meta: {
          icon: 'mdi:link',
          title: $t('page.demoCase.link'),
        },
      },
      {
        name: 'ScrollbarDemo',
        path: '/demo-case/scrollbar',
        component: () => import('#/views/demo-case/scrollbar/index.vue'),
        meta: {
          icon: 'mdi:drag-vertical',
          title: $t('page.demoCase.scrollbar'),
        },
      },
      {
        name: 'TypographyDemo',
        path: '/demo-case/typography',
        component: () => import('#/views/demo-case/typography/index.vue'),
        meta: {
          icon: 'mdi:format-font',
          title: $t('page.demoCase.typography'),
        },
      },
      {
        name: 'LayoutDemo',
        path: '/demo-case/layout',
        component: () => import('#/views/demo-case/layout/index.vue'),
        meta: {
          icon: 'mdi:view-column',
          title: $t('page.demoCase.layout'),
        },
      },
      {
        name: 'TableDemo',
        path: '/demo-case/table',
        component: () => import('#/views/demo-case/table/index.vue'),
        meta: {
          icon: 'mdi:table',
          title: $t('page.demoCase.table'),
        },
      },
      {
        name: 'TagDemo',
        path: '/demo-case/tag',
        component: () => import('#/views/demo-case/tag/index.vue'),
        meta: {
          icon: 'mdi:tag-multiple',
          title: $t('page.demoCase.tag'),
        },
      },
      {
        name: 'ProgressDemo',
        path: '/demo-case/progress',
        component: () => import('#/views/demo-case/progress/index.vue'),
        meta: {
          icon: 'mdi:progress-clock',
          title: $t('page.demoCase.progress'),
        },
      },
      {
        name: 'TreeDemo',
        path: '/demo-case/tree',
        component: () => import('#/views/demo-case/tree/index.vue'),
        meta: {
          icon: 'mdi:file-tree',
          title: $t('page.demoCase.tree'),
        },
      },
      {
        name: 'PaginationDemo',
        path: '/demo-case/pagination',
        component: () => import('#/views/demo-case/pagination/index.vue'),
        meta: {
          icon: 'mdi:pagination',
          title: $t('page.demoCase.pagination'),
        },
      },
      {
        name: 'BadgeDemo',
        path: '/demo-case/badge',
        component: () => import('#/views/demo-case/badge/index.vue'),
        meta: {
          icon: 'mdi:badge-account',
          title: $t('page.demoCase.badge'),
        },
      },
      {
        name: 'AvatarDemo',
        path: '/demo-case/avatar',
        component: () => import('#/views/demo-case/avatar/index.vue'),
        meta: {
          icon: 'mdi:account-circle',
          title: $t('page.demoCase.avatar'),
        },
      },
      {
        name: 'DescriptionsDemo',
        path: '/demo-case/descriptions',
        component: () => import('#/views/demo-case/descriptions/index.vue'),
        meta: {
          icon: 'mdi:format-list-bulleted',
          title: $t('page.demoCase.descriptions'),
        },
      },
      {
        name: 'SkeletonDemo',
        path: '/demo-case/skeleton',
        component: () => import('#/views/demo-case/skeleton/index.vue'),
        meta: {
          icon: 'mdi:bone',
          title: $t('page.demoCase.skeleton'),
        },
      },
      {
        name: 'EmptyDemo',
        path: '/demo-case/empty',
        component: () => import('#/views/demo-case/empty/index.vue'),
        meta: {
          icon: 'mdi:inbox-remove',
          title: $t('page.demoCase.empty'),
        },
      },
      {
        name: 'CardDemo',
        path: '/demo-case/card',
        component: () => import('#/views/demo-case/card/index.vue'),
        meta: {
          icon: 'mdi:card-outline',
          title: $t('page.demoCase.card'),
        },
      },
    ],
  },
];

export default routes;