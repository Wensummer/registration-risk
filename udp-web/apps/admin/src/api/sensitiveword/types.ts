// 敏感词类型
export interface SensitiveWordType {
  id: string | number;
  senTypeName: string;
  createUser?: number;
  createTime?: string;
  updateUser?: number;
  updateTime?: string;
  delFlag?: boolean;
}

// 敏感词数据
export interface SensitiveWord {
  id: string | number;
  senTypeId: string | number;
  senTypeName: string;
  senContent: string;
  senReplace: string;
  createUser?: number;
  createTime?: string;
  updateUser?: number;
  updateTime?: string;
  delFlag?: boolean;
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

// 分页查询参数
export interface SensitiveWordQueryParams {
  current?: number;
  size?: number;
  senTypeId?: string | number;
  senContent?: string;
}

// 敏感词类型查询参数
export interface SensitiveWordTypeQueryParams {
  senTypeName?: string;
}

// 敏感词表单数据
export interface SensitiveWordFormData {
  id?: string | number;
  senTypeId: string | number;
  senContent: string;
  senReplace: string;
}

// 敏感词类型表单数据
export interface SensitiveWordTypeFormData {
  id?: string | number;
  senTypeName: string;
}

// 批量导入响应
export interface ImportResult {
  success: number;
  fail: number;
  total: number;
  failList?: Array<{
    row: number;
    reason: string;
  }>;
}

// 批量删除参数
export interface BatchDeleteParams {
  ids: (string | number)[];
}

// 批量替换参数
export interface BatchReplaceParams {
  senTypeId: string | number;
  senReplace: string;
}

// 导出敏感词参数
export interface ExportSensitiveWordParams {
  fileName: string;
  filter: Partial<SensitiveWordQueryParams>;
  columns?: string[];
}
