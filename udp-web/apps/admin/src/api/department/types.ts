/**
 * 组织扩展属性值项
 */
export interface OrgExtendValueItem {
  fieldsId: string /* 属性ID */;
  fieldName: string /* 属性名称 */;
  fieldValue: string /* 属性值 */;
  fieldOption?: string /* 选项配置，JSON字符串 */;
}

/**
 * 组织扩展属性项
 */
export interface OrgExtendItem {
  id: string /* 属性ID */;
  fieldName: string /* 属性名称 */;
  fieldType: string /* 字段类型：INPUT、SELECT、RADIO、CHECKBOX */;
  fieldOption?: string /* 选项配置，JSON字符串 */;
  isShow: number /* 是否显示：1-是，0-否 */;
  createTime: string /* 创建时间 */;
}

/**
 * 组织扩展属性表单数据
 */
export interface OrgExtendFormData {
  id?: string /* 属性ID，编辑时传入 */;
  fieldName: string /* 属性名称 */;
  fieldType: string /* 字段类型：INPUT、SELECT、RADIO、CHECKBOX */;
  fieldOption?: string /* 选项配置，JSON字符串 */;
  isShow: number /* 是否显示：1-是，0-否 */;
}
