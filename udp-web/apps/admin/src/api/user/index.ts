import type { HttpListResponse, HttpPageRequestParams } from '@udp/request';

import type {
  User,
  UserCreateModel,
  UserDeleteModel,
  UserExtendFormData,
  UserExtendItem,
  UserFilterParams,
  WorkTransferModel,
} from './types';

import { requestClient } from '#/api/request';

/**
 * 获取用户列表
 * @param data 请求参数
 * @returns 用户列表
 */
export function getUserList(
  data: HttpPageRequestParams<UserFilterParams>,
): Promise<HttpListResponse<User>> {
  return requestClient.post<HttpListResponse<User>>(
    '/api/user/list/page',
    data,
  );
}

/**
 * 根据用户ID或手机号获取用户信息
 * @param key 用户ID或手机号
 * @param value 用户ID或手机号
 * @returns 用户信息（包含扩展属性）
 */
export function getUser(
  key: 'mobile' | 'userId',
  value: string,
): Promise<User> {
  return requestClient.post<User>(
    `/api/user/${key === 'mobile' ? 'getByMobile' : 'getById'}`,
    { [key]: value },
  );
}

/**
 * 创建用户
 * @param data 用户信息
 * @returns 空
 */
export function createUser(data: UserCreateModel): Promise<null> {
  return requestClient.post<null>('/api/user/create', data);
}

/**
 * 更新用户
 * @param data 用户信息
 * @returns 空
 */
export function updateUser(data: User): Promise<null> {
  return requestClient.post<null>('/api/user/update', data);
}

export const cofigList = (params: {
  configKey?: string;
  configType?: string;
}) => {
  return requestClient.post('/api/sys/config/list', params);
};

/**
 * 删除用户
 * @param params 用户ID列表
 * @returns 空
 */
export function deleteUser(params: UserDeleteModel): Promise<null> {
  return requestClient.post<null>('/api/user/delete', params);
}

/**
 * 查询所有用户列表
 * @param params 查询参数
 * @returns 用户列表
 */
export function getUserListAll(params?: {
  departmentId?: string;
}): Promise<User[]> {
  return requestClient.post<User[]>('/api/user/list', params || {});
}

/**
 * 导出用户Excel
 * @param data 导出参数
 * @param onProgress 下载进度回调函数（可选）
 * @returns Blob数据流
 */
export function exportUserExcel(
  data: {
    columns: string[];
    extendFieldIds: string[];
    fileName: string;
    filter: Partial<UserFilterParams>;
  },
  onProgress?: (progress: number) => void
) {
  return requestClient.download('/api/user/excel/export', data, {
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
 * 导入用户Excel
 * @param formData Excel文件的FormData
 * @returns Promise
 */
export function importUserExcel(formData: FormData) {
  return requestClient.post('/api/user/excel/import', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

/**
 * 获取用户扩展属性列表
 * @param params 请求参数
 * @returns 扩展属性列表
 */
export function getUserExtendList(params?: any): Promise<UserExtendItem[]> {
  return requestClient.post<UserExtendItem[]>(
    '/api/user/extend/list',
    params || {},
  );
}

/**
 * 添加用户扩展属性
 * @param data 扩展属性信息
 * @returns Promise
 */
export function addUserExtend(data: UserExtendFormData): Promise<null> {
  return requestClient.post<null>('/api/user/extend/create', data);
}

/**
 * 更新用户扩展属性
 * @param data 扩展属性信息
 * @returns Promise
 */
export function updateUserExtend(data: UserExtendFormData): Promise<null> {
  return requestClient.post<null>('/api/user/extend/update', data);
}

/**
 * 删除用户扩展属性
 * @param params 请求参数
 * @returns Promise
 */
export function deleteUserExtend(params: { id: string }): Promise<null> {
  return requestClient.post<null>('/api/user/extend/delete', params);
}

/**
 * 个人配置 - 更新用户
 * @param data 用户信息
 * @returns 空
 */
export function updateMySelfUser(data: User): Promise<null> {
  return requestClient.post<null>('/api/user/updateMySelf', data);
}

/**
 * 工作交接
 * @param data 用户信息
 * @returns 空
 */
export function workTransfer(data: WorkTransferModel): Promise<null> {
  return requestClient.post<null>('/api/user/handover', data);
}

/**
 * 根据部门ID列表获取用户列表
 * @param params 部门ID列表
 * @returns 用户列表
 */
export function listDepartUser(params: {
  departmentIds: (string | number)[];
}): Promise<User[]> {
  return requestClient.post<User[]>(
    '/api/user/list-depart-user',
    params,
  );
}
