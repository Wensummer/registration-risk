

import { requestClient as request } from '../request';
import type {
  DataConnectCreateParams,
  DataConnectQueryParams,
  DataConnectUpdateParams,
  ExportDataContectParams
} from "#/api/data-connect/types";

/**
 * 新增数据连接
 * @param data 数据连接创建参数
 * @returns 数据连接ID
 */
export const createDataConnect = (data: DataConnectCreateParams) => {
  return request.post('/api/dbLink/create', data);
};

/**
 * 编辑数据连接
 * @param data 数据连接更新参数
 * @returns 数据连接ID
 */
export const updateDataConnect = (data: DataConnectUpdateParams) => {
  return request.post('/api/dbLink/update', data);
};

/**
 * 删除数据连接
 * @param params 删除参数
 * @returns 删除结果
 */
export const deleteDataConnect = (params: { id: number | string }) => {
  return request.post('/api/dbLink/delete', params);
};

/**
 * 查询数据连接列表
 * @param params 查询参数
 * @returns 分页结果
 */
export const getDataConnectPage = (params: DataConnectQueryParams) => {
  return request.post('/api/dbLink/page', params);
};

/**
 * 连接测试
 * @param data 连接测试参数
 * @returns msg
 */
export const testDataConnect = (data: DataConnectCreateParams) => {
  return request.post('/api/dbLink/test/connect', data);
};

/**
 * 导出数据连接
 * @param params 导出参数
 * @returns Blob
 */
export const exportDataContect = (params: ExportDataContectParams): Promise<Blob> => {
  return request.download<Blob>(
    '/api/dbLink/excel/export',
    params,
    {
      responseReturn: 'body',
    },
  );
};
