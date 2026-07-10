/**
 * 代码生成相关的TypeScript类型定义
 */

// ========== 基础类型 ==========

/**
 * 表类型枚举
 */
export type TableType = 'SINGLE' | 'TREE' | 'MAINSUB';

/**
 * 生成类型枚举
 */
export type GenerateType = 'project' | 'zip';

/**
 * 查询类型枚举
 */
export type QueryType =
  | 'EQ'
  | 'GE'
  | 'GT'
  | 'IN'
  | 'LE'
  | 'LIKE'
  | 'LT'
  | 'NE'
  | 'NOT_IN'
  | 'NOT_LIKE';

/**
 * 表单类型枚举
 */
export type FormType =
  | 'checkbox'
  | 'date'
  | 'datetime'
  | 'email'
  | 'input'
  | 'number'
  | 'password'
  | 'radio'
  | 'select'
  | 'tel'
  | 'textarea'
  | 'upload';

// ========== 数据库表相关 ==========

/**
 * 数据库表信息
 */
export interface DatabaseTable {
  /** 表名 */
  tableName: string;
  /** 表注释 */
  tableComment: string;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
  /** 引擎 */
  engine?: string;
  /** 字符集 */
  charset?: string;
  /** 表大小 */
  tableSize?: string;
  /** 行数 */
  tableRows?: number;
}

/**
 * 表列表查询参数
 */
export interface TableListParams {
  /** 表名关键字 */
  tableName?: string;
  /** 表注释关键字 */
  tableComment?: string;
}

// ========== 字段信息相关 ==========

/**
 * 数据库字段信息
 */
export interface DatabaseColumn {
  /** 字段名 */
  columnName: string;
  /** 字段注释 */
  columnComment: string;
  /** 数据类型 */
  dataType: string;
  /** Java类型 */
  javaType: string;
  /** Java属性名 */
  propertyName: string;
  /** 是否主键 */
  isPrimaryKey: boolean;
  /** 是否必填 */
  isRequired: boolean;
  /** 字段长度 */
  length?: number;
  /** 小数位数 */
  scale?: number;
  /** 是否自增 */
  isAutoIncrement: boolean;
  /** 默认值 */
  defaultValue?: string;
  /** 是否可查询 */
  isQuery: boolean;
  /** 查询方式 */
  queryType: QueryType;
  /** 是否在列表显示 */
  isList: boolean;
  /** 是否在表单显示 */
  isForm: boolean;
  /** 是否可编辑 */
  isEdit: boolean;
  /** 表单类型 */
  formType: FormType;
  /** 字典类型 */
  dictType?: string;
  /** 排序 */
  sort?: number;
  /** 列表排序 */
  listSort?: number;
  /** 表单排序 */
  formSort?: number;
}

/**
 * 表结构信息
 */
export interface TableMetadata {
  /** 表名 */
  tableName: string;
  /** 表注释 */
  tableComment: string;
  /** 字段列表 */
  columns: DatabaseColumn[];
  /** 主键字段 */
  primaryKey?: DatabaseColumn;
  /** 业务名称 */
  businessName: string;
  /** 模块名称 */
  moduleName: string;
  /** 类名前缀 */
  classPrefix: string;
  /** 包名 */
  packageName: string;
  /** 表类型 */
  tableType: TableType;
  /** 树表配置 */
  treeConfig?: TreeTableConfig;
  /** 主子表配置 */
  mainSubConfig?: MainSubTableConfig;
}

// ========== 生成配置相关 ==========

/**
 * 代码生成配置
 */
export interface GenerateConfig {
  /** 表名 */
  tableName: string;
  /** 模块名 */
  moduleName: string;
  /** 包名 */
  packageName: string;
  /** 作者名 */
  author: string;
  /** 生成路径 */
  outputPath: string;
  /** 表类型 */
  tableType: TableType;
  /** 生成类型 */
  generateType: GenerateType;
  /** 模板分组ID */
  templateGroupId?: number;
  /** 字段配置 */
  columnConfigs?: DatabaseColumn[];
  /** 树表配置 */
  treeConfig?: TreeTableConfig;
  /** 主子表配置 */
  mainSubConfig?: MainSubTableConfig;
}

/**
 * 生成选项
 */
export interface GenerateOptions {
  /** 是否生成API层 */
  generateApi: boolean;
  /** 是否生成Core层 */
  generateCore: boolean;
  /** 是否生成前端代码 */
  generateFrontend: boolean;
  /** 是否覆盖已存在文件 */
  overwrite: boolean;
  /** 是否生成Mapper XML */
  generateMapperXml: boolean;
  /** 是否生成Service接口 */
  generateService: boolean;
  /** 是否生成Controller */
  generateController: boolean;
  /** 是否生成菜单SQL */
  generateMenuSql: boolean;
}

/**
 * 树表配置
 */
export interface TreeTableConfig {
  /** 父ID字段名 */
  parentIdField: string;
  /** 树节点名称字段 */
  treeNameField: string;
  /** 树节点排序字段 */
  treeSortField: string;
}

/**
 * 主子表配置
 */
export interface MainSubTableConfig {
  /** 子表名列表 */
  subTableNames: string[];
  /** 外键字段名 */
  foreignKeyField: string;
}

// ========== 代码预览相关 ==========

/**
 * 代码预览结果
 */
export interface CodePreview {
  /** 模板路径 */
  templatePath: string;
  /** 生成的代码内容 */
  content: string;
  /** 文件名 */
  fileName: string;
  /** 文件类型 */
  fileType: string;
}

/**
 * 预览请求参数
 */
export interface PreviewRequest extends GenerateConfig {
  /** 表字段信息 */
  columns: DatabaseColumn[];
}

