import type { TableData } from '@udp/component-ui';

// 在线用户类型定义
export interface OnlineUser extends TableData {
  accountName: string;
  loginTime: string;
  loginIp: string;
  sessionId: string;
  browserInfo: string;
  osInfo: string;
  sessionCode: string;
  token: string;
  id: string;
}

// 查询参数类型
export interface OnlineUserFilterParams {
  accountName?: string;
}

// 强退请求
export interface ForceLogoutRequest {
  id: string | number;
  actionFlag: 'session_exit' | 'user_exit';
}
