/**
 * 文件信息类型定义
 * 对照后端接口文档：文件列表.md
 */

/** 文件信息（对照后端 /api/fileInfo/page 响应 records 字段） */
export interface FileInfo {
  id: string;                   // ID
  url: string;                  // 文件访问地址
  filePath: string;             // 文件存储相对路径
  previewUrl: string;           // 文件预览地址
  fileName: string;             // 文件名
  fileType: string;             // 文件类型（MIME类型）
  fileSize: string;             // 文件大小（后端返回 string 类型）
  storageType?: string;         // 存储类型(local/sftp/minio)
  fileConfigId?: number;        // 文件配置ID
  publicAccess?: number;        // 桶访问类型（0-私有, 1-公有）
  businessId?: string;          // 业务ID
  createUser?: string;          // 创建人ID
  createTime: string;           // 创建时间
  updateUser?: string;          // 更新人ID
  updateTime?: string;          // 更新时间
  tenantId?: string;            // 租户ID
  delFlag?: boolean;            // 数据状态(0-默认,1-删除)
}

/** 分页查询参数（对照后端 /api/fileInfo/page 请求体） */
export interface FileInfoPageParams {
  model: {
    fileName?: string;          // 文件名（模糊查询）
    fileType?: string;          // 文件类型
    storageType?: string;       // 存储类型(local/sftp/minio)
    businessId?: string;        // 业务ID
    fileUrl?: string;           // 文件路径（模糊查询）
    createTimeStart?: string;   // 创建时间-开始
    createTimeEnd?: string;     // 创建时间-结束
  };
  current: number;              // 当前页码
  size: number;                 // 每页大小
}

/** 文件上传响应 */
export interface FileUploadResponse {
  id: string;                   // 文件ID
  fileUrl: string;              // 文件访问地址
  fileName: string;             // 文件名
  fileType: string;             // 文件类型（扩展名）
  fileSize: string;             // 文件大小（格式化后）
}

/** 分页响应 */
export interface PageResponse<T> {
  records: T[];                 // 列表数据
  total: number;                // 总数
  current: number;              // 当前页
  size: number;                 // 每页大小
}
