// ============ 邮件账号相关类型 ============

export interface MailAccountCreateParams {
  accountName: string /* 账号名称 */;
  accountCode: string /* 账号编码 */;
  smtpHost: string /* SMTP服务器域名 */;
  smtpPort: number /* SMTP服务器端口 */;
  smtpUsername: string /* SMTP用户名 */;
  smtpPassword: string /* SMTP密码 */;
  senderEmail: string /* 发件人邮箱 */;
  senderName?: string /* 发件人名称 */;
  enableSsl?: number /* 是否开启SSL(0-否,1-是) */;
  enableStarttls?: number /* 是否开启STARTTLS(0-否,1-是) */;
  authType?: string /* 认证方式 */;
  connectionTimeout?: number /* 连接超时时间(毫秒) */;
  readTimeout?: number /* 读取超时时间(毫秒) */;
  status?: number /* 状态(0-禁用,1-启用) */;
  isDefault?: number /* 是否默认账号(0-否,1-是) */;
  remark?: string /* 备注信息 */;
  recordSort?: number /* 记录排序 */;
}

export interface MailAccount extends MailAccountCreateParams {
  id: string /* 主键ID */;
  createUser?: string /* 创建者 */;
  createTime?: string /* 创建时间 */;
  updateUser?: string /* 更新人 */;
  updateTime?: string /* 更新时间 */;
  tenantId?: string /* 租户ID */;
}

export interface MailAccountQueryParams {
  accountName?: string /* 账号名称 */;
  accountCode?: string /* 账号编码 */;
  smtpHost?: string /* SMTP服务器域名 */;
  status?: number /* 状态 */;
  isDefault?: number /* 是否默认账号 */;
}

export interface MailAccountIdRequest {
  id?: string /* 主键ID */;
  ids?: string[] /* 主键ID数组，用于批量操作 */;
}

// ============ 邮件模板相关类型 ============

export interface MailTemplateCreateParams {
  templateCode: string /* 模板编码 */;
  templateName: string /* 模板名称 */;
  templateType: number /* 模板类型(1-通知,2-验证码,3-营销,4-系统) */;
  subject: string /* 邮件主题 */;
  content: string /* 邮件内容 */;
  contentType?: string /* 内容类型 */;
  params?: string /* 参数列表JSON */;
  accountId?: string /* 关联账号ID */;
  accountCode?: string /* 关联账号编码 */;
  status?: number /* 状态(0-禁用,1-启用) */;
  remark?: string /* 备注信息 */;
  recordSort?: number /* 记录排序 */;
}

export interface MailTemplate extends MailTemplateCreateParams {
  id: string /* 主键ID */;
  accountName?: string /* 账号名称 */;
  version?: number /* 版本号 */;
  useCount?: number /* 使用次数 */;
  lastUsedTime?: string /* 最后使用时间 */;
  createUser?: string /* 创建人 */;
  createTime?: string /* 创建时间 */;
  updateUser?: string /* 更新人 */;
  updateTime?: string /* 更新时间 */;
  tenantId?: string /* 租户ID */;
}

export interface MailTemplateQueryParams {
  templateCode?: string /* 模板编码 */;
  templateName?: string /* 模板名称 */;
  templateType?: number /* 模板类型 */;
  status?: number /* 状态 */;
  accountId?: string /* 关联账号ID */;
  accountCode?: string /* 关联账号编码 */;
  keyword?: string /* 关键字搜索 */;
}

export interface MailTemplateIdRequest {
  id?: string /* 主键ID */;
  ids?: string[] /* 主键ID数组，用于批量操作 */;
}

export interface MailTemplatePreviewParams {
  templateId: string /* 模板ID */;
  params?: Record<string, string> /* 模板参数 */;
}

// ============ 邮件日志相关类型 ============

export interface MailLogQueryParams {
  accountId?: number /* 账号ID */;
  accountCode?: string /* 账号编码 */;
  templateId?: number /* 模板ID */;
  templateCode?: string /* 模板编码 */;
  toEmail?: string /* 收件人邮箱 */;
  sendStatus?: number /* 发送状态(0-待发送,1-发送成功,2-发送失败) */;
  userId?: number /* 用户ID */;
  userType?: number /* 用户类型 */;
  sendTimeStart?: string /* 发送时间开始 */;
  sendTimeEnd?: string /* 发送时间结束 */;
  messageId?: string /* 邮件Message-ID */;
}

