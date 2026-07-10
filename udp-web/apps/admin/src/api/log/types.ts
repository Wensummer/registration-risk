// 登录日志相关接口
export interface LoginLogQueryRequest {
  keyword?: string;
  loginType?: number;
  loginStatus?: number;
}

export interface LoginLogResponse {
  id: string;
  loginUser: string;
  loginIp: string;
  loginDevice: string;
  loginType: number;
  loginStatus: number;
  loginTime: string;
  loginDescribe: string;
  loginMode: number;
}

// 操作日志相关接口
export interface OperateLogQueryRequest {
  keyword?: string;
  requestMethod?: string;
  operateStatus?: number;
  startTime?: string;
  endTime?: string;
}

export interface OperateLogResponse {
  id: string;
  operateUser: string;
  operateIp: string;
  operateDevice: string;
  requestMethod: string;
  requestParam: string;
  operateStatus: number;
  type: string;
  clientType?: string;
  result: string;
  exceptionDescription: string;
  requestUrl?: string;
  operateTime?: string;
}

export interface OperateLogRequest {
  id: string;
}

// 分页参数
export interface PageParam<T> {
  current: number;
  size: number;
  model?: T;
}

// 分页结果
export interface PageResult<T> {
  records: T[];
  total: number;
  size: number;
  current: number;
  pages: number;
}

// 通用响应结果
export interface Result<T> {
  code: number;
  message: string;
  data: T;
  success: boolean;
}
