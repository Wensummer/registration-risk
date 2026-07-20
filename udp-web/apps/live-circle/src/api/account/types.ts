export interface AccountCreateParams {
  avatar?: string /* 头像 */;
  departmentId: string /* 部门ID */;
  description?: string /* 描述 */;
  loginCode: string /* 登录账号 */;
  nickname: string /* 昵称 */;
  postIds?: string[] /* 岗位ID组，支持多选 */;
  roleIds: string[] /* 角色ID组，支持多选 */;
  sort?: number /* 排序 */;
  status: number /* 状态 */;
  subPositions?: AccountSubPosition[] /* 附属组织岗位 */;
  telephone?: string /* 电话 */;
  userId?: string /* 用户ID */;
  workNum?: string /* 工号 */;
}

export interface AccountSubPosition {
  subDepartmentId: string /* 子部门ID */;
  subDepartmentName: string /* 子部门名称 */;
  subPostIds: string[] /* 子岗位ID */;
}

export interface Account extends AccountCreateParams {
  bindStatus?: number /* 绑定状态 */;
  createTime?: string /* 创建时间 */;
  createUser?: number /* 创建人 */;
  delFlag?: boolean /* 删除标志 */;
  departFullName?: string /* 部门全路径 */;
  departmentName?: string /* 部门名称 */;
  departName?: string /* 部门名称 */;
  id: string /* 主键 */;
  type: number | string /* 主键 */;
}

export interface AccountFilterParams {
  bindStatus?: number /* 绑定状态 */;
  departmentId?: string /* 部门ID */;
  loginCode?: string /* 登录账号 */;
  nickname?: string /* 昵称 */;
  status?: number /* 状态 */;
}

/**
 * 账号查询参数
 */
export interface AccountQueryParams {
  departmentId?: string /* 部门ID */;
  loginCode?: string /* 登录账号 */;
  nickname?: string /* 昵称 */;
  type?: number /* 账号类型 */;
  userId?: number | string /* 用户ID */;
}

export interface AccountAvatar {
  accountId: string;
  avatarBase64: string;
}

// 添加密码修改参数类型
export interface ChangePasswordParams {
  accountId?: number | string;
  loginCode: string;
  oldPassword: string;
  password: string;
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
