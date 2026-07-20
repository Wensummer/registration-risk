// 接口分类
export interface InterfaceCategory {
  id: string;
  categoryName: string;
  parentId?: string;
  children?: InterfaceCategory[];
  createUser?: number;
  createTime?: string;
  updateUser?: number;
  updateTime?: string;
  delFlag?: boolean;
}

// TableData接口，用于表格组件
export interface TableData {
  [key: string]: any;
}

// 数据接口类型枚举
export enum DataInterfaceType {
  API_OPERATION = 3, // API操作
  SQL_OPERATION = 2, // SQL操作
  STATIC_DATA = 1, // 静态数据
}

// 数据接口动作枚举
export enum DataInterfaceAction {
  ADD = 2, // 增加
  DELETE = 4, // 删除
  QUERY = 1, // 查询
  UPDATE = 3, // 修改
}

// 状态枚举
export enum DataInterfaceStatus {
  DISABLED = 0, // 关闭
  ENABLED = 1, // 开启
}

// 请求方法枚举
export enum RequestMethod {
  GET = 0,
  POST = 1,
}

// 参数类型
export interface Parameter {
  id: string;
  field: string;
  dataType: string;
  defaultValue?: number | string;
  source?: number; // 1-接口参数, 2-变量, 3-自定义, 4-分页参数, 5-回显参数
  required?: boolean; // 是否必填
  fieldName?: string; // 字段显示名
  description?: string;
  [key: string]: any; // 允许动态属性访问
}

// 字段类型
export interface Field {
  id: string;
  field: string;
  defaultValue: string;
  dataType?: string;
  required?: boolean;
  [key: string]: any; // 允许动态属性访问
}

// SQL配置类型
export interface SqlDataConfig {
  dbLinkId: string;
  sql: string;
}

// API配置类型
export interface ApiDataConfig {
  method: RequestMethod | string;
  url: string;
  header: Parameter[];
  query: Parameter[];
  body: Parameter[] | string;
  bodyType: number; // 0-none, 1-form-data, 2-x-www-form-urlencoded, 3-json, 4-xml
}

// API配置接口 (用于组件)
export interface ApiConfig {
  method: RequestMethod | string; // 请求方法
  url: string; // 请求URL
  header: any[] | Parameter[]; // 请求头参数
  query: any[] | Parameter[]; // 查询参数
  body: any | Parameter[] | string; // 请求体
  bodyType: number; // 请求体类型 0-none, 1-form-data, 2-x-www-form-urlencoded, 3-json, 4-xml
}

// 数据配置JSON
export interface DataConfigJson {
  staticData?: string;
  sqlData?: SqlDataConfig;
  apiData?: ApiDataConfig;
}

// 模拟数据接口（用于展示）
export interface MockDataInterface {
  id: string;
  name: string;
  method: string;
  url: string;
  description: string;
  status: string;
  categoryId: string;
  categoryName: string;
  type: string;
  requestParams: string;
  responseParams: string;
}

// 扩展接口定义，添加所需字段
export interface ExtendedDataInterface
  extends Omit<DataInterface, 'action' | 'status' | 'type'> {
  type?: DataInterfaceType;
  code: string; // 编码
  sort: number; // 排序
  status: DataInterfaceStatus; // 状态字符串
  authRequired?: boolean; // 鉴权
  sqlContent?: string;
  apiConfig?: ApiConfig;
  dataProcessing?: string;
  dataValidation?: string;
  dataStatistics?: string;
  dataEcho?: string; // 添加数据回显字段
  authType?: string;
  timeout?: number;
  action?: DataInterfaceAction;
  pagination?: boolean;
  fieldParams?: Field[];
  requestParamsList?: Parameter[];
}

// 数据接口
export interface DataInterface {
  id: number | string;
  name: string;
  code: string;
  type: DataInterfaceType; // 1-静态数据 2-SQL操作 3-API操作
  sort: number;
  status: DataInterfaceStatus; // 1-开启 0-关闭
  categoryId: string; // 分类id
  categoryName?: string;
  method?: string;
  url?: string;
  description?: string;
  requestParams?: string;
  responseParams?: string;
  dataConfigJson?: string; // 数据配置JSON字符串
  dataCountJson?: string; // 数量统计JSON字符串
  dataEchoJson?: string; // 数据回显JSON字符串
  dataJsJson?: string; // 数据处理JS字符串
  action?: DataInterfaceAction; // 1-查询 2-增加 3-修改 4-删除
  hasPage?: number; // 1-分页 2-不分页
  hasAuth?: number; // 1-开启鉴权 2-关闭鉴权
  fieldJson?: string; // 字段列表JSON字符串
  parameterJson?: string; // 接口参数JSON字符串
  createUser?: number;
  createTime?: string;
  updateUser?: number;
  updateTime?: string;
  delFlag?: boolean;
}

