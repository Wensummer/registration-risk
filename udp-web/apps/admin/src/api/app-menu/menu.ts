import type {
  AppMenu,
  AppMenuCreateParams,
  AppMenuFilterParams,
  AppMenuLabelCreateRequest,
  AppMenuLabelQueryRequest,
  AppMenuLabelUpdateRequest,
  MenuExtendItem,
  MenuExtendFormData,
  MenuExtendQueryParams,
  MenuExtendValueItem,
  MenuExtendValueQueryParams,
} from './menuTypes';

import { requestClient } from '../request';

/**
 * 创建应用菜单
 */
export const createAppMenu = (data: AppMenuCreateParams): Promise<null> => {
  return requestClient.post('/api/menu/create', data);
};

/**
 * 更新应用菜单
 */
export const updateAppMenu = (data: AppMenu): Promise<null> => {
  return requestClient.post('/api/menu/update', data);
};

/**
 * 删除菜单 (不需要applicationId，通过id精确定位)
 */
export const deleteAppMenu = (
  id: string,
  deleteChildren?: boolean,
): Promise<null> => {
  return requestClient.post('/api/menu/delete', { id, deleteChildren });
};

/**
 * 根据ID查询菜单详情 (不需要applicationId，通过id精确定位)
 */
export const getAppMenuById = (id: string): Promise<AppMenu> => {
  return requestClient.post('/api/menu/getById', { id });
};

/**
 * 菜单启用停用 (不需要applicationId，通过id精确定位)
 */
export const toggleAppMenuStatus = (id: string): Promise<null> => {
  return requestClient.post('/api/menu/toggleStatus', { id });
};

/**
 * 查询菜单树结构
 */
export const getAppMenuTree = (
  data: AppMenuFilterParams,
): Promise<AppMenu[]> => {
  return requestClient.post('/api/menu/tree', data);
};

/**
 * 根据父ID查询子菜单列表（懒加载）
 */
export const getAppMenuChildren = (
  data: AppMenuFilterParams,
): Promise<AppMenu[]> => {
  return requestClient.post('/api/menu/children', data);
};

/**
 * 查询菜单树结构（排除指定菜单及其子菜单）
 */
export const getAppMenuTreeExclude = (
  data: AppMenuFilterParams,
): Promise<AppMenu[]> => {
  return requestClient.post('/api/menu/treeExclude', data);
};

// 菜单标签管理接口

/**
 * 查询菜单标签列表
 */
export const getAppMenuLabelList = (data?: AppMenuLabelQueryRequest) => {
  return requestClient.post('/api/label/list', data || {});
};

/**
 * 分页查询菜单标签列表
 */
export const getAppMenuLabelPage = (data: any) => {
  return requestClient.post('/api/label/page', data);
};

/**
 * 创建菜单标签
 */
export const createAppMenuLabel = (data: AppMenuLabelCreateRequest) => {
  return requestClient.post('/api/label/create', data);
};

/**
 * 更新菜单标签
 */
export const updateAppMenuLabel = (data: AppMenuLabelUpdateRequest) => {
  return requestClient.post('/api/label/update', data);
};

/**
 * 删除菜单标签 (不需要applicationId，通过id精确定位)
 */
export const deleteAppMenuLabel = (id: string) => {
  return requestClient.post('/api/label/delete', { id });
};

/**
 * 批量删除菜单标签 (不需要applicationId，通过ids精确定位)
 */
export const batchDeleteAppMenuLabel = (ids: string[]) => {
  return requestClient.post('/api/label/batchDelete', ids);
};

/**
 * 根据ID查询菜单标签详情 (不需要applicationId，通过id精确定位)
 */
export const getAppMenuLabelById = (id: number) => {
  return requestClient.post('/api/label/getById', { id });
};

/**
 * 查询菜单树结构
 */
export const getAppTenantMenuTree = (
  data: AppMenuFilterParams,
): Promise<AppMenu[]> => {
  return requestClient.post('/api/menu/tenantTree', data);
};

/**
 * 查询菜单树结构
 */
export const getAppRoleMenuTree = (
  data: AppMenuFilterParams,
): Promise<AppMenu[]> => {
  return requestClient.post('/api/menu/roleTree', data);
};

/**
 * 菜单导出
 * @param data 导出参数
 * @param onProgress 下载进度回调函数（可选）
 * @returns Blob数据流
 */
export const exportAppMenu = (
  data: {
    queryCondition: any;
    selectedFields: string[];
    extendFieldIds?: string[]; // 扩展属性字段ID列表（可选）
    fileName: string;
  },
  onProgress?: (progress: number) => void
): Promise<Blob> => {
  return requestClient.download('/api/menu/excel/export/fields', data, {
    responseReturn: 'body',
    ...(onProgress && {
      onDownloadProgress: ({ progress }) => {
        if (progress !== undefined) {
          onProgress(progress);
        }
      }
    })
  });
};

// ==================== 菜单扩展属性管理接口 ====================

/**
 * 获取菜单扩展属性列表
 */
export const getMenuExtendList = (
  params?: MenuExtendQueryParams,
): Promise<MenuExtendItem[]> => {
  return requestClient.post<MenuExtendItem[]>('/api/menu/extend/list', params || {});
};

/**
 * 创建菜单扩展属性
 */
export const createMenuExtend = (data: MenuExtendFormData): Promise<null> => {
  return requestClient.post<null>('/api/menu/extend/create', data);
};

/**
 * 更新菜单扩展属性
 */
export const updateMenuExtend = (data: MenuExtendFormData): Promise<null> => {
  return requestClient.post<null>('/api/menu/extend/update', data);
};

/**
 * 删除菜单扩展属性
 */
export const deleteMenuExtend = (params: { id: string }): Promise<null> => {
  return requestClient.post<null>('/api/menu/extend/delete', params);
};

/**
 * 获取菜单扩展属性值列表
 */
export const getMenuExtendValueList = (
  params: MenuExtendValueQueryParams,
): Promise<MenuExtendValueItem[]> => {
  return requestClient.post<MenuExtendValueItem[]>(
    '/api/menu/extend/value/list',
    params,
  );
};

/**
 * 保存菜单扩展属性值
 */
export const saveMenuExtendValue = (
  data: MenuExtendValueItem[],
): Promise<null> => {
  return requestClient.post<null>('/api/menu/extend/value/save', data);
};
