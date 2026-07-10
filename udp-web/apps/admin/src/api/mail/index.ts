import type {
  MailAccount,
  MailAccountCreateParams,
  MailAccountQueryParams,
  MailAccountIdRequest,
  MailTemplate,
  MailTemplateCreateParams,
  MailTemplateQueryParams,
  MailTemplateIdRequest,
  MailTemplatePreviewParams,
  MailLog,
  MailLogQueryParams,
  MailSendRequest,
  MailBlackWhiteListResponse,
  MailBlackWhiteResponse,
  MailBlackWhiteListCreateRequest,
  MailBlackWhiteListUpdateRequest,
  MailBlackWhiteListQueryRequest,
  MailRateLimitResponse,
  MailRateLimitCreateResponse,
  MailRateLimitUpdateResponse,
  MailRateLimitCreateRequest,
  MailRateLimitUpdateRequest,
  MailRateLimitQueryRequest,
} from './types';

import { requestClient } from '../request';
import type { PageParam, PageResult } from '../log/types';

// ============ 邮件账号相关 API ============

const ACCOUNT_BASE_URL = '/api/mailAccount';

/**
 * 创建邮件账号
 */
export const createMailAccount = (
  params: MailAccountCreateParams,
): Promise<string> => {
  return requestClient.post(`${ACCOUNT_BASE_URL}/create`, params);
};

/**
 * 更新邮件账号
 */
export const updateMailAccount = (params: MailAccount): Promise<boolean> => {
  return requestClient.post(`${ACCOUNT_BASE_URL}/update`, params);
};

/**
 * 删除邮件账号
 */
export const deleteMailAccount = (ids: string[]): Promise<boolean> => {
  return requestClient.post(`${ACCOUNT_BASE_URL}/delete`, { ids });
};

/**
 * 批量删除邮件账号
 */
export const deleteMailAccountList = (ids: string[]): Promise<boolean> => {
  return requestClient.post(`${ACCOUNT_BASE_URL}/deleteList`, { ids });
};

/**
 * 根据ID获取邮件账号
 */
export const getMailAccount = (id: string): Promise<MailAccount> => {
  return requestClient.post(`${ACCOUNT_BASE_URL}/get`, { id });
};

/**
 * 分页查询邮件账号
 */
export const getMailAccountList = (
  params: PageParam<MailAccountQueryParams>,
): Promise<PageResult<MailAccount>> => {
  return requestClient.post(`${ACCOUNT_BASE_URL}/page`, params);
};

/**
 * 查询所有渠道信息
 */
export const getAllMailList = (): Promise<MailAccount> => {
  return requestClient.post(`${ACCOUNT_BASE_URL}/listAll`);
};

/**
 * 启用/禁用账号
 */
export const updateMailAccountStatus = (
  id: string,
  status: number,
): Promise<boolean> => {
  return requestClient.post(`${ACCOUNT_BASE_URL}/updateStatus`, { id, status });
};

/**
 * 设置默认账号
 */
export const setDefaultAccount = (id: string): Promise<boolean> => {
  return requestClient.post(`${ACCOUNT_BASE_URL}/setDefault`, { id });
};

/**
 * 测试账号连接
 */
export const testConnection = (id: string): Promise<boolean> => {
  return requestClient.post(`${ACCOUNT_BASE_URL}/testConnection`, { id });
};

// ============ 邮件模板相关 API ============

const TEMPLATE_BASE_URL = '/api/mailTemplate';

/**
 * 创建邮件模板
 */
export const createMailTemplate = (
  params: MailTemplateCreateParams,
): Promise<string> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/create`, params);
};

/**
 * 更新邮件模板
 */
export const updateMailTemplate = (params: MailTemplate): Promise<boolean> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/update`, params);
};

/**
 * 删除邮件模板
 */
export const deleteMailTemplate = (id: string): Promise<boolean> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/delete`, { id });
};

/**
 * 批量删除邮件模板
 */
export const deleteMailTemplateList = (ids: string[]): Promise<boolean> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/deleteList`, { ids });
};

/**
 * 根据ID获取邮件模板
 */
export const getMailTemplate = (id: string): Promise<MailTemplate> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/get`, { id });
};

/**
 * 根据编码获取邮件模板
 */
export const getMailTemplateByCode = (
  templateCode: string,
): Promise<MailTemplate> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/getByCode`, { templateCode });
};

/**
 * 分页查询邮件模板
 */
export const getMailTemplateList = (
  params: PageParam<MailTemplateQueryParams>,
): Promise<PageResult<MailTemplate>> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/page`, params);
};

/**
 * 启用/禁用模板
 */
export const updateMailTemplateStatus = (
  id: string,
  status: number,
): Promise<boolean> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/updateStatus`, { id, status });
};

/**
 * 预览模板
 */
export const previewMailTemplate = (
  params: MailTemplatePreviewParams,
): Promise<MailTemplate> => {
  return requestClient.post(`${TEMPLATE_BASE_URL}/preview`, params);
};

