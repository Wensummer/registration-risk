export interface SmsChannelCreateParams {
  signature: string /* 短信签名 */;
  code: string /* 渠道编码 */;
  status: number /* 通道状态 0-禁用 1-启用 */;
  remark?: string /* 备注信息 */;
  recordSort?: number /* 记录排序 */;
  apiKey: string /* API访问密钥 */;
  apiSecret?: string /* API密钥密文 */;
  callbackUrl?: string /* 回调URL地址 */;
}

export interface SmsChannel extends SmsChannelCreateParams {
  id: string /* 主键ID */;
  createUser?: string /* 创建人 */;
  createTime?: string /* 创建时间 */;
  updateUser?: string /* 更新人 */;
  updateTime?: string /* 更新时间 */;
  tenantId?: string /* 租户ID */;
  delFlag?: number /* 数据状态标记 */;
}

export interface SmsChannelQueryParams {
  signature?: string /* 短信签名 */;
  code?: string /* 渠道编码 */;
  status?: number /* 通道状态 */;
}

export interface SmsChannelIdRequest {
  id?: string /* 主键ID */;
  ids?: string[] /* 主键ID数组，用于批量操作 */;
}

// ============ 短信模板相关类型 ============

export interface SmsTemplateCreateParams {
  type: number /* 模板类型 */;
  status: number /* 开启状态 0-禁用 1-启用 */;
  code: string /* 模板编码 */;
  name: string /* 模板名称 */;
  content: string /* 模板内容 */;
  params?: string[] /* 参数数组 */;
  remark?: string /* 备注 */;
  apiTemplateId: string /* 短信 API 的模板编号 */;
  channelId: string /* 短信渠道编号 */;
  channelCode?: string /* 短信渠道编码 */;
  recordSort?: number /* 记录排序 */;
}

export interface SmsTemplate extends SmsTemplateCreateParams {
  id: string /* 主键ID */;
  channelName?: string /* 短信渠道名称 */;
  createUser?: string /* 创建人 */;
  createTime?: string /* 创建时间 */;
  updateUser?: string /* 更新人 */;
  updateTime?: string /* 更新时间 */;
  tenantId?: string /* 租户ID */;
  version?: number /* 版本号 */;
  useCount?: number /* 使用次数 */;
  lastUsedTime?: string /* 最后使用时间 */;
}

export interface SmsTemplateQueryParams {
  type?: number /* 模板类型 */;
  status?: number /* 开启状态 */;
  code?: string /* 模板编码 */;
  name?: string /* 模板名称 */;
  channelId?: string /* 短信渠道编号 */;
  channelCode?: string /* 短信渠道编码 */;
  keyword?: string /* 关键字搜索 */;
}

export interface SmsTemplateSendTestParams {
  templateId: string /* 模板ID */;
  mobile: string /* 接收手机号 */;
  templateParams?: Record<string, string> /* 模板参数 */;
}

// ============ 短信日志相关类型 ============

export interface SmsLogQueryParams {
  mobile?: string /* 手机号 */;
  userId?: number /* 用户ID */;
  userType?: number /* 用户类型 */;
  channelId?: number /* 渠道ID */;
  templateId?: number /* 模板ID */;
  isSend?: boolean /* 是否发送 */;
  receiveStatus?: number /* 接收状态 */;
  sendTimeStart?: string /* 发送时间开始 */;
  sendTimeEnd?: string /* 发送时间结束 */;
  apiSerialNo?: string /* API序列号 */;
  apiRequestId?: string /* API请求ID */;
}

export interface SmsLog {
  id: number /* 日志ID */;
  channelId: number /* 渠道ID */;
  channelName?: string /* 渠道名称 */;
  templateId: number /* 模板ID */;
  templateName?: string /* 模板名称 */;
  mobile: string /* 手机号 */;
  userId: number /* 用户ID */;
  userName?: string /* 用户名 */;
  userType: number /* 用户类型 */;
  isSend: boolean /* 是否发送 */;
  sendTime: string /* 发送时间 */;
  sendContent: string /* 短信内容 */;
  templateParams?: string /* 模板参数 */;
  apiTemplateId: string /* API模板ID */;
  apiSendCode?: string /* API发送结果 */;
  apiSendMsg?: string /* API发送消息 */;
  apiRequestId?: string /* API请求ID */;
  apiSerialNo?: string /* API序列号 */;
  receiveStatus?: number /* 接收状态 */;
  receiveTime?: string /* 接收时间 */;
  apiReceiveCode?: string /* API接收结果 */;
  apiReceiveMsg?: string /* API接收消息 */;
  createTime: string /* 创建时间 */;
  updateTime?: string /* 更新时间 */;
  createUser?: string /* 创建人 */;
  updateUser?: string /* 更新人 */;
}

