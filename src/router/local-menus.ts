import type { MenuResponse } from '#/api/account/types';

/** 仅用于脱离主应用时的本地开发菜单。 */
export const localMenus: MenuResponse[] = [
  {
    id: 'registration-risk-overview',
    icon: 'lucide:layout-dashboard',
    menuName: '监管总览',
    menuType: 1,
    orderBy: 10,
    url: '/overview',
  },
  {
    id: 'registration-risk-warnings',
    icon: 'lucide:triangle-alert',
    menuName: '风险预警',
    menuType: 1,
    orderBy: 20,
    url: '/warnings',
  },
  {
    id: 'registration-risk-rectification',
    icon: 'lucide:clipboard-check',
    menuName: '整改工单',
    menuType: 1,
    orderBy: 30,
    url: '/rectification',
  },
  {
    id: 'registration-risk-rule-labels',
    icon: 'lucide:tags',
    menuName: '规则与标签',
    menuType: 1,
    orderBy: 40,
    url: '/rule-labels',
  },
  {
    id: 'registration-risk-topics',
    icon: 'lucide:chart-no-axes-combined',
    menuName: '专题下钻',
    menuType: 1,
    orderBy: 50,
    url: '/topics',
  },
];
