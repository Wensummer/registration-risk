import type { HttpListResponse, HttpPageRequestParams } from '@udp/request';

import type {
  ForceLogoutRequest,
  OnlineUser,
  OnlineUserFilterParams,
} from './types';

import { requestClient } from '#/api/request';

/**
 * 获取在线用户列表
 * @param data 请求参数
 * @returns 在线用户列表
 */
export function getOnlineUserList(
  data: HttpPageRequestParams<OnlineUserFilterParams>,
): Promise<HttpListResponse<OnlineUser>> {
  return requestClient.post<HttpListResponse<OnlineUser>>('/api/accountOnlineInfo/page', data);
}

/**
 * 强制登出（会话或用户）
 * @param data 强退请求参数
 * @returns 操作结果
 */
export function forceLogout(data: ForceLogoutRequest): Promise<any> {
  return requestClient.post('/api/accountOnlineInfo/logoutOnlineStatus', data);
}
