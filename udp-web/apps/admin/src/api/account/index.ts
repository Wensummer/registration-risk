import type { HttpListResponse, HttpPageRequestParams } from '@udp/request';

import type {
  Account,
  AccountAvatar,
  AccountCreateParams,
  AccountExtendFormData,
  AccountExtendItem,
  AccountFilterParams,
  AccountQueryParams,
  ChangePasswordParams,
} from './types';

import { requestClient } from '../request';

/**
 * 获取账号列表 - 分页
 * @param data 请求参数
 * @returns 账号列表
 */
export function getAccountList(
  data: HttpPageRequestParams<AccountFilterParams>,
): Promise<HttpListResponse<Account>> {
  return requestClient.post<HttpListResponse<Account>>(
    '/api/account/list/page',
    data,
  );
}

/**
 * 根据条件查询账号列表
 * @param params 查询参数
 * @returns 账号列表
 */
export function queryAccountList(
  params: AccountQueryParams,
): Promise<Account[]> {
  return requestClient.post<Account[]>('/api/account/list', params);
}

/**
 * 根据条件查询账号列表
 * @param params 查询参数
 * @returns 账号列表
 */
export function getAdminAccouts() {
  return requestClient.post('/api/account/getAdminAccouts');
}

/**
 * 创建账号
 * @param data 账号信息
 * @returns 空
 */
export function createAccount(data: AccountCreateParams): Promise<string> {
  return requestClient.post<string>('/api/account/create', data);
}

export const cofigList = (params: {
  configKey?: string;
  configType?: string;
}) => {
  return requestClient.post('/api/sys/config/list', params);
};

/**
 * 更新账号
 * @param data 账号信息
 * @returns 空
 */
export function updateAccount(data: Account): Promise<null> {
  return requestClient.post<null>('/api/account/update', data);
}

/**
 * 删除账号
 * @param accountIds 账号ID列表
 * @returns 空
 */
export function deleteAccount(accountIds: string[]): Promise<null> {
  return requestClient.post<null>('/api/account/delete', { accountIds });
}

/**
 * 保存账号头像
 * @param data 账号信息
 * @returns 空
 */
export function saveAccountAvatar(data: AccountAvatar): Promise<null> {
  return requestClient.post<null>('/api/account/avatar/save', data);
}

/**
 * 禁用账号
 * @param accountId 账号ID
 * @returns 空
 */
export function disableAccount(accountId: string): Promise<null> {
  return requestClient.post<null>(`/api/account/disable`, { accountId });
}

/**
 * 启用账号
 * @param accountId 账号ID
 * @returns 空
 */
export function enableAccount(accountId: string): Promise<null> {
  return requestClient.post<null>(`/api/account/enable`, { accountId });
}

/**
 * 重置密码
 * @param accountId 账号ID
 * @returns 空
 */
export function resetPassword(accountId: string): Promise<null> {
  return requestClient.post<null>(`/api/account/password/reset`, { accountId });
}

/**
 * 获取账号详情
 */
export function getAccountDetail(accountId: string): Promise<Account> {
  return requestClient.post<Account>(`/api/account/getById`, { accountId });
}

/**
 * 修改密码
 * @param data 密码修改参数
 * @returns 空
 */
export function changePassword(data: ChangePasswordParams): Promise<null> {
  return requestClient.post<null>('/api/account/password/change', data);
}

/**
 * 校验密码格式
 * @param data 密码
 * @returns 空
 */
export function validatePassword(pwd: string): Promise<null> {
  return requestClient.post<null>('/api/sys/config/validatePassword', pwd);
}

/**
 * 获取账号头像（流传输）
 * @param accountId 账号ID
 * @returns 头像 blob URL
 */
export async function getAccountAvatar(accountId: string): Promise<string> {
  const response = await requestClient.post<any>(`/api/account/avatar/get`, { accountId }, {
    responseType: 'blob',
    responseReturn: 'raw',
  });
  return URL.createObjectURL(response.data);
}

/**
 * 获取账号头像
 * @param accountId 账号ID
 * @returns 头像
 */
export function setToSuperAdminBatch(accountIds: any): Promise<string> {
  return requestClient.post<string>(`/api/account/setToSuperAdminBatch`, {
    accountIds,
  });
}

/**
 * 导出账号Excel
 * @param data 导出参数
 * @param onProgress 下载进度回调函数（可选）
 * @returns Blob数据流
 */
export function exportAccountExcel(
  data: {
    columns: string[];
    fileName: string;
    filter: Partial<AccountQueryParams>;
  },
  onProgress?: (progress: number) => void,
) {
  return requestClient.download('/api/account/excel/export', data, {
    responseReturn: 'body',
    ...(onProgress && {
      onDownloadProgress: ({ progress }) => {
        if (progress !== undefined) {
          onProgress(progress);
        }
      },
    }),
  });
}

/**
 * 导入账号Excel
 * @param formData Excel文件的FormData
 * @returns Promise
 */
// fjl modify
export function importAccountExcel(formData: FormData) {
  return requestClient.post('/api/custom/account/excel/import', formData, { // fjl modify
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

/**
 * 根据部门ID查询账号列表
 * @param params 查询参数
 * @returns 账号列表
 */
export function getAccountListByDepartmentId(
  params: HttpPageRequestParams<AccountFilterParams>,
): Promise<HttpListResponse<Account>> {
  return requestClient.post<HttpListResponse<Account>>(
    '/api/account/pageListDepartAccounts',
    params,
  );
}

/**
 * 个人配置 - 更新账号
 * @param data 账号信息
 * @returns 空
 */
export function updateMySelfAccount(data: Account): Promise<null> {
  return requestClient.post<null>('/api/account/updateMySelf', data);
}

/**
 * 根据部门ID列表获取账号列表
 * @deprecated 已废弃，请使用 user API 的 listDepartUser
 * @param params 部门ID列表
 * @returns 账号列表
 */
export function listDepartAccount(params: {
  departmentIds: (number | string)[];
}): Promise<Account[]> {
  return requestClient.post<Account[]>(
    '/api/account/list-depart-account',
    params,
  );
}

/**
 * 获取账号扩展属性列表
 * @param params 请求参数
 * @returns 扩展属性列表
 */
export function getAccountExtendList(params?: any): Promise<AccountExtendItem[]> {
  return requestClient.post<AccountExtendItem[]>(
    '/api/account/extend/list',
    params || {},
  );
}

/**
 * 添加账号扩展属性
 * @param data 扩展属性信息
 * @returns Promise
 */
export function addAccountExtend(data: AccountExtendFormData): Promise<null> {
  return requestClient.post<null>('/api/account/extend/create', data);
}

/**
 * 更新账号扩展属性
 * @param data 扩展属性信息
 * @returns Promise
 */
export function updateAccountExtend(data: AccountExtendFormData): Promise<null> {
  return requestClient.post<null>('/api/account/extend/update', data);
}

/**
 * 删除账号扩展属性
 * @param params 请求参数
 * @returns Promise
 */
export function deleteAccountExtend(params: { id: string }): Promise<null> {
  return requestClient.post<null>('/api/account/extend/delete', params);
}
