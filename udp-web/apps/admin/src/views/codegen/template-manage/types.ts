/**
 * 模板管理相关的TypeScript类型定义
 */

// ========== 模板管理相关 ==========

/**
 * 模板分组类型
 */
export type TemplateGroupType = 'CUSTOM' | 'SYSTEM';
export type TemplateTableType = 'MAINSUB' | 'SINGLE' | 'TREE';

/**
 * 模板文件类型
 */
export type TemplateFileType = 'JAVA' | 'OTHER' | 'SQL' | 'TS' | 'VUE' | 'XML';
/**
 * controller、service、mapper、model、entity、feign、sql、view
 */
export type TemplateFileLocal =
  | 'CONTROLLER'
  | 'ENTITY'
  | 'FEIGN'
  | 'MAPPER'
  | 'MODEL'
  | 'SERVICE'
  | 'SQL'
  | 'VIEW';

/**
 * 模板分组
 */
export interface TemplateGroup {
  /** ID */
  id?: number;
  /** 分组名称 */
  groupName: string;
  /** 分组编码 */
  groupCode: string;
  /** 分组类型 */
  groupType: TemplateGroupType;
  /** 描述 */
  description?: string;
  /** 是否默认分组 */
  isDefault?: boolean;
  /** 状态 */
  status?: boolean;
  /** 排序 */
  recordSort?: number;
  /** 支持的表类型 */
  supportedTableTypes?: string[];
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
  /** 模板文件列表 */
  templateFiles?: TemplateFile[];
}

/**
 * 模板文件
 */
export interface TemplateFile {
  /** ID */
  id?: number;
  /** 分组ID */
  groupId: number;
  /** 文件名 */
  fileName: string;
  /** 文件路径 */
  fileLocal: TemplateFileLocal;
  /** 文件类型 */
  fileType: TemplateFileType;
  /** 模板内容 */
  templateContent: string;
  /** 描述 */
  description?: string;
  /** 状态 */
  status?: boolean;
  /** 排序 */
  recordSort?: number;
  /** 创建时间 */
  createTime?: string;
  /** 更新时间 */
  updateTime?: string;
  /** 所属分组 */
  group?: TemplateGroup;
}

/**
 * 模板分组查询参数
 */
export interface TemplateGroupQueryRequest {
  /** 分组名称 */
  groupName?: string;
  /** 分组编码 */
  groupCode?: string;
  /** 分组类型 */
  groupType?: TemplateGroupType;
  /** 状态 */
  status?: boolean;
}

/**
 * 模板文件查询参数
 */
export interface TemplateFileQueryRequest {
  /** 分组ID */
  groupId?: number;
  /** 文件名 */
  fileName?: string;
  /** 文件类型 */
  fileType?: TemplateFileType;
  /** 状态 */
  status?: boolean;
}

/**
 * 模板分组保存请求
 */
export interface TemplateGroupSaveRequest {
  /** 分组名称 */
  groupName: string;
  /** 分组编码 */
  groupCode: string;
  /** 分组类型 */
  groupType: TemplateGroupType;
  /** 分组类型 */
  tableType: TemplateTableType;
  /** 描述 */
  description?: string;
  /** 是否默认分组 */
  isDefault?: boolean;
  /** 状态 */
  status?: boolean;
  /** 排序 */
  recordSort?: number;
}

/**
 * 模板文件保存请求
 */
export interface TemplateFileSaveRequest {
  /** 分组ID */
  groupId: number;
  /** 文件名 */
  fileName: string;
  /** 文件路径 */
  fileLocal: TemplateFileLocal;
  /** 文件类型 */
  fileType: TemplateFileType;
  /** 模板内容 */
  templateContent: string;
  /** 描述 */
  description?: string;
  /** 状态 */
  status?: boolean;
  /** 排序 */
  recordSort?: number;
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
