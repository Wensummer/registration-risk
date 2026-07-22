import type { MenuResponse } from '#/api/account/types';

/** 仅用于脱离主应用时的本地开发菜单。 */
export const localMenus: MenuResponse[] = [
  {
    id: '1',
    menuName: '监管总览',
    icon: 'ep:data-analysis',
    url: '/overview',
    menuType: 1,
    visual: 0,
    orderBy: 0,
  },
  {
    id: '2',
    menuName: '规则配置',
    icon: 'ep:setting',
    menuType: 0,
    visual: 0,
    orderBy: 1,
    children: [
      {
        id: '21',
        menuName: '统一规则引擎',
        icon: 'ep:list',
        url: '/rule-engine',
        menuType: 1,
        visual: 0,
        orderBy: 0,
      },
      {
        id: '22',
        menuName: '审核工作台',
        icon: 'ep:collection-tag',
        url: '/rule-labels',
        menuType: 1,
        visual: 0,
        orderBy: 1,
      },
    ],
  },
];