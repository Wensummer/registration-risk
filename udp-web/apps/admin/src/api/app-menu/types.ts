/**
 * 应用对象（与后端 ApplicationResponse 对应）
 */
export interface App {
  id?: string;
  tenantId?: number;
  appName?: string;
  appCode?: string;
  icon?: string;
  url?: string;
  appType?: number; // 0-系统内，1-系统外
  mobileApplication?: number; // 0-否，1-是，2-通用
  sort?: number;
  status?: number; // 1-启用，0-停用
  description?: string;
  createUser?: number;
  createTime?: string;
  updateUser?: number;
  updateTime?: string;
  delFlag?: number;
  // 扩展属性值（前端动态添加，后端列表接口不返回）
  extendValues?: ApplicationExtendValueItem[];
}

/**
 * 应用创建参数（与后端 ApplicationRequest 对应）
 */
export interface AppCreateParams {
  appName: string;
  appCode: string;
  icon: string;
  url?: string;
  appType: number; // 0-系统内，1-系统外
  mobileApplication?: number; // 0-否，1-是，2-通用
  sort: number;
  status: number;
  description?: string;
}

/**
 * 应用更新参数（与后端 ApplicationRequest 对应）
 */
export interface AppUpdateParams {
  id: string;
  appName?: string;
  appCode?: string;
  icon?: string;
  url?: string;
  appType?: number; // 0-系统内，1-系统外
  mobileApplication?: number; // 0-否，1-是，2-通用
  sort?: number;
  status?: number;
  description?: string;
}

/**
 * 应用查询参数
 */
export interface AppFilterParams {
  appName?: string;
  appCode?: string;
  status?: string;
  mobileApplication?: number; // 0-否，1-是，2-通用
}

/**
 * 应用列表响应
 */
export interface AppListResponse {
  records: App[];
  total: number;
  size: number;
  current: number;
  pages: number;
}

/**
 * 应用扩展属性值项
 */
export interface ApplicationExtendValueItem {
  id: string;
  dataId: string;          // 业务数据ID（应用ID）
  fieldsId: string;        // 扩展字段配置ID
  fieldValue: string;      // 扩展字段值
  fieldName?: string;       // 冗余字段名称
  fieldType?: string;       // 冗余字段类型
  fieldOption?: string;     // 冗余选项配置
  createTime?: string;
  updateTime?: string;
}

/**
 * 应用扩展属性项（元数据）
 */
export interface ApplicationExtendItem {
  id: string;
  fieldName: string;
  fieldType: string;        // INPUT | SELECT | RADIO | CHECKBOX
  fieldOption?: string;     // 选项配置，JSON字符串
  isShow: number;           // 是否显示：1-是，0-否
  createTime: string;
  updateTime?: string;
}

/**
 * 应用扩展属性表单数据
 */
export interface ApplicationExtendFormData {
  id?: string;
  fieldName: string;
  fieldType: string;
  fieldOption?: string;
  isShow: number;
}

/**
 * 扩展后的应用类型（添加扩展属性值）
 */
export interface AppWithExtend extends App {
  extendValues?: ApplicationExtendValueItem[];
}
