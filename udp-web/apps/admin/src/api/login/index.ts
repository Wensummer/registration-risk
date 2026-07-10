import type {
  AccountLoginParams,
  ApplicationResponse,
  CheckAppAuthResponse,
  LoginResponse,
  MenuResponse,
  AccountResponse,
  ListByMobileParams,
  SwitchAccountParams,
} from './types';

import { requestClient } from '#/api/request';

export async function login(data: AccountLoginParams): Promise<LoginResponse> {
  return requestClient.post<LoginResponse>('/api/sso/login', data);
}

export async function logoutApi() {
  return requestClient.post('/api/account/logout');
}

export async function refreshTokenApi() {
  return requestClient.post('/api/account/token/refreshToken');
}

/**
 * 获取用户应用菜单（当前只有默认应用：后台管理）
 */
export async function getAllMenusApi(applicationId: string = '1') {
  return requestClient.post<MenuResponse[]>('/api/roleMenu/queryMenus', {
    applicationId,
  });
}

/**
 * 检查账号是否被授权
 * {
 *     "code": 0,
 *     "msg": "success",
 *     "data": {
 *         "allowed": false,
 *         "matchedEntityType": 1,
 *         "matchedEntityId": "2030930140029992962",
 *         "matchedEntityName": "zwwww",
 *         "reason": "账号[zwwww]已设置为拒绝访问"
 *     },
 *     "success": true
 * }
 */
export async function checkAppAuth(params: {appId: string, accountId: string}) {
  return requestClient.post<CheckAppAuthResponse>('/api/appAuthEntity/checkAuth', params);
}
/**
 * 获取用户应用列表（）
 * @returns
 */
export async function getAllApplicationsApi() {
  return requestClient.post<ApplicationResponse[]>(
    '/api/accountApplication/list',
  );
}

export async function getDigitalCaptcha() {
  return requestClient.post('/api/captcha/get');
}

export async function checkCaptchaRes(data: {
  captchaCode: any;
  captchaId: any;
}) {
  return requestClient.post('/api/captcha/check', data);
}

/**
 * 单点登录
 * @param loginCode 登录账号
 * @param authSecret 子应用认证密钥
 */
export async function ssoLoginAuthApi (data: {
  centerToken: string;
}) {
  return requestClient.post('/api/sso/loginAuth', data);
}

/**
 * 根据手机号查询关联账号（跨租户）
 * 用于多租户场景下，同一手机号关联多个账号的情况
 * @param data 包含手机号的请求参数
 * @returns 账号响应列表
 */
export async function listByMobileWithTenant(data: ListByMobileParams): Promise<AccountResponse[]> {
  return requestClient.post<AccountResponse[]>('/api/account/listByMobileWithTenant', data);
}

/**
 * 获取可切换账号列表
 * 获取当前登录账号可以切换的账号列表
 * 通过当前账号关联的用户手机号，查询该用户在所有租户下的其他账号
 * @returns 账号响应列表
 */
export async function getSwitchableAccounts(): Promise<AccountResponse[]> {
  return requestClient.post<AccountResponse[]>('/api/account/switch/list');
}

/**
 * 切换账号
 * 切换到指定的目标账号
 * 同租户切换：免密切换，无需提供密码
 * 跨租户切换：需要提供当前账号密码进行验证
 * @param data 包含目标账号ID和密码（跨租户切换时必填）的请求参数
 * @returns 新账号的登录Token
 */
export async function switchAccount(data: SwitchAccountParams): Promise<string> {
  return requestClient.post<string>('/api/account/switch', data);
}