export interface SmsLogIdRequest {
  id: number /* 日志ID */;
}

// ============ 短信发送相关类型 ============

export interface SmsSendRequest {
  mobile: string /* 手机号 */;
  userId?: number /* 用户ID */;
  userType?: number /* 用户类型 */;
  templateCode: string /* 短信模板编号 */;
  templateParams?: Record<string, any> /* 短信模板参数 */;
}

export interface SmsSendResponse {
  logId: number /* 发送日志ID */;
  success: boolean /* 是否发送成功 */;
  message?: string /* 错误信息 */;
}

// ============ 短信白名单相关类型 ============

export interface SmsWhitelistCreateParams {
  type: string /* 白名单类型: PHONE-手机号, IP-IP地址 */;
  value: string /* 白名单值(手机号或IP地址) */;
  reason?: string /* 加入白名单原因 */;
  expireTime?: string /* 过期时间(NULL表示永久) */;
}

export interface SmsWhitelist extends SmsWhitelistCreateParams {
  id: string /* 主键ID */;
  createUser?: string /* 创建人 */;
  createTime?: string /* 创建时间 */;
  updateUser?: string /* 更新人 */;
  updateTime?: string /* 更新时间 */;
  tenantId?: string /* 租户ID */;
  delFlag?: number /* 删除标识 */;
}

export interface SmsWhitelistQueryParams {
  type?: string /* 白名单类型 */;
  value?: string /* 白名单值 */;
}

export interface SmsWhitelistIdRequest {
  id?: string /* 主键ID */;
  ids?: string[] /* 主键ID数组，用于批量操作 */;
}

// ============ 短信黑名单相关类型 ============

export interface SmsBlacklistCreateParams {
  type: string /* 黑名单类型: PHONE-手机号, IP-IP地址 */;
  value: string /* 黑名单值(手机号或IP地址) */;
  reason?: string /* 加入黑名单原因 */;
  expireTime?: string /* 过期时间(NULL表示永久) */;
}

export interface SmsBlacklist extends SmsBlacklistCreateParams {
  id: string /* 主键ID */;
  createUser?: string /* 创建人 */;
  createTime?: string /* 创建时间 */;
  updateUser?: string /* 更新人 */;
  updateTime?: string /* 更新时间 */;
  tenantId?: string /* 租户ID */;
  delFlag?: number /* 删除标识 */;
}

export interface SmsBlacklistQueryParams {
  type?: string /* 黑名单类型 */;
  value?: string /* 黑名单值 */;
}

export interface SmsBlacklistIdRequest {
  id?: string /* 主键ID */;
  ids?: string[] /* 主键ID数组，用于批量操作 */;
}

// ============ 短信限流配置相关类型 ============

export interface SmsRateLimitConfigCreateParams {
  ruleCode: string /* 限流规则编码 */;
  limitCount: number /* 限流次数 */;
  description?: string /* 规则描述 */;
  status: number /* 状态: 0-禁用 1-启用 */;
}

export interface SmsRateLimitConfig extends SmsRateLimitConfigCreateParams {
  id: string /* 主键ID */;
  createUser?: string /* 创建人 */;
  createTime?: string /* 创建时间 */;
  updateUser?: string /* 更新人 */;
  updateTime?: string /* 更新时间 */;
  tenantId?: string /* 租户ID */;
  delFlag?: number /* 删除标识 */;
}

export interface SmsRateLimitConfigQueryParams {
  ruleCode?: string /* 限流规则编码 */;
  status?: number /* 状态 */;
}

export interface SmsRateLimitConfigIdRequest {
  id?: string /* 主键ID */;
  ids?: string[] /* 主键ID数组，用于批量操作 */;
}