export interface MailLog {
  id: number /* 日志ID */;
  accountId: number /* 账号ID */;
  accountCode?: string /* 账号编码 */;
  accountName?: string /* 账号名称 */;
  templateId?: number /* 模板ID */;
  templateCode?: string /* 模板编码 */;
  templateName?: string /* 模板名称 */;
  toEmail: string /* 收件人邮箱 */;
  ccEmails?: string /* 抄送邮箱 */;
  bccEmails?: string /* 密送邮箱 */;
  subject: string /* 邮件主题 */;
  content: string /* 邮件内容 */;
  contentType?: string /* 内容类型 */;
  templateParams?: string /* 模板参数JSON */;
  sendStatus: number /* 发送状态(0-待发送,1-发送成功,2-发送失败) */;
  sendTime?: string /* 发送时间 */;
  errorMessage?: string /* 错误信息 */;
  errorCode?: string /* 错误码 */;
  messageId?: string /* 邮件Message-ID */;
  userId?: number /* 用户ID */;
  userType?: number /* 用户类型 */;
  ipAddress?: string /* 发送IP地址 */;
  createTime?: string /* 创建时间 */;
}

// ============ 邮件发送相关类型 ============

export interface MailSendRequest {
  accountId?: string /* 账号ID */;
  accountCode?: string /* 账号编码 */;
  templateId?: string /* 模板ID */;
  templateCode?: string /* 模板编码 */;
  templateParams?: Record<string, any> /* 模板参数 */;
  toEmail: string /* 收件人邮箱 */;
  ccEmails?: string[] /* 抄送邮箱列表 */;
  bccEmails?: string[] /* 密送邮箱列表 */;
  subject?: string /* 邮件主题 */;
  content?: string /* 邮件内容 */;
  contentType?: string /* 内容类型 */;
}

// ============ 邮件黑白名单相关类型 ============

/**
 * 邮件黑白名单创建请求
 */
export interface MailBlackWhiteListCreateRequest {
  type: number /* 类型(1-IP,2-邮箱) */;
  blackWhiteType: number /* 黑白名单类型(1-黑名单,2-白名单) */;
  value: string /* 值(IP或账号) */;
  reason?: string /* 原因 */;
  expireTime?: string /* 过期时间(NULL表示永久有效) */;
  recordSort?: number /* 排序 */;
}

/**
 * 邮件黑白名单更新请求
 */
export interface MailBlackWhiteListUpdateRequest {
  id: number /* 主键ID */;
  type: number /* 类型(1-IP,2-邮箱) */;
  blackWhiteType: number /* 黑白名单类型(1-黑名单,2-白名单) */;
  value: string /* 值(IP或账号) */;
  reason?: string /* 原因 */;
  expireTime?: string /* 过期时间(NULL表示永久有效) */;
  recordSort?: number /* 排序 */;
}

/**
 * 邮件黑白名单查询请求
 */
export interface MailBlackWhiteListQueryRequest {
  type?: number /* 类型(1-IP,2-邮箱) */;
  blackWhiteType?: number /* 黑白名单类型(1-黑名单,2-白名单) */;
  value?: string /* 值(IP或账号) */;
}

/**
 * 邮件黑白名单操作响应（创建/更新/删除）
 */
export interface MailBlackWhiteResponse {
  id: number;
  update: boolean;
  delete: boolean;
}

/**
 * 邮件黑白名单实体响应（分页查询）
 */
export interface MailBlackWhiteListResponse {
  id: number;
  blackWhiteType: number;
  type: number;
  value: string;
  reason: string /* 原因 */;
  expireTime: string /* 过期时间(NULL表示永久有效) */;
  recordSort: number;
  createUser: number;
  createTime: string;
  updateUser: number;
  updateTime: string;
}

// ============ 邮件限流相关类型 ============

/**
 * 邮件限流创建请求
 */
export interface MailRateLimitCreateRequest {
  ruleCode: string /* 限流规则编码 */;
  limitCount: number /* 限制次数 */;
  description?: string /* 规则描述 */;
  status?: number /* 状态(0-禁用,1-启用) */;
}

/**
 * 邮件限流更新请求
 */
export interface MailRateLimitUpdateRequest {
  id: number /* 主键ID */;
  ruleCode: string /* 限流规则编码 */;
  limitCount: number /* 限制次数 */;
  description?: string /* 规则描述 */;
  status?: number /* 状态(0-禁用,1-启用) */;
}

/**
 * 邮件限流查询请求
 */
export interface MailRateLimitQueryRequest {
  ruleCode?: string /* 限流规则编码 */;
  status?: number /* 状态 */;
}

/**
 * 邮件限流创建响应
 */
export interface MailRateLimitCreateResponse {
  id: number;
  ruleCode: string;
  limitCount: number;
  description: string;
  status: number;
  createUser: number;
  createTime: string;
  updateUser: number;
  updateTime: string;
}

/**
 * 邮件限流更新/删除响应
 */
export interface MailRateLimitUpdateResponse {
  update: boolean;
  delete: boolean;
}

/**
 * 邮件限流实体响应（分页查询）
 */
export interface MailRateLimitResponse {
  id: number;
  ruleCode: string;
  limitCount: number;
  description: string;
  status: number;
  createUser: number;
  createTime: string;
  updateUser: number;
  updateTime: string;
}
