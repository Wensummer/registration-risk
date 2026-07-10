import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    meta: {
      icon: 'lucide:stamp',
      order: 10,
      title: '印章签名管理',
    },
    name: 'Seal',
    path: '/sys/seal',
    children: [
      {
        name: 'SealManage',
        path: '/seal-manage',
        component: () => import('#/views/sys/seal/seal-manage/index.vue'),
        meta: {
          icon: 'lucide:shield-check',
          title: '电子印章管理',
        },
      },
      {
        name: 'SignatureManage',
        path: '/signature',
        component: () => import('#/views/sys/seal/signature/index.vue'),
        meta: {
          icon: 'lucide:pen-tool',
          title: '电子签名管理',
        },
      },
    ],
  },
];

export default routes;