/**
 * 文件配置类型定义
 */

/** 存储器类型枚举 */
export enum StorageType {
  LOCAL = 'local',     // 本地磁盘
  SFTP = 'sftp',       // SFTP 服务器
  MINIO = 'minio'      // MinIO 对象存储
}

/** 文件配置 */
export interface FileConfig {
  id: string
  configName: string           // 配置名称
  configRemark?: string        // 配置备注
  storageType: StorageType     // 存储器类型
  customDomain?: string        // 自定义域名
  isPrimary: number            // 是否主配置（0-否，1-是）
  status: number               // 激活状态（0-未激活, 1-已激活）
  createTime: string           // 创建时间
  updateTime?: string          // 更新时间

  // 本地磁盘和SFTP字段
  basePath?: string            // 基础路径

  // SFTP 字段
  host?: string                // 主机地址
  port?: number                // 主机端口
  username?: string            // 用户名
  password?: string            // 密码（脱敏显示）

  // MinIO 字段
  endpoint?: string            // 节点地址
  bucketName?: string          // 存储桶名称
  accessKey?: string           // 访问密钥
  accessSecret?: string        // 访问密钥秘钥（脱敏显示）
  pathStyle?: number           // 是否使用Path Style（0-否，1-是）
  publicAccess?: number        // 公开访问（0-私有，1-公开）
  region?: string              // 区域
}

/** 分页查询参数 */
export interface FileConfigPageParams {
  model: {
    configName?: string        // 配置名（模糊匹配）
    storageType?: string       // 存储器类型
    isPrimary?: number         // 是否主配置
  }
  current: number              // 当前页码
  size: number                 // 每页大小
}

/** 文件配置表单数据 */
export interface FileConfigFormData {
  id?: string                  // 配置ID（编辑时必填）
  configName: string           // 配置名称
  configRemark?: string        // 配置备注
  storageType: string          // 存储器类型
  customDomain?: string        // 自定义域名
  isPrimary?: number           // 是否主配置（0-否，1-是）

  // 本地磁盘和SFTP字段
  basePath?: string            // 基础路径

  // SFTP 字段
  host?: string                // 主机地址
  port?: number                // 主机端口
  username?: string            // 用户名
  password?: string            // 密码

  // MinIO 字段
  endpoint?: string            // 节点地址
  bucketName?: string          // 存储桶名称
  accessKey?: string           // 访问密钥
  accessSecret?: string        // 访问密钥秘钥
  pathStyle?: number           // 是否使用Path Style（0-否，1-是）
  publicAccess?: number        // 公开访问（0-私有，1-公开）
  region?: string              // 区域
}

/** 分页响应 */
export interface PageResponse<T> {
  records: T[]                 // 列表数据
  total: number                // 总数
  current: number              // 当前页
  size: number                 // 每页大小
}

/** API 响应 */
export interface ApiResponse<T = any> {
  code: number                 // 状态码（0表示成功）
  message: string              // 消息
  data: T                      // 数据
}
