import type { HttpListResponse, HttpPageRequestParams } from '@udp/request';

import type {
  LoginLogQueryRequest,
  LoginLogResponse,
  OperateLogQueryRequest,
  OperateLogRequest,
  OperateLogResponse,
} from './types';

import { requestClient } from '../request';

/**
 * 登录日志分页查询
 */
export const getLoginLogPage = (
  data: HttpPageRequestParams<LoginLogQueryRequest>,
): Promise<HttpListResponse<LoginLogResponse>> => {
  return requestClient.post('/api/loginLog/page', data);
};

/**
 * 登录日志分页查询
 */
export const getLoginLogCurrentPage = (
  data: HttpPageRequestParams<LoginLogQueryRequest>,
): Promise<HttpListResponse<LoginLogResponse>> => {
  return requestClient.post('/api/loginLog/current', data);
};

/**
 * 操作日志分页查询
 */
export const getOperateLogPage = (
  data: HttpPageRequestParams<OperateLogQueryRequest>,
): Promise<HttpListResponse<OperateLogResponse>> => {
  return requestClient.post('/api/operateLog/page', data);
};

/**
 * 根据ID获取操作日志详情
 */
export const getOperateLogById = (
  data: OperateLogRequest,
): Promise<OperateLogResponse> => {
  return requestClient.post('/api/operateLog/getById', data);
};
