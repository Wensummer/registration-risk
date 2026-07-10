import type { HttpListResponse, HttpPageRequestParams } from '@udp/request';

import type {
  BatchDeleteParams,
  ClearLogParams,
  DataInterfaceCreateParams,
  DataInterfaceLog,
  DataInterfaceLogQueryParams,
  DataInterfaceQueryParams,
  DataInterfaceUpdateParams,
  InterfaceCategoryFormData,
  InterfaceCategoryQueryParams,
  InterfaceTestParams,
  TreeDataInterfaceQueryParams,
} from './types';

import { requestClient as request } from '../request';

// ==================== 数据接口API ====================

/**
 * 新增数据接口
 * @param data 数据接口创建参数
 * @returns 数据接口ID
 */
export const createDataInterface = (data: DataInterfaceCreateParams) => {
  return request.post('/api/dataInterface/create', data);
};

/**
 * 编辑数据接口
 * @param data 数据接口更新参数
 * @returns 数据接口ID
 */
export const updateDataInterface = (data: DataInterfaceUpdateParams) => {
  return request.post('/api/dataInterface/update', data);
};

/**
 * 删除数据接口
 * @param params 删除参数
 * @returns 删除结果
 */
export const deleteDataInterface = (params: { id: number | string }) => {
  return request.post('/api/dataInterface/delete', params);
};

/**
 * 查询数据接口列表
 * @param params 查询参数
 * @returns 分页结果
 */
export const getDataInterfacePage = (params: DataInterfaceQueryParams) => {
  return request.post('/api/dataInterface/page', params);
};

/**
 * 预览数据接口
 * @param params 接口ID和参数
 * @returns 预览结果
 */
export const previewDataInterface = (params: {
  id: string | number;
  params?: Record<string, any>;
}) => {
  return request.post('/api/dataInterface/preview', params);
};

/**
 * 复制数据接口
 * @param params 复制参数
 * @returns 新数据接口ID
 */
export const copyDataInterface = (params: { id: number | string }) => {
  return request.post('/api/dataInterface/copy', params);
};

/**
 * 根据分类树形展示数据接口
 * @param params 查询参数
 * @returns 树形接口数据
 */
export const getDataInterfaceTree = (
  params: TreeDataInterfaceQueryParams = {},
) => {
  return request.post('/api/dataInterface/tree/dataInterface', params);
};

// ==================== 数据接口日志API ====================

/**
 * 分页查询数据接口日志
 * @param params 查询参数
 * @returns 分页结果
 */
export const getDataInterfaceLogPage = (
  params: HttpPageRequestParams<DataInterfaceLogQueryParams>,
) => {
  return request.post<HttpListResponse<DataInterfaceLog>>(
    '/api/dataInterfaceLog/page',
    params,
  );
};

/**
 * 批量删除请求日志
 * @param params 批量删除参数
 * @returns 删除结果
 */
export const batchDeleteLogs = (params: BatchDeleteParams) => {
  return request.post('/api/dataInterfaceLog/deleteBatch', params);
};

/**
 * 一键清空日志
 * @param params 清空参数
 * @returns 清空结果
 */
export const clearLogs = (params: ClearLogParams) => {
  return request.post('/api/dataInterfaceLog/clear', params);
};

// ==================== 接口分类API ====================

/**
 * 获取接口分类列表
 * @param params 查询参数
 * @returns 分类列表
 */
export const getInterfaceCategoryList = (
  params: InterfaceCategoryQueryParams,
) => {
  return request.post('/api/dataInterface/category/list', params);
};

/**
 * 获取接口分类树
 * @param params 查询参数
 * @returns 分类树
 */
export const getInterfaceCategoryTree = (
  params: InterfaceCategoryQueryParams,
) => {
  return request.post('/api/dataInterface/category/tree', params);
};

/**
 * 添加接口分类
 * @param data 分类数据
 * @returns 分类ID
 */
export const addInterfaceCategory = (data: InterfaceCategoryFormData) => {
  return request.post('/api/dataInterface/category/add', data);
};

/**
 * 更新接口分类
 * @param data 分类数据
 * @returns 更新结果
 */
export const updateInterfaceCategory = (data: InterfaceCategoryFormData) => {
  return request.post('/api/dataInterface/category/update', data);
};

/**
 * 删除接口分类
 * @param params 删除参数
 * @returns 删除结果
 */
export const deleteInterfaceCategory = (params: { id: string }) => {
  return request.post('/api/dataInterface/category/remove', {
    ids: [params.id],
  });
};

// ==================== 接口测试API ====================

/**
 * 测试接口
 * @param params 测试参数
 * @returns 测试结果
 */
export const testInterface = (params: InterfaceTestParams) => {
  return request.post('/api/dataInterface/test', params);
};

// 导入数据接口
export const importDataInterface = (formData: FormData) => {
  return request.post('/api/dataInterface/excel/import', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// 导出数据接口
export const exportDataInterface = (data: {
  fileName: string;
  filter: Partial<DataInterfaceQueryParams>;
}) => {
  return request.download('/api/dataInterface/excel/export', data, {
    responseReturn: 'body',
  });
};

// 下载导入模板
export const downloadTemplate = () => {
  return request.get('/api/common/download/file', {
    params: {
      fileName: '数据接口批量导入模板.xlsx',
      source: 'local',
    },
    responseType: 'blob',
  });
};