// ============ 邮件日志相关 API ============

const LOG_BASE_URL = '/api/mailLog';

/**
 * 分页查询邮件日志
 */
export const getMailLogList = (
  params: PageParam<MailLogQueryParams>,
): Promise<PageResult<MailLog>> => {
  return requestClient.post(`${LOG_BASE_URL}/page`, params);
};

/**
 * 根据ID获取邮件日志
 */
export const getMailLog = (id: string): Promise<MailLog> => {
  return requestClient.post(`${LOG_BASE_URL}/get`, { id });
};

// ============ 邮件发送相关 API ============

const SEND_BASE_URL = '/api/mailSend';

/**
 * 发送邮件
 */
export const sendMail = (params: MailSendRequest): Promise<string> => {
  return requestClient.post(`${SEND_BASE_URL}/send`, params);
};

/**
 * 通过模板发送邮件
 */
export const sendMailByTemplate = (
  templateCode: string,
  toEmail: string,
  params: Record<string, any>,
): Promise<string> => {
  return requestClient.post(
    `${SEND_BASE_URL}/sendByTemplate`,
    {
      templateCode,
      toEmail,
      templateParams: params,
    },
  );
};

/**
 * 批量发送邮件
 */
export const sendBatchMail = (
  requests: MailSendRequest[],
): Promise<string[]> => {
  return requestClient.post(`${SEND_BASE_URL}/sendBatch`, requests);
};

/**
 * 异步发送邮件
 */
export const sendMailAsync = (params: MailSendRequest): Promise<void> => {
  return requestClient.post(`${SEND_BASE_URL}/sendAsync`, params);
};

// ============ 邮件黑白名单相关 API ============

const BLACK_WHITE_BASE_URL = '/api/mail/blackWhite';

/**
 * 创建邮件黑白名单
 * POST /api/mail/blackWhite/create
 */
export const createMailBlackWhite = (
  params: MailBlackWhiteListCreateRequest,
): Promise<MailBlackWhiteListResponse> => {
  return requestClient.post(`${BLACK_WHITE_BASE_URL}/create`, params);
};

/**
 * 更新邮件黑白名单
 * POST /api/mail/blackWhite/update
 */
export const updateMailBlackWhite = (
  params: MailBlackWhiteListUpdateRequest,
): Promise<MailBlackWhiteResponse> => {
  return requestClient.post(`${BLACK_WHITE_BASE_URL}/update`, params);
};

/**
 * 删除邮件黑白名单
 * POST /api/mail/blackWhite/delete
 */
export const deleteMailBlackWhite = (id: number): Promise<MailBlackWhiteResponse> => {
  return requestClient.post(`${BLACK_WHITE_BASE_URL}/delete`, { id });
};

/**
 * 批量删除邮件黑白名单
 * POST /api/mail/blackWhite/deleteBatch
 */
export const deleteMailBlackWhiteBatch = (ids: number[]): Promise<MailBlackWhiteResponse> => {
  return requestClient.post(`${BLACK_WHITE_BASE_URL}/deleteBatch`, ids);
};

/**
 * 分页查询邮件黑白名单
 * POST /api/mail/blackWhite/page
 */
export function getMailBlackWhiteList(
  params: PageParam<MailBlackWhiteListQueryRequest>,
): Promise<PageResult<MailBlackWhiteListResponse>> {
  return requestClient.post(`${BLACK_WHITE_BASE_URL}/page`, params);
}

// ============ 邮件限流相关 API ============

const RATE_LIMIT_BASE_URL = '/api/mail/rateLimit';

/**
 * 创建邮件限流规则
 * POST /api/mail/rateLimit/create
 */
export const createMailRateLimit = (
  params: MailRateLimitCreateRequest,
): Promise<MailRateLimitCreateResponse> => {
  return requestClient.post(`${RATE_LIMIT_BASE_URL}/create`, params);
};

/**
 * 更新邮件限流规则
 * POST /api/mail/rateLimit/update
 */
export const updateMailRateLimit = (
  params: MailRateLimitUpdateRequest,
): Promise<MailRateLimitUpdateResponse> => {
  return requestClient.post(`${RATE_LIMIT_BASE_URL}/update`, params);
};

/**
 * 删除邮件限流规则
 * POST /api/mail/rateLimit/delete
 */
export const deleteMailRateLimit = (id: number): Promise<MailRateLimitUpdateResponse> => {
  return requestClient.post(`${RATE_LIMIT_BASE_URL}/delete`, { id });
};

/**
 * 分页查询邮件限流规则
 * POST /api/mail/rateLimit/page
 */
export const getMailRateLimitList = (
  params: PageParam<MailRateLimitQueryRequest>,
): Promise<PageResult<MailRateLimitResponse>> => {
  return requestClient.post(`${RATE_LIMIT_BASE_URL}/page`, params);
};
