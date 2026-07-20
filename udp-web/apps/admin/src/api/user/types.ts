export type UserCreateModel = {
  account: UserAccountCreateParams;
  user: UserCreateParams;
};

export type UserCreateParams = {
  addr?: string /* 地址 */;
  departmentIds: string[];
  emergencyCall?: string /* 紧急电话 */;
  emergencyPerson?: string /* 紧急联系人 */;
  extendValues?: UserExtendValueItem[] /* 扩展属性值 */;
  gender: number /* 性别 1男 2女 */;
  idnum?: string /* 身份证号 */;
  mobile: string /* 手机号 */;
  name: string /* 姓名 */;
  remark?: string /* 备注 */;
  sort?: number /* 排序 */;
};

export type UserAccountCreateParams = {
  departmentId: string /* 部门ID */;
  description?: string /* 描述 */;
  loginCode: string /* 登录账号 */;
  nickname: string /* 昵称 */;
  postId?: string /* 岗位ID */;
  roleIds: string[] /* 角色ID组，支持多选 */;
  sort?: number /* 排序 */;
};

export type User = {
  createTime?: string /* 创建时间 */;
  createUser?: number /* 创建人 */;
  delFlag?: boolean /* 删除标志 */;
  departmentNames?: string[] /* 部门名称 */;
  extendValues?: UserExtendValueItem[] /* 扩展属性值 */;
  id: string /* 主键 */;
} & UserCreateParams;

export type UserFilterParams = {
  mobile?: string;
  name?: string;
};

/**
 * 用户扩展属性值项
 */
export interface UserExtendValueItem {
  fieldsId: string /* 属性ID */;
  fieldName: string /* 属性名称 */;
  fieldValue: string /* 属性值 */;
  fieldOption?: string /* 选项配置，JSON字符串 */;
}

/**
 * 用户扩展属性项
 */
export interface UserExtendItem {
  id: string /* 属性ID */;
  fieldName: string /* 属性名称 */;
  fieldType: string /* 字段类型：INPUT、SELECT、RADIO、CHECKBOX */;
  fieldOption?: string /* 选项配置，JSON字符串 */;
  isShow: number /* 是否显示：1-是，0-否 */;
  createTime: string /* 创建时间 */;
}

/**
 * 用户扩展属性表单数据
 */
export interface UserExtendFormData {
  id?: string /* 属性ID，编辑时传入 */;
  fieldName: string /* 属性名称 */;
  fieldType: string /* 字段类型：INPUT、SELECT、RADIO、CHECKBOX */;
  fieldOption?: string /* 选项配置，JSON字符串 */;
  isShow: number /* 是否显示：1-是，0-否 */;
}

export interface UserDeleteModel {
  deleteAccount: boolean;
  userIds: string[];
}

/**
 * 工作交接模型
 */
export interface WorkTransferModel {
  accountIds: string[];
  targetUserId: string;
}
