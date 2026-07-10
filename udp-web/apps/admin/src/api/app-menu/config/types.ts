export interface ApplicationAuth {
  /** 允许标志 - 后端为 Integer(0/1)，前端显示时使用 string 兼容 el-switch */
  allowedFlag: string | number
  appId: string
  createdBy?: string
  createdTime?: string
  entityId: string
  entityName: string
  entityType: string
  id?: string
  updatedBy?: string
  updatedTime?: string
}

/** 更新授权结果请求参数 */
export interface UpdateAllowedFlagRequest {
  id: string
  allowedFlag: number
}

/** 批量创建授权主体请求参数 */
export interface CreateAuthEntityBatchRequest {
  appId: string
  entities: Array<{
    entityId: string
    entityName: string
    entityType: string
    allowedFlag: number
  }>
}

/** 授权账号 */
export interface AppAuthAccount {
  id: string
  appId: string
  accountId: string
  loginCode: string
  nickname: string
  createdTime?: string
  updatedTime?: string
}

/** 添加授权账号请求参数 */
export interface AppAuthAccountAddRequest {
  appId: string
  appAuthAccountList: AppAuthAccount[]
}

/** 授权账号查询参数 */
export interface AppAuthAccountQueryParams {
  appId: string
  loginCode?: string
  nickname?: string
}

/** 授权角色 */
export interface AppAuthRole {
  id: string
  appId: string
  roleId: string
  roleName: string
  createdTime?: string
  updatedTime?: string
}

/** 添加授权角色请求参数 */
export interface AppAuthRoleAddRequest {
  appId: string
  appAuthRoleList: AppAuthRole[]
}

/** 授权角色查询参数 */
export interface AppAuthRoleQueryParams {
  appId: string
  roleName?: string
}

/** 授权组织 */
export interface AppAuthOrgan {
  id: string
  appId: string
  orgId: string
  orgCode: string
  orgName: string
  parentId?: string
  createdTime?: string
  updatedTime?: string
  children?: AppAuthOrgan[]
}

/** 添加授权组织请求参数 */
export interface AppAuthOrganAddRequest {
  appId: string
  appAuthOrganList: AppAuthOrgan[]
}

/** 授权组织查询参数 */
export interface AppAuthOrganQueryParams {
  appId: string
  orgCode?: string
  orgName?: string
}
