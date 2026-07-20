import type { HttpListResponse, HttpPageRequestParams } from '@udp/request';
import type {
  SmsBlacklist,
  SmsBlacklistCreateParams,
  SmsBlacklistQueryParams,
  SmsChannel,
  SmsChannelCreateParams,
  SmsChannelQueryParams,
  SmsLog,
  SmsLogQueryParams,
  SmsRateLimitConfig,
  SmsRateLimitConfigCreateParams,
  SmsRateLimitConfigQueryParams,
  SmsSendRequest,
  SmsSendResponse,
  SmsTemplate,
  SmsTemplateCreateParams,
  SmsTemplateQueryParams,
  SmsTemplateSendTestParams,
  SmsWhitelist,
  SmsWhitelistCreateParams,
  SmsWhitelistQueryParams,
} from './types';

import { requestClient } from '#/api/request';

const BASE_URL = '/api/smsChannel';

/**
 * 创建短信渠道
 */
export const createSmsChannel = (
  params: SmsChannelCreateParams,
): Promise<string> => {
  return requestClient.post(`${BASE_URL}/create`, params);
};

/**
 * 更新短信渠道
 */
export const updateSmsChannel = (params: SmsChannel): Promise<boolean> => {
  return requestClient.post(`${BASE_URL}/update`, params);
};

/**
 * 删除短信渠道
 */
export const deleteSmsChannel = (ids: string[]): Promise<boolean> => {
  return requestClient.post(`${BASE_URL}/delete`, { ids });
};

/**
 * 批量删除短信渠道
 */
export const deleteSmsChannelList = (ids: string[]): Promise<boolean> => {
  return requestClient.post(`${BASE_URL}/deleteList`, { ids });
};

/**
 * 根据ID获取短信渠道
 */
export const getSmsChannel = (id: string): Promise<SmsChannel> => {
  return requestClient.post(`${BASE_URL}/get`, { id });
};

/**
 * 分页查询短信渠道
 */
export const getSmsChannelList = (
  params: HttpPageRequestParams<SmsChannelQueryParams>,
): Promise<HttpListResponse<SmsChannel>> => {
  return requestClient.post(`${BASE_URL}/page`, params);
};

// ============ 短信模板相关 API ============

const TEMPLATE_BASE_URL = '/api/smsTemplate';

/**
 * 创建短信模板
 */
export const createSmsTemplate = (
  params: SmsTemplateCreateParams,
): Promise<string> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/create`, params);
};

/**
 * 更新短信模板
 */
export const updateSmsTemplate = (params: SmsTemplate): Promise<boolean> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/update`, params);
};

/**
 * 删除短信模板
 */
export const deleteSmsTemplate = (id: string): Promise<boolean> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/delete`, { id });
};

/**
 * 批量删除短信模板
 */
export const deleteSmsTemplateList = (ids: string[]): Promise<boolean> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/deleteList`, { ids });
};

/**
 * 根据ID获取短信模板
 */
export const getSmsTemplate = (id: string): Promise<SmsTemplate> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/get`, { id });
};

/**
 * 分页查询短信模板
 */
export const getSmsTemplateList = (
  params: HttpPageRequestParams<SmsTemplateQueryParams>,
): Promise<HttpListResponse<SmsTemplate>> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/page`, params);
};

/**
 * 模拟发送短信
 */
export const sendTestSms = (
  params: SmsTemplateSendTestParams,
): Promise<string> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/sendTest`, params);
};

/**
 * 提取模板参数
 */
export const extractTemplateParams = (content: string): Promise<string[]> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/extractParams`, { content });
};

// ============ 短信日志相关 API ============

const LOG_BASE_URL = '/api/smsLog';

/**
 * 根据ID获取短信日志
 */
export const getSmsLog = (id: number): Promise<SmsLog> => {
  return requestClient.post(`${LOG_BASE_URL}/get`, { id });
};

/**
 * 分页查询短信日志
 */
export const getSmsLogList = (
  params: HttpPageRequestParams<SmsLogQueryParams>,
): Promise<HttpListResponse<SmsLog>> => {
  return requestClient.post(`${LOG_BASE_URL}/page`, params);
};

// ============ 短信发送相关 API ============

const SEND_BASE_URL = '/api/smsSend';

/**
 * 发送单条短信
 */
export const sendSingleSms = (
  params: SmsSendRequest,
): Promise<SmsSendResponse> => {
  return requestClient.post(`${SEND_BASE_URL}/single`, params);
};

