const singleRoutes = [
  {
    path: '/actuallyPlace/placeInfo',
    name: 'placeInfo',
    meta: {
      title: '场所信息管理'
    },
    component: () => import('../views/actuallyPlace/placeInfo/index.vue')
  },
  {
    path: '/actuallyPlace/placeType',
    name: 'placeType',
    meta: {
      title: '场所类型配置'
    },
    component: () => import('../views/actuallyPlace/placeType/index.vue')
  },
  {
    path: '/basicDataReview/cancellationPopulationReview',
    name: 'cancellationPopulationReview',
    meta: {
      title: '注销人口审核'
    },
    component: () => import('../views/data-review/cancellation-population/index.vue')
  },
  {
    path: '/basicDataReview/newConstructionReview',
    name: 'newConstructionReview',
    meta: {
      title: '新增建筑物审核'
    },
    component: () => import('../views/data-review/new-construction/index.vue')
  },
  {
    path: '/basicDataReview/newPopulationReview',
    name: 'newPopulationReview',
    meta: {
      title: '新增人口审核'
    },
    component: () => import('../views/data-review/new-population/index.vue')
  },
  {
    path: '/builddManageMenu/alredyChaim',
    name: 'alredyChaim',
    meta: {
      title: '已认领建筑物'
    },
    component: () => import('../views/syrk_yz/alreadyChaim.vue')
  },
  {
    path: '/builddManageMenu/chaimrk',
    name: 'chaimrk',
    meta: {
      title: '待认领建筑物'
    },
    component: () => import('../views/syrk_yz/chaim.vue')
  },
  {
    path: '/builddManageMenu/constructionOverview',
    name: 'constructionOverview',
    meta: {
      title: '建筑物总览',
      hideInMenu: true,
      hideInTab: true
    },
    component: () => import('../views/construction-management/house-overview/construction.vue')
  },
  {
    path: '/builddManageMenu/houseInfoOverview',
    name: 'houseInfoOverview',
    meta: {
      title: '房屋信息总览',
      hideInMenu: true,
      hideInTab: true
    },
    component: () => import('../views/construction-management/house-overview/houseInfo.vue')
  },
  {
    path: '/builddManageMenu/houseManagementHouseInfoOverview',
    name: 'houseManagementHouseInfoOverview',
    meta: {
      title: '房屋信息总览',
      hideInMenu: true,
      hideInTab: true
    },
    component: () => import('../views/construction-management/house-overview/houseInfo.vue')
  },
  {
    path: '/builddManageMenu/houseManagementPopulationInfoOverview',
    name: 'houseManagementPopulationInfoOverview',
    meta: {
      title: '人口信息查看',
      hideInMenu: true,
      hideInTab: true
    },
    component: () => import('../views/construction-management/house-overview/populationInfo.vue')
  },
  {
    path: '/builddManageMenu/houseManagementUnitInfoOverview',
    name: 'houseManagementUnitInfoOverview',
    meta: {
      title: '单位信息查看',
      hideInMenu: true,
      hideInTab: true
    },
    component: () => import('../views/construction-management/house-overview/unitInfo.vue')
  },
  {
    path: '/builddManageMenu/houseOverview',
    name: 'houseOverview',
    meta: {
      title: '房屋一览'
    },
    component: () => import('../views/construction-management/house-overview/index.vue')
  },
  {
    path: '/builddManageMenu/jianZuWu',
    name: 'jianZuWu',
    meta: {
      title: '建筑物管理'
    },
    component: () => import('../views/syrk_yz/jianZuWu.vue')
  },
  {
    path: '/builddManageMenu/populationInfoOverview',
    name: 'populationInfoOverview',
    meta: {
      title: '人口信息查看',
      hideInMenu: true,
      hideInTab: true
    },
    component: () => import('../views/construction-management/house-overview/populationInfo.vue')
  },
  {
    path: '/builddManageMenu/RealEstate',
    name: 'RealEstate',
    meta: {
      title: '房屋管理'
    },
    component: () => import('../views/oneAndThreeId/RealEstate.vue')
  },
  {
    path: '/builddManageMenu/rentalHouse',
    name: 'rentalHouse',
    meta: {
      title: '出租房管理'
    },
    component: () => import('../views/oneAndThreeId/rentalHouse.vue')
  },
  {
    path: '/builddManageMenu/rentalHouseManagementHouseInfoOverview',
    name: 'rentalHouseManagementHouseInfoOverview',
    meta: {
      title: '房屋信息总览',
      hideInMenu: true,
      hideInTab: true
    },
    component: () => import('../views/construction-management/house-overview/houseInfo.vue')
  },
  {
    path: '/builddManageMenu/rentalHouseManagementPopulationInfoOverview',
    name: 'rentalHouseManagementPopulationInfoOverview',
    meta: {
      title: '人口信息查看',
      hideInMenu: true,
      hideInTab: true
    },
    component: () => import('../views/construction-management/house-overview/populationInfo.vue')
  },
  {
    path: '/builddManageMenu/rentalHouseManagementUnitInfoOverview',
    name: 'rentalHouseManagementUnitInfoOverview',
    meta: {
      title: '单位信息管理',
      hideInMenu: true,
      hideInTab: true
    },
    component: () => import('../views/construction-management/house-overview/unitInfo.vue')
  },
  {
    path: '/builddManageMenu/unitInfoOverview',
    name: 'unitInfoOverview',
    meta: {
      title: '单位信息查看',
      hideInMenu: true,
      hideInTab: true
    },
    component: () => import('../views/construction-management/house-overview/unitInfo.vue')
  },
  {
    path: '/businessConfig/customizeVformManager',
    name: 'customizeVformManager',
    meta: {
      title: '表单设计'
    },
    component: () => import('../views/sjlxManage/customizeVformManager.vue')
  },
  {
    path: '/businessConfig/templateConfig',
    name: 'templateConfig',
    meta: {
      title: '模板设计'
    },
    component: () => import('../views/templateConfig/index.vue')
  },
  {
    path: '/keyResources/resourcesInfo',
    name: 'resourcesInfo',
    meta: {
      title: '资源信息管理'
    },
    component: () => import('../views/keyResources/resourcesInfo/index.vue')
  },
  {
    path: '/keyResources/resourcesType',
    name: 'resourcesType',
    meta: {
      title: '资源类型配置'
    },
    component: () => import('../views/keyResources/resourcesType/index.vue')
  },
  {
    path: '/keyUnit/unitInfo',
    name: 'unitInfo',
    meta: {
      title: '单位信息管理'
    },
    component: () => import('../views/keyUnit/unitInfo/index.vue')
  },
  {
    path: '/keyUnit/unitType',
    name: 'unitType',
    meta: {
      title: '单位类型配置'
    },
    component: () => import('../views/keyUnit/unitType/index.vue')
  },
  {
    path: '/syrk_yz/allpeple',
    name: 'allpeple',
    meta: {
      title: '实有人口汇总'
    },
    component: () => import('../views/oneAndThreeId/allpeple.vue')
  },
  {
    path: '/syrk_yz/hujirenkou',
    name: 'hujirenkou',
    meta: {
      title: '户籍人口管理'
    },
    component: () => import('../views/oneAndThreeId/registeredPopulation.vue')
  },
  {
    path: '/syrk_yz/jingWai',
    name: 'jingWai',
    meta: {
      title: '境外人口管理'
    },
    component: () => import('../views/syrk_yz/jingWaiNew.vue')
  },
  {
    path: '/syrk_yz/liuDong',
    name: 'liuDong',
    meta: {
      title: '流动人口管理'
    },
    component: () => import('../views/syrk_yz/liuDong.vue')
  },
  {
    path: '/syrk_yz/peopleClaim',
    name: 'peopleClaim',
    meta: {
      title: '人口认领'
    },
    component: () => import('../views/syrk_yz/peopleClaim.vue')
  },
  {
    path: '/syrk_yz/populationSummaryInfo',
    name: 'populationSummaryInfo',
    meta: {
      title: '人口信息查看',
      hideInMenu: true,
      hideInTab: true
    },
    component: () => import('../views/construction-management/house-overview/populationInfo.vue')
  },
  {
    path: '/syrk_yz/syrkTj',
    name: 'syrkTj',
    meta: {
      title: '实有人口数据总览'
    },
    component: () => import('../views/ypjc/syrk/index.vue')
  },
  {
    path: '/zdrywh/rylxgl',
    name: 'rylxgl',
    meta: {
      title: '重点人员配置'
    },
    component: () => import('../views/keyPersonnel/keyClassifyList.vue')
  },
  {
    path: '/zdrywh/zdrysjwh',
    name: 'zdrysjwh',
    meta: {
      title: '重点人员管理'
    },
    component: () => import('../views/keyPersonnel/keyPersonList.vue')
  }
];

export { singleRoutes };