// ========== 生成结果相关 ==========

/**
 * 代码生成结果
 */
export interface GenerateResult {
  /** 生成状态 */
  success: boolean;
  /** 消息 */
  message: string;
  /** 生成的文件列表 */
  files: GeneratedFile[];
  /** 生成路径 */
  outputPath: string;
  /** 下载链接（当生成类型为zip时） */
  downloadUrl?: string;
}

/**
 * 生成的文件信息
 */
export interface GeneratedFile {
  /** 文件路径 */
  filePath: string;
  /** 文件名 */
  fileName: string;
  /** 文件大小 */
  fileSize: number;
  /** 生成时间 */
  generateTime: string;
}

// ========== 批量生成相关 ==========

/**
 * 批量生成请求
 */
export interface BatchGenerateRequest {
  /** 表名列表 */
  tableNames: string[];
  /** 生成配置 */
  config: Omit<GenerateConfig, 'tableName'>;
}

/**
 * 批量生成结果
 */
export interface BatchGenerateResult {
  /** 总数 */
  total: number;
  /** 成功数 */
  success: number;
  /** 失败数 */
  failed: number;
  /** 详细结果 */
  results: Array<{
    message: string;
    result?: GenerateResult;
    success: boolean;
    tableName: string;
  }>;
  /** 批量下载链接 */
  batchDownloadUrl?: string;
}

// ========== API响应类型 ==========

/**
 * API响应基础结构
 */
export interface ApiResponse<T = any> {
  /** 状态码 */
  code: number;
  /** 消息 */
  msg: string;
  /** 数据 */
  data: T;
}

/**
 * 分页响应结构
 */
export interface PageResponse<T = any> {
  /** 记录列表 */
  records: T[];
  /** 总记录数 */
  total: number;
  /** 当前页 */
  current: number;
  /** 每页大小 */
  size: number;
  /** 总页数 */
  pages: number;
}

/**
 * 表结构详细信息（用于查看功能）
 */
export interface TableInfo {
  /** 表名 */
  tableName: string;
  /** 表注释 */
  tableComment: string;
  /** 引擎 */
  engine: string;
  /** 字符集 */
  charset: string;
  /** 创建时间 */
  createTime: string;
  /** 更新时间 */
  updateTime?: string;
  /** 表大小 */
  tableSize: string;
  /** 行数 */
  tableRows: number;
  /** 字段列表 */
  columns: DatabaseColumn[];
  /** 索引信息 */
  indexes?: IndexInfo[];
}

/**
 * 索引信息
 */
export interface IndexInfo {
  /** 索引名 */
  indexName: string;
  /** 索引类型 */
  indexType: string;
  /** 是否唯一 */
  isUnique: boolean;
  /** 索引字段 */
  columns: string[];
}

/**
 * 代码预览响应结果
 */
export interface PreviewResponse {
  /** 生成的文件映射 */
  files: Record<string, string>;
}

// ========== 表单相关 ==========

/**
 * 表单验证规则
 */
export interface FormRule {
  required?: boolean;
  message?: string;
  trigger?: string | string[];
  min?: number;
  max?: number;
  pattern?: RegExp;
  validator?: (rule: any, value: any, callback: any) => void;
}

/**
 * 表单项配置
 */
export interface FormItemConfig {
  prop: string;
  label: string;
  type: string;
  placeholder?: string;
  options?: Array<{ label: string; value: any }>;
  rules?: FormRule[];
  disabled?: boolean;
  readonly?: boolean;
}

// ========== 字段配置相关 ==========

/**
 * 字段配置选项
 */
export interface FieldConfigOption {
  label: string;
  value: string | boolean;
  description?: string;
}

/**
 * 查询类型选项
 */
export const QUERY_TYPE_OPTIONS: FieldConfigOption[] = [
  { label: '等于', value: 'EQ', description: '精确匹配' },
  { label: '不等于', value: 'NE', description: '不等于匹配' },
  { label: '模糊查询', value: 'LIKE', description: '包含查询' },
  { label: '不包含', value: 'NOT_LIKE', description: '不包含查询' },
  { label: '大于', value: 'GT', description: '大于查询' },
  { label: '大于等于', value: 'GE', description: '大于等于查询' },
  { label: '小于', value: 'LT', description: '小于查询' },
  { label: '小于等于', value: 'LE', description: '小于等于查询' },
  { label: '范围查询', value: 'IN', description: '在指定范围内' },
  { label: '排除查询', value: 'NOT_IN', description: '不在指定范围内' },
];

/**
 * 表单类型选项
 */
export const FORM_TYPE_OPTIONS: FieldConfigOption[] = [
  { label: '文本输入框', value: 'input', description: '单行文本输入' },
  { label: '数字输入框', value: 'number', description: '数字输入' },
  { label: '密码输入框', value: 'password', description: '密码输入' },
  { label: '邮箱输入框', value: 'email', description: '邮箱输入' },
  { label: '电话输入框', value: 'tel', description: '电话号码输入' },
  { label: '多行文本框', value: 'textarea', description: '多行文本输入' },
  { label: '下拉选择框', value: 'select', description: '单选下拉框' },
  { label: '单选按钮组', value: 'radio', description: '单选按钮' },
  { label: '复选框组', value: 'checkbox', description: '多选复选框' },
  { label: '日期选择器', value: 'date', description: '日期选择' },
  { label: '日期时间选择器', value: 'datetime', description: '日期时间选择' },
  { label: '文件上传', value: 'upload', description: '文件上传组件' },
];

/**
 * 数据字典类型（动态加载）
 */
export interface DictionaryOption {
  /** 显示名称 */
  label: string;
  /** 值 */
  value: string;
  /** 描述 */
  description?: string;
}
