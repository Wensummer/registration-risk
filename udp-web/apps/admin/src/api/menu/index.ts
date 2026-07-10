import type {
  Menu,
  MenuCreateParams,
  MenuFilterParams,
  MenuLabelCreateRequest,
  MenuLabelQueryRequest,
  MenuLabelUpdateRequest,
} from './types';

import { requestClient } from '../request';

/**
 * 创建菜单
 */
export const createMenu = (data: MenuCreateParams): Promise<null> => {
  return requestClient.post('/api/menu/create', data);
};

/**
 * 更新菜单
 */
export const updateMenu = (data: Menu): Promise<null> => {
  return requestClient.post('/api/menu/update', data);
};

/**
 * 删除菜单
 */
export const deleteMenu = (
  id: string,
  deleteChildren?: boolean,
): Promise<null> => {
  return requestClient.post('/api/menu/delete', { id, deleteChildren });
};

/**
 * 根据ID查询菜单详情
 */
export const getMenuById = (id: string): Promise<Menu> => {
  return requestClient.post('/api/menu/getById', { id });
};

/**
 * 菜单启用停用
 */
export const toggleMenuStatus = (id: string): Promise<null> => {
  return requestClient.post('/api/menu/toggleStatus', { id });
};

/**
 * 查询菜单树结构
 */
export const getMenuTree = (data: MenuFilterParams): Promise<Menu[]> => {
  return requestClient.post('/api/menu/tree', data);
};

/**
 * 根据父ID查询子菜单列表（懒加载）
 */
export const getMenuChildren = (data: MenuFilterParams): Promise<Menu[]> => {
  return requestClient.post('/api/menu/children', data);
};

/**
 * 查询菜单树结构（排除指定菜单及其子菜单）
 */
export const getMenuTreeExclude = (data: MenuFilterParams): Promise<Menu[]> => {
  return requestClient.post('/api/menu/treeExclude', data);
};

// 菜单标签管理接口

/**
 * 查询菜单标签列表
 */
export const getMenuLabelList = (data?: MenuLabelQueryRequest) => {
  return requestClient.post('/api/label/list', data || {});
};

/**
 * 分页查询菜单标签列表
 */
export const getMenuLabelPage = (data: any) => {
  return requestClient.post('/api/label/page', data);
};

/**
 * 创建菜单标签
 */
export const createMenuLabel = (data: MenuLabelCreateRequest) => {
  return requestClient.post('/api/label/create', data);
};

/**
 * 更新菜单标签
 */
export const updateMenuLabel = (data: MenuLabelUpdateRequest) => {
  return requestClient.post('/api/label/update', data);
};

/**
 * 删除菜单标签
 */
export const deleteMenuLabel = (id: string) => {
  return requestClient.post('/api/label/delete', { id });
};

/**
 * 批量删除菜单标签
 */
export const batchDeleteMenuLabel = (ids: string[]) => {
  return requestClient.post('/api/label/batchDelete', ids);
};

/**
 * 根据ID查询菜单标签详情
 */
export const getMenuLabelById = (id: number) => {
  return requestClient.post('/api/label/getById', { id });
};

/**
 * 查询菜单树结构
 */
export const getTenantMenuTree = (data: MenuFilterParams): Promise<Menu[]> => {
  return requestClient.post('/api/menu/tenantTree', data);
};

/**
 * 查询菜单树结构
 */
export const getRoleMenuTree = (data: MenuFilterParams): Promise<Menu[]> => {
  return requestClient.post('/api/menu/roleTree', data);
};

/**
 * 菜单导出
 */
export const exportMenu = (params: any) => {
  return requestClient.download('/api/menu/excel/export/fields', params, {
    responseReturn: 'body',
  });
};
