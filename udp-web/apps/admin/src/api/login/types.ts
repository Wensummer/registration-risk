export interface AccountLoginParams {
  loginCode: string;
  password: string;
  tenantId: any;
}

export interface MenuResponse {
  id: string;
  menuName: string;
  icon?: string;
  url?: string;
  target?: string;
  parentId?: string;
  menuType?: number;
  permissionCode?: string;
  permissionType?: string;
  orderBy?: number;
  visual?: number;
  remarks?: string;
  stopUse?: number;
  parentCodes?: string;
  createUser?: string;
  updateUser?: string;
  createTime?: string;
  updateTime?: string;
  children?: MenuResponse[];
  component?: string;
}

export interface ApplicationResponse {
  appCode: string;
  appName: string;
  id: string;
  icon: string;
  url: string;
  appType: number;
  authSecret?: number;
}

export interface LoginResponse {
  isLogin?: boolean;
  loginDevice?: string;
  loginId: string;
  loginType?: string;
  sessionTimeout?: number;
  tag?: null | string;
  tokenActiveTimeout?: number;
  tokenName: string;
  tokenSessionTimeout?: number;
  tokenTimeout?: number;
  tokenValue: string;
}

export interface CheckAppAuthResponse {
  allowed: boolean;
  matchedEntityType: number;
  matchedEntityId: string;
  matchedEntityName: string;
  reason: string;
}

/**
 * 账号响应（用于账号切换）
 */
export interface AccountResponse {
  id: string;
  loginCode: string;
  nickname: string;
  userId: string;
  tenantId: string;
  tenantName: string;
  departmentId?: string;
  departmentName?: string;
  postIds?: string[];
  roleIds?: string[];
  type?: number;
  email?: string;
  description?: string;
  sort?: number;
  status?: number;
  workNum?: string;
  telephone?: string;
  createTime?: string;
  delFlag?: number;
  bindStatus?: number;
  subPositions?: Array<Record<string, any>>;
  lastEnableTime?: string;
  accountIds?: string[];
  ip?: string;
  posts?: Array<Record<string, any>>;
  userMsg?: Record<string, any>;
  isRealNameAuth?: number;
  thirdAccount?: string;
  avatar?: string;
  department?: Record<string, any>;
}

/**
 * 根据手机号查询关联账号请求参数
 */
export interface ListByMobileParams {
  mobile: string;
}

/**
 * 切换账号请求参数
 */
export interface SwitchAccountParams {
  targetAccountId: string;
  password?: string;
}

/**
 * 切换账号响应
 */
export interface SwitchAccountResponse {
  code: number;
  msg: string;
  data: string; // 新账号的登录Token
}
