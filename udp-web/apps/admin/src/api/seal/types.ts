// 印章创建参数
export interface SealCreateParams {
  sealName: string /* 印章名称 */;
  sealType: number /* 印章类型 */;
  sealImage: string /* 印章图片 */;
  sealConfig?: string /* 印章配置 */;
  status?: number /* 状态 */;
  isDefault?: number /* 是否默认 */;
  description?: string /* 描述 */;
  recordSort?: number /* 记录排序 */;
}

// 印章实体
export interface Seal extends SealCreateParams {
  id: number /* 印章ID */;
  sealTypeName?: string /* 印章类型名称 */;
  statusName?: string /* 状态名称 */;
  createTime?: string /* 创建时间 */;
  updateTime?: string /* 更新时间 */;
  createUser?: string /* 创建人 */;
  updateUser?: string /* 更新人 */;
}

// 印章查询参数 (对应后端 SealQueryRequest)
export interface SealQueryParams {
  sealName?: string /* 印章名称 */;
  sealType?: number /* 印章类型 */;
  status?: number /* 状态 */;
  dateRange?: string[] /* 日期范围 */;
}

// 印章配置
export interface SealConfig {
  width: number /* 宽度 */;
  height: number /* 高度 */;
  borderWidth: number /* 边框宽度 */;
  borderColor: string /* 边框颜色 */;
  backgroundColor: string /* 背景颜色 */;
  fontSize: number /* 字体大小 */;
  fontFamily: string /* 字体系列 */;
  fontColor: string /* 字体颜色 */;
  text: string /* 印章文字 */;
  topText: string /* 顶部环绕文字 */;
  bottomText: string /* 底部横列文字 */;
  showStar: boolean /* 是否显示五角星 */;
  starSize?: number /* 五角星大小 */;
  starCount?: number /* 五角星数量 */;
  shape: 'circle' | 'ellipse' | 'square' /* 印章形状 */;
  
  // 新增高级配置
  borderStyle?: 'single' | 'double' /* 边框样式 */;
  borderGap?: number /* 双线边框间距 */;
  topTextArc?: number /* 顶部文字弧度 */;
  bottomTextArc?: number /* 底部文字弧度 */;
  starInnerRatio?: number /* 五角星内外半径比 */;
  starRotation?: number /* 五角星旋转角度 */;
  renderScale?: number /* 渲染倍数 */;
}

// 精确布局计算接口
export interface SealDimensions {
  outerRadius: number;        // 外圆半径
  innerRadius: number;        // 内圆半径 
  textRadius: number;         // 文字圆半径
  starRadius: number;         // 五角星半径
  borderWidth: number;        // 边框宽度
  center: { x: number; y: number }; // 中心点
}

// 印章更新参数
export interface SealUpdateRequest extends SealCreateParams {
  id: number;
}

// ID请求类型 (对应后端 SealIdRequest)
export interface SealIdRequest {
  id?: number; // 获取详情时使用
  ids?: number[]; // 批量操作时使用
}

// 印章类型选项
export const SEAL_TYPE_OPTIONS = [
  { label: '公章', value: 1 },
  { label: '财务章', value: 2 },
  { label: '法人章', value: 3 },
  { label: '部门章', value: 4 },
  { label: '自定义', value: 5 },
];

// 状态选项
export const STATUS_OPTIONS = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
];

// =====================================================
// 电子签名相关类型定义
// =====================================================

// 签名创建参数
export interface SignatureCreateParams {
  signatureName: string /* 签名名称 */;
  svgData: string /* SVG路径数据 */;
  isDefault?: boolean /* 是否默认签名 */;
  status?: number /* 状态：1-启用，0-未启用 */;
}

// 签名更新参数
export interface SignatureUpdateParams extends SignatureCreateParams {
  id: number /* 签名ID */;
}

// 签名实体 (对应后端 SignatureResponse)
export interface Signature {
  id: number /* 签名ID */;
  userId: number /* 用户ID */;
  signatureName: string /* 签名名称 */;
  svgData: string /* SVG路径数据 */;
  hashValue: string /* 防伪Hash值 */;
  isDefault: boolean /* 是否默认签名 */;
  status: number /* 状态：1-有效，0-无效 */;
  description?: string /* 描述 */;
  createTime?: string /* 创建时间 */;
  updateTime?: string /* 更新时间 */;
}

// 签名查询参数
export interface SignatureQueryParams {
  signatureName?: string /* 签名名称 */;
  status?: number /* 状态 */;
  onlyDefault?: boolean /* 只查询默认签名 */;
  userId?: number /* 用户ID */;
}

// ID请求类型
export interface SignatureIdRequest {
  id: number;
}

// 签名删除请求
export interface SignatureDeleteRequest {
  id: number;
}

// 设置默认签名请求
export interface SignatureSetDefaultRequest {
  id: number;
}

// 签名验证请求
export interface SignatureVerifyRequest {
  signatureId: number;
}

// 签名验证响应
export interface SignatureVerifyResponse {
  signatureId: number;
  userId: number;
  signatureName: string;
  hashValue: string;
  isValid: boolean;
  verifyMessage: string;
}

// 文档签名应用请求
export interface SignatureApplyRequest {
  signatureId: number;
  documentId: number;
  x: number /* X坐标 */;
  y: number /* Y坐标 */;
  width: number /* 宽度 */;
  height: number /* 高度 */;
  signatory?: string /* 签署人 */;
}

// 文档签名响应
export interface DocumentSignResponse {
  success: boolean;
  message: string;
  documentId: number;
  signatureId: number;
  signatureName: string;
  signatureType: string;
  x: number;
  y: number;
  width: number;
  height: number;
  signatory: string;
  signTime: string;
  hashValue: string;
}

// 签名审计响应
export interface SignatureAuditResponse {
  id: number;
  signatureId: number;
  userId: number;
  operationType: string;
  documentId?: number;
  operationDetail: string;
  operationResult: number;
  createTime: string;
  signatureName?: string;
  userName?: string;
}
