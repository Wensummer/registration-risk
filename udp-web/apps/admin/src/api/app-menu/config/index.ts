import { requestClient } from '../../request';
import type { ApplicationAuth, UpdateAllowedFlagRequest, CreateAuthEntityBatchRequest, AppAuthAccount, AppAuthAccountAddRequest, AppAuthAccountQueryParams, AppAuthRole, AppAuthRoleAddRequest, AppAuthRoleQueryParams, AppAuthOrgan, AppAuthOrganAddRequest, AppAuthOrganQueryParams } from "#/api/app-menu/config/types";
import type { HttpListResponse, HttpPageRequestParams } from "@udp/request";

/**
 * 查询授权主体列表
 * @param data 查询参数
 *  current: number
 *  model: {
 *    appId: string
 *    entityName: string
 *  }
 *  size: number
 */
export const getAuthList = (data: HttpPageRequestParams<Partial<ApplicationAuth>>): Promise<HttpListResponse<ApplicationAuth>> => {
  return requestClient.post('/api/appAuthEntity/page', data);
};

/**
 * 批量新增授权主体
 * @param data 批量创建请求参数
 */
export const createAuthEntityBatch = (data: CreateAuthEntityBatchRequest): Promise<null> => {
  return requestClient.post('/api/appAuthEntity/createAppAuthEntityBatch', data);
};

/**
 * 更新授权结果（允许/拒绝）
 * @param data 更新请求参数
 */
export const updateAuthAllowedFlag = (data: UpdateAllowedFlagRequest): Promise<null> => {
  return requestClient.post('/api/appAuthEntity/updateAppAuthEntityAllowedFlag', data);
};

/**
 * 删除授权主体
 * @param id 授权主体id
 */
export const deleteAuth = (id: string): Promise<null> => {
  return requestClient.post('/api/appAuthEntity/deleteAppAuthEntity', { id });
};

/**
 * 获取所有同步数据ID
 * @param data
 *  appId: string
 *  syncType: 1(账号)，2(组织)， 3(角色)
 */
export const getAllAuthIds = (appId: string): Promise<ApplicationAuth[]> => {
  return requestClient.post('/api/appAuthEntity/getAppAuthEntityGroupByAppId', { appId });
};

/******** 组织 **********************/

/**
 * 查询所有的组织
 * @param data
 */
export const getOrganPage = (data: any): Promise<any[]> => {
  return requestClient.post('/api/org/list', data);
};

/**
 * 查询关联的组织
 * @param data
 */
export const getLinkOrganPage = (data: any): Promise<any[]> => {
  return requestClient.post('/api/app/org/getOrgByGroupId', data);
};

/**
 * 组织 - 关联
 * @param data
 *  appId: string
 *  orgs: Object[]
 *    appId: string
 *    orgId: string
 *    orgName: string
 *    parentId: string
 */
export const linkOrgans = (data: { appId: string, orgs: any[] }): Promise<null> => {
  return requestClient.post('/api/app/org/add', data);
};

/**
 * 组织 - 取消关联
 * @param data
 *  appId: string
 *  orgIds: string[]
 */
export const unLinkOrgan = (ids: string[]): Promise<null> => {
  return requestClient.post('/api/app/org/del', { ids });
};

/******** 授权账号 *********************/

/**
 * 分页查询授权账号
 * @param data 查询参数
 *  current: number
 *  model: {
 *    appId: string
 *    loginCode?: string
 *    nickname?: string
 *  }
 *  size: number
 */
export const getAppAuthAccountPage = (data: HttpPageRequestParams<AppAuthAccountQueryParams>): Promise<HttpListResponse<AppAuthAccount>> => {
  return requestClient.post('/api/appAuthAccount/page', data);
};

/**
 * 获取应用所有授权账号
 * @param appId 应用id
 */
export const getAllAppAuthAccount = (appId: string): Promise<AppAuthAccount[]> => {
  return requestClient.post('/api/appAuthAccount/getAppAuthAccountListByAppId', { appId });
};

/**
 * 更新授权账号（增量添加）
 * @param data 更新授权账号请求参数
 *  appId: string
 *  appAuthAccountList: AppAuthAccount[]
 */
