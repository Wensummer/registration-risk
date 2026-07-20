import type { HttpListResponse, HttpPageRequestParams } from '@udp/request';

import type { Account } from '../account/types';
import type { User } from '../user/types';
import type {
  CreateTenantParams,
  ExportTenantParams,
  Tenant,
  TenantQueryOtherParams,
  TenantQueryParams,
  UpdateTenantParams,
} from './types';

import { requestClient } from '#/api/request';

/**
 * 创建租户
 * @param params 创建租户参数
 * @returns 空
 */
export const createTenant = (params: CreateTenantParams): Promise<null> => {
  return requestClient.post<null>('/api/tenant/create', params);
};

/**
 * 分页查询租户
 * @param params 分页查询租户参数
 * @returns 租户列表
 */
export const getTenantPage = (
  params: HttpPageRequestParams<TenantQueryParams>,
): Promise<HttpListResponse<Tenant>> => {
  return requestClient.post<HttpListResponse<Tenant>>(
    '/api/tenant/page',
    params,
  );
};

/**
 * 更新租户
 * @param params 更新租户参数
 * @returns 空
 */
export const updateTenant = (params: UpdateTenantParams): Promise<null> => {
  return requestClient.post<null>('/api/tenant/update', params);
};

/**
 * 删除租户
 * @param id 租户ID
 * @returns 空
 */
export const deleteTenant = (id: string): Promise<null> => {
  return requestClient.post('/api/tenant/delete', { id });
};

/**
 * 批量删除租户
 * @param tenantIdList 租户ID列表
 * @returns 空
 */
export const deleteBatchTenant = (tenantIdList: string[]): Promise<null> => {
  return requestClient.post<null>('/api/tenant/deleteBatch', { tenantIdList });
};

/**
 * 启用租户
 * @param id 租户ID
 * @returns 空
 */
export const enableTenant = (id: string): Promise<null> => {
  return requestClient.post<null>('/api/tenant/enable', { id });
};

/**
 * 禁用租户
 * @param id 租户ID
 * @returns 空
 */
export const disableTenant = (id: string): Promise<null> => {
  return requestClient.post<null>('/api/tenant/disable', { id });
};

/**
 * 导出租户
 * @param params 导出参数
 * @param onProgress 下载进度回调函数（可选）
 * @returns Blob
 */
export const exportTenant = (
  params: ExportTenantParams,
  onProgress?: (progress: number) => void
): Promise<Blob> => {
  return requestClient.download<Blob>(
    '/api/tenant/excel/export/fields',
    params,
    {
      responseReturn: 'body',
      ...(onProgress && {
        onDownloadProgress: ({ progress }) => {
          if (progress !== undefined) {
            onProgress(progress);
          }
        }
      })
    },
  );
};

// 根据ID列表查询租户
export const getAccountList = (
  params: TenantQueryOtherParams,
): Promise<Account[]> => {
  return requestClient.post<Account[]>('/api/account/listByMobile', params);
};

// 根据ID列表查询租户
export const getUserList = (
  params: TenantQueryOtherParams,
): Promise<User[]> => {
  return requestClient.post<User[]>('/api/user/list', params);
};

// 根据ID列表查询租户

export const countTenantUser = (tenantId: string): Promise<number> => {
  return requestClient.post<number>('/api/user/tenant/count', { tenantId });
};

export const listAllTenant = (params: {status?:number}) => {
  return requestClient.post('/api/tenant/listAll', params);
};
