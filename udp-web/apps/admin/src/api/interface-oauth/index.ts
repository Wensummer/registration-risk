import type { HttpListResponse, HttpPageRequestParams } from '@udp/request';

import type { DataInterface } from '../dataInterface/types';
import type {
  OAuth,
  OAuthBindAccountItem,
  OAuthBindAccountParams,
  OAuthBindInterfaceParams,
  OAuthCreateParams,
  OAuthLogQueryParams,
  OAuthQueryParams,
} from './types';

import { requestClient } from '#/api/request';

/**
 * 创建OAuth应用
 * @param params 创建参数
 * @returns 空
 */
export const createOAuthApplication = (
  params: OAuthCreateParams,
): Promise<null> => {
  return requestClient.post<null>('/api/data/interface/oauth/create', params);
};

/**
 * 更新OAuth应用
 * @param params 更新参数
 * @returns 空
 */
export const updateOAuthApplication = (params: OAuth): Promise<null> => {
  return requestClient.post<null>('/api/data/interface/oauth/update', params);
};

/**
 * 删除OAuth应用
 * @param id 应用ID
 * @returns 空
 */
export const deleteOAuthApplication = (id: string): Promise<null> => {
  return requestClient.post<null>('/api/data/interface/oauth/delete', { id });
};

/**
 * 获取OAuth应用详情
 * @param id 应用ID
 * @returns OAuth应用信息
 */
export const getOAuthApplicationById = (id: string): Promise<OAuth> => {
  return requestClient.post<OAuth>('/api/data/interface/oauth/getById', { id });
};

/**
 * 分页查询OAuth应用
 * @param params 查询参数
 * @returns 分页结果
 */
export const getOAuthApplicationPage = (
  params: HttpPageRequestParams<OAuthQueryParams>,
): Promise<HttpListResponse<OAuth>> => {
  return requestClient.post<HttpListResponse<OAuth>>(
    '/api/data/interface/oauth/list/page',
    params,
  );
};

/**
 * 获取所有OAuth应用列表
 * @param params 查询参数
 * @returns 应用列表
 */
export const getOAuthApplicationList = (
  params?: OAuthQueryParams,
): Promise<OAuth[]> => {
  return requestClient.post<OAuth[]>(
    '/api/data/interface/oauth/list',
    params || {},
  );
};

/**
 * 生成应用密钥
 * @returns string
 */
export const getAppSecret = (): Promise<string> => {
  return requestClient.post<string>('/api/data/interface/oauth/appsecret/gen');
};

/**
 * 启用OAuth应用
 * @param id 应用ID
 * @returns 空
 */
export const enableOAuthApplication = (id: string): Promise<null> => {
  return requestClient.post<null>('/api/data/interface/oauth/enable', { id });
};

/**
 * 禁用OAuth应用
 * @param id 应用ID
 * @returns 空
 */
export const disableOAuthApplication = (id: string): Promise<null> => {
  return requestClient.post<null>('/api/data/interface/oauth/disable', { id });
};

/**
 * 获取已授权绑定的数据接口
 * @param ids 数据接口ID列表
 * @returns 数据接口列表
 */
export const getBindInterfaceList = (
  ids: string[],
): Promise<DataInterface[]> => {
  return requestClient.post<DataInterface[]>('/api/dataInterface/list', {
    ids,
  });
};

/**
 * 授权数据接口
 * @param params 授权数据接口参数
 * @returns 空
 */
export const bindInterfaces = (
  params: OAuthBindInterfaceParams,
): Promise<null> => {
  return requestClient.post<null>(
    '/api/data/interface/oauth/bindInterfaceList',
    params,
  );
};

/**
 * 查询已授权绑定的账号
 * @param id 应用ID
 * @returns 账号列表
 */
export const getBindAccountList = (
  id: string,
): Promise<OAuthBindAccountItem[]> => {
  return requestClient.post<OAuthBindAccountItem[]>(
    '/api/data/interface/oauth/listBindUsers',
    {
      dataInterfaceOauthId: id,
    },
  );
};

/**
 * 授权绑定的账号
 * @param params 授权绑定的账号参数
 * @returns null
 */
export const bindAccounts = (params: OAuthBindAccountParams): Promise<null> => {
  return requestClient.post<null>(
    '/api/data/interface/oauth/bindUserList',
    params,
  );
};

/**
 * 日志
 * @param params
 * @returns
 */
export const getInterfaceLogPage = (
  params: HttpPageRequestParams<OAuthLogQueryParams>,
) => {
  return requestClient.post<HttpListResponse<any>>(
    '/api/dataInterfaceLog/page',
    params,
  );
};

/**
 * 日志
 * @param params
 * @returns
 */
/**
 * 导出账号Excel
 * @param data 导出参数
 * @returns Blob数据流
 */
export function exportOAuthExcel(data: {
  columns: string[];
  fileName: string;
  filter: Partial<OAuthQueryParams>;
}) {
  return requestClient.download(
    '/api/data/interface/oauth/excel/export',
    data,
    {
      responseReturn: 'body',
    },
  );
}
