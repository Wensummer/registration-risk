import type { HttpListResponse, HttpPageRequestParams } from '@udp/request';

import type {
  Account,
  AccountAvatar,
  AccountCreateParams,
  AccountFilterParams,
  AccountQueryParams,
  ChangePasswordParams,
  MenuResponse,
} from './types';

import { requestClient, requestClientUdpAdmin } from '../request';
import { getWujieMenus, isWujieMode } from '#/utils/wujieHelper';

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
 * 获取账号头像
 * @param accountId 账号ID
 * @returns 头像
 */
export function getAccountAvatar(accountId: string): Promise<string> {
  return requestClientUdpAdmin.post<string>(`/api/account/avatar/get`, { accountId });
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
  onProgress?: (progress: number) => void
) {
  return requestClient.download('/api/account/excel/export', data, {
    responseReturn: 'body',
    ...(onProgress && {
      onDownloadProgress: ({ progress }) => {
        if (progress !== undefined) {
          onProgress(progress);
        }
      }
    })
  });
}

/**
 * 导入账号Excel
 * @param formData Excel文件的FormData
 * @returns Promise
 */
export function importAccountExcel(formData: FormData) {
  return requestClient.post('/api/account/excel/import', formData, {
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
 * 获取用户应用菜单
 * 从主应用 wujie props 中获取
 */
export async function getAllMenusApi(_applicationId: string = '1') {
  const menus = getWujieMenus();
  if (menus) {
    console.log('[api] 使用主应用传入的菜单数据');
    return menus as MenuResponse[];
  }
  console.error('[api] 未获取到主应用菜单数据');
  return [];
}
