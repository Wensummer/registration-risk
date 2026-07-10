import type { HttpListResponse, HttpPageRequestParams } from '@udp/request';

import type {
  CommonField,
  DataModeling,
  DataModelingDataFilterParams,
  DataModelingFilterParams,
  TableColumnsSearchParams,
  TableInfo,
} from './types';

import { requestClient } from '../request';

/** ********** 数据建模 */

/**
 * 获取 数据建模 列表
 * @param params 查询参数
 * @returns 数据建模 列表
 */
export function getDataModelingList(
  params?: HttpPageRequestParams<DataModelingFilterParams>,
): Promise<HttpListResponse<DataModeling>> {
  return requestClient.post<HttpListResponse<DataModeling>>(
    '/api/dbTableModel/list/page',
    params,
  );
}

/**
 * 根据 ID 获取单个 数据建模
 * @param id 数据建模 ID
 * @returns 数据建模 详情
 */
export function getDataModelingById(id: string): Promise<DataModeling> {
  return requestClient.post<DataModeling>('/api/dbTableModel/get', { id });
}

/**
 * 创建 数据建模
 * @param data 数据建模 数据
 * @returns 创建结果
 */
export function createDataModeling(data: DataModeling): Promise<string> {
  return requestClient.post<string>('/api/dbTableModel/create', data);
}

/**
 * 更新 数据建模
 * @param data 数据建模 数据
 * @returns 更新结果
 */
export function updateDataModeling(data: DataModeling): Promise<null> {
  return requestClient.post<null>('/api/dbTableModel/update', data);
}

/**
 * 删除 数据建模
 * @param id 数据建模 ID
 * @returns 删除结果
 */
export function deleteDataModeling(id: string): Promise<null> {
  return requestClient.post<null>('/api/dbTableModel/delete', {
    id,
  });
}

/**
 * 数据模型数据查看
 * @param params 查询参数
 * @returns 数据模型数据
 */
export function getDataModelingData(
  params: HttpPageRequestParams<DataModelingDataFilterParams>,
) {
  return requestClient.post('/api/dbTableModel/selectData', params);
}

/**
 * 获取 已有表列表
 * @param params 查询参数
 * @returns 已有表列表
 */
export function getTableList(linkId: string) {
  return requestClient.post<TableInfo[]>('/api/dbTableModel/listTables', {
    linkId,
  });
}

/**
 * 获取 已有表列表 下的 字段列表
 * @param params 查询参数
 * @returns 已有表列表 下的 字段列表
 */
export function getTableColumns(params: TableColumnsSearchParams) {
  return requestClient.post<CommonField[]>(
    '/api/dbTableModel/listTableColumns',
    params,
  );
}

/**
 * 检查 数据源 下的 表名是否唯一
 * @param params 查询参数
 * @returns 已有表列表 下的 表名是否唯一
 */
export function checkTableName(params: TableColumnsSearchParams) {
  return requestClient.post<boolean>(
    '/api/dbTableModel/checkUniqueOfTableName',
    params,
  );
}

/**
 * 同步 模型 -》 表
 * @param id 数据建模 ID
 * @returns
 */
export function syncModel2Table(params: { id: string; mode: number }) {
  return requestClient.post('/api/dbTableModel/syncModelTable', params);
}

/** ********** 常见字段 */

/**
 * 获取 常见字段 列表
 * @returns 常见字段 列表
 */
export function getCommonFieldList(
  tableModelId: string = '0',
): Promise<CommonField[]> {
  return requestClient.post<CommonField[]>(
    '/api/dbTableModel/column/listTableModelColumns',
    { tableModelId },
  );
}

/**
 * 根据 ID 获取单个 常见字段
 * @param id 常见字段 ID
 * @returns 常见字段 详情
 */
export function getCommonFieldById(id: string): Promise<CommonField> {
  return requestClient.post<CommonField>(
    '/api/dataModeling/commonField/getById',
    {
      id,
    },
  );
}

/**
 * 创建 常见字段
 * @param data 常见字段 数据
 * @returns 空
 */
export function createCommonField(data: CommonField): Promise<string> {
  return requestClient.post<string>(
    '/api/dbTableModel/column/createCommonColumn',
    data,
  );
}

/**
 * 更新 常见字段
 * @param data 常见字段 数据
 * @returns 空
 */
export function updateCommonField(data: CommonField): Promise<null> {
  return requestClient.post<null>(
    '/api/dbTableModel/column/updateCommonColumn',
    data,
  );
}

/**
 * 删除 常见字段
 * @param id 常见字段 ID
 * @returns 空
 */
export function deleteCommonField(id: string): Promise<null> {
  return requestClient.post<null>(
    '/api/dbTableModel/column/deleteCommonColumn',
    { id },
  );
}