// 数据接口日志
export interface DataInterfaceLog {
  id: number | string;
  dataInterfaceId: string; // 数据接口id
  nickname: string; // 用户
  dataInterfaceName: string; // 数据接口名称
  dataInterfaceCode: string; // 数据接口编码
  ipAddress: string; // IP地址
  ipAddressName: string; // IP地址名称
  browser: string; // 浏览器
  platForm: string; // 平台
  requestMethod: string; // 请求方法
  requestDuration: number; // 请求耗时
  requestUrl: string; // 请求URL
  success: number; // 0-成功 1-失败
  requestTime: string; // 请求时间
}

// API响应类型
export interface ApiResponse<T = any> {
  code: number;
  msg: string;
  data: T;
}

// 分页响应类型
export interface PageResponse<T = any> {
  records: T[];
  total: number;
  size: number;
  current: number;
  pages: number;
}

// 查询条件模型
export interface QueryModel {
  name?: string;
  type?: DataInterfaceType;
  status?: DataInterfaceStatus;
  categoryId?: null | string; // 分类ID字段，允许null值
}

// 分页查询参数
export interface DataInterfaceQueryParams {
  current?: number;
  size?: number;
  model?: QueryModel;
}

// 日志查询参数
export interface DataInterfaceLogQueryParams {
  oauthId?: string; // 授权id
  dataInterfaceId?: string[]; // 数据接口id
  nickname?: string; // 用户名称
  requestMethod?: string; // GET, POST, DELETE, UPDATE
  start?: Date; // 开始时间
  end?: Date; // 结束时间
}

// 接口分类查询参数
export interface InterfaceCategoryQueryParams {
  categoryName?: string;
  parentId?: string;
}

// 树形数据接口查询参数
export interface TreeDataInterfaceQueryParams {
  dataInterfaceName?: string;
}

// 数据接口创建参数
export interface DataInterfaceCreateParams {
  name: string; // 数据接口名字
  code: string; // 编码
  type: DataInterfaceType; // 1-静态数据 2-SQL操作 3-API操作
  sort: number;
  status: DataInterfaceStatus; // 1-开启 0-关闭
  categoryId: string; // 分类id
  dataConfigJson?: string; // 数据配置JSON
  dataCountJson?: string; // 数量统计JSON
  dataEchoJson?: string; // 数据回显JSON
  dataJsJson?: string; // 数据处理JS
  description?: string; // 说明
  action?: DataInterfaceAction; // 1-查询 2-增加 3-修改 4-删除
  hasPage?: number; // 1-分页 2-不分页
  hasAuth?: number; // 1-开启鉴权 2-关闭鉴权
  fieldJson?: string; // 字段列表JSON
  parameterJson?: string; // 接口参数JSON
}

// 数据接口更新参数
export interface DataInterfaceUpdateParams extends DataInterfaceCreateParams {
  id: number | string;
}

// 接口分类表单数据
export interface InterfaceCategoryFormData {
  id?: string;
  categoryName: string;
  parentId?: string;
}

// 批量导入响应
export interface ImportResult {
  success: number;
  fail: number;
  failList?: Array<{
    reason: string;
    row: number;
  }>;
}

// 批量删除参数
export interface BatchDeleteParams {
  ids: (number | string)[];
}

// 接口测试参数
export interface InterfaceTestParams {
  id: number | string;
  requestData?: any;
}

// 接口测试结果
export interface InterfaceTestResult {
  statusCode: number;
  responseTime: number;
  headers: Record<string, string>;
  data: any;
}

// 清除日志参数
export interface ClearLogParams {
  dataInterfaceId: number | string;
  success: number; // 0-成功日志 1-失败日志
}

// 预览结果
export interface PreviewResult {
  preview: any;
}

// 树节点
export interface TreeNode {
  id: string;
  name: string;
  parentId: string;
  type: string; // 0-分类 1-接口
  children: TreeNode[];
}