export const updateAppAuthAccount = (data: AppAuthAccountAddRequest): Promise<null> => {
  return requestClient.post('/api/appAuthAccount/updateAppAuthAccount', data);
};

/**
 * 添加授权账号（已废弃，请使用 updateAppAuthAccount）
 * @deprecated 请使用 updateAppAuthAccount 替代
 * @param data 添加授权账号请求参数
 *  appId: string
 *  appAuthAccountList: AppAuthAccount[]
 */
export const addAppAuthAccount = (data: AppAuthAccountAddRequest): Promise<null> => {
  return requestClient.post('/api/appAuthAccount/createAppAuthAccountBatch', data);
};

/**
 * 删除授权账号
 * @param ids 授权账号id数组
 */
export const deleteAppAuthAccount = (ids: string[]): Promise<null> => {
  return requestClient.post('/api/appAuthAccount/deleteAppAuthAccount', ids);
};

/**
 * 同步授权账号
 * @param appId 应用id
 */
export const syncAppAuthAccount = (appId: string): Promise<null> => {
  return requestClient.post('/api/appAuthAccount/syncAppAuthAccount', { appId });
};

/******** 应用授权角色 *********************/

/**
 * 分页查询应用授权角色
 * @param data 查询参数
 */
export const getAppAuthRolePage = (data: HttpPageRequestParams<AppAuthRoleQueryParams>): Promise<HttpListResponse<AppAuthRole>> => {
  return requestClient.post('/api/appAuthRole/page', data);
};

/**
 * 获取应用所有授权角色
 * @param appId 应用id
 */
export const getAllAppAuthRole = (appId: string): Promise<AppAuthRole[]> => {
  return requestClient.post('/api/appAuthRole/getAppAuthRoleListByAppId', { appId });
};

/**
 * 更新授权角色（增量添加）
 * @param data 更新授权角色请求参数
 */
export const updateAppAuthRole = (data: AppAuthRoleAddRequest): Promise<null> => {
  return requestClient.post('/api/appAuthRole/updateAppAuthRole', data);
};

/**
 * 批量添加授权角色（已废弃，请使用 updateAppAuthRole）
 * @deprecated 请使用 updateAppAuthRole 替代
 * @param data 添加授权角色请求参数
 */
export const createAppAuthRole = (data: AppAuthRoleAddRequest): Promise<null> => {
  return requestClient.post('/api/appAuthRole/createAppAuthRole', data);
};

/**
 * 删除授权角色
 * @param ids 授权角色id数组
 */
export const deleteAppAuthRole = (ids: string[]): Promise<null> => {
  return requestClient.post('/api/appAuthRole/deleteAppAuthRole', ids);
};

/**
 * 同步授权角色
 * @param appId 应用id
 */
export const syncAppAuthRole = (appId: string): Promise<null> => {
  return requestClient.post('/api/appAuthRole/syncAppAuthRole', { appId });
};

/******** 应用授权组织 *********************/

/**
 * 根据应用ID获取应用授权组织列表
 * @param data 查询参数
 * appId: string
 * orgName?: string
 */
export const getAppAuthOrganPage = (data: AppAuthOrganQueryParams): Promise<AppAuthOrgan[]> => {
  return requestClient.post('/api/appAuthOrg/list', data);
};

/**
 * 更新应用授权组织
 * @param data 更新授权组织请求参数
 *  appId: string
 *  appAuthOrganList: AppAuthOrgan[]
 */
export const updateAppAuthOrgan = (data: AppAuthOrganAddRequest): Promise<null> => {
  return requestClient.post('/api/appAuthOrg/updateAppAuthOrg', data);
};

/**
 * 取消关联
 * @param ids 授权组织id数组
 */
export const deleteAppAuthOrgan = (ids: string[]): Promise<null> => {
  return requestClient.post('/api/appAuthOrg/deleteAppAuthOrg', ids);
};

/**
 * 同步应用授权组织
 * @param appId 应用id
 */
export const syncAppAuthOrgan = (appId: string): Promise<null> => {
  return requestClient.post('/api/appAuthOrg/syncAppAuthOrg', { appId });
};