/**
 * 批量发送短信
 */
export const sendBatchSms = (
  params: SmsSendRequest,
): Promise<SmsSendResponse> => {
  return requestClient.post(`${SEND_BASE_URL}/batch`, params);
};

// ============ 短信白名单相关 API ============

const WHITELIST_BASE_URL = '/api/smsWhitelist';

/**
 * 创建短信白名单
 */
export const createSmsWhitelist = (
  params: SmsWhitelistCreateParams,
): Promise<string> => {
  return requestClient.post(`${WHITELIST_BASE_URL}/create`, params);
};

/**
 * 更新短信白名单
 */
export const updateSmsWhitelist = (params: SmsWhitelist): Promise<boolean> => {
  return requestClient.post(`${WHITELIST_BASE_URL}/update`, params);
};

/**
 * 删除短信白名单
 */
export const deleteSmsWhitelist = (ids: string[]): Promise<boolean> => {
  return requestClient.post(`${WHITELIST_BASE_URL}/delete`, { ids });
};

/**
 * 根据ID获取短信白名单
 */
export const getSmsWhitelist = (id: string): Promise<SmsWhitelist> => {
  return requestClient.post(`${WHITELIST_BASE_URL}/get`, { id });
};

/**
 * 分页查询短信白名单
 */
export const getSmsWhitelistList = (
  params: HttpPageRequestParams<SmsWhitelistQueryParams>,
): Promise<HttpListResponse<SmsWhitelist>> => {
  return requestClient.post(`${WHITELIST_BASE_URL}/page`, params);
};

// ============ 短信黑名单相关 API ============

const BLACKLIST_BASE_URL = '/api/smsBlacklist';

/**
 * 创建短信黑名单
 */
export const createSmsBlacklist = (
  params: SmsBlacklistCreateParams,
): Promise<string> => {
  return requestClient.post(`${BLACKLIST_BASE_URL}/create`, params);
};

/**
 * 更新短信黑名单
 */
export const updateSmsBlacklist = (params: SmsBlacklist): Promise<boolean> => {
  return requestClient.post(`${BLACKLIST_BASE_URL}/update`, params);
};

/**
 * 删除短信黑名单
 */
export const deleteSmsBlacklist = (ids: string[]): Promise<boolean> => {
  return requestClient.post(`${BLACKLIST_BASE_URL}/delete`, { ids });
};

/**
 * 根据ID获取短信黑名单
 */
export const getSmsBlacklist = (id: string): Promise<SmsBlacklist> => {
  return requestClient.post(`${BLACKLIST_BASE_URL}/get`, { id });
};

/**
 * 分页查询短信黑名单
 */
export const getSmsBlacklistList = (
  params: HttpPageRequestParams<SmsBlacklistQueryParams>,
): Promise<HttpListResponse<SmsBlacklist>> => {
  return requestClient.post(`${BLACKLIST_BASE_URL}/page`, params);
};

// ============ 短信限流配置相关 API ============

const RATE_LIMIT_BASE_URL = '/api/smsRateLimitConfig';

/**
 * 创建短信限流配置
 */
export const createSmsRateLimitConfig = (
  params: SmsRateLimitConfigCreateParams,
): Promise<string> => {
  return requestClient.post(`${RATE_LIMIT_BASE_URL}/create`, params);
};

/**
 * 更新短信限流配置
 */
export const updateSmsRateLimitConfig = (
  params: SmsRateLimitConfig,
): Promise<boolean> => {
  return requestClient.post(`${RATE_LIMIT_BASE_URL}/update`, params);
};

/**
 * 删除短信限流配置
 */
export const deleteSmsRateLimitConfig = (params: any) => {
  return requestClient.post(`${RATE_LIMIT_BASE_URL}/delete`, params);
};

/**
 * 根据ID获取短信限流配置
 */
export const getSmsRateLimitConfig = (
  id: string,
): Promise<SmsRateLimitConfig> => {
  return requestClient.post(`${RATE_LIMIT_BASE_URL}/get`, { id });
};

/**
 * 分页查询短信限流配置
 */
export const getSmsRateLimitConfigList = (
  params: HttpPageRequestParams<SmsRateLimitConfigQueryParams>,
): Promise<HttpListResponse<SmsRateLimitConfig>> => {
  return requestClient.post(`${RATE_LIMIT_BASE_URL}/page`, params);
};
