import type {
  DocumentSignResponse,
  Seal,
  SealCreateParams,
  SealIdRequest,
  SealQueryParams,
  SealUpdateRequest,
  Signature,
  SignatureApplyRequest,
  SignatureAuditResponse,
  SignatureDeleteRequest,
  SignatureIdRequest,
  SignatureQueryParams,
  SignatureSetDefaultRequest,
  SignatureVerifyRequest,
  SignatureVerifyResponse,
} from './types';

import type { PageParam, PageResult } from '#/api';

import { requestClient } from '#/api/request';
import type { HttpPageRequestParams, HttpListResponse } from '@udp/request';

const BASE_URL = '/api/seal';
const SIGNATURE_BASE_URL = '/api/signature';

// =====================================================
// 印章相关API
// =====================================================

/**
 * 创建印章
 */
export const createSeal = (params: SealCreateParams): Promise<number> => {
  return requestClient.post(`${BASE_URL}/create`, params);
};

/**
 * 更新印章
 */
export const updateSeal = (params: SealUpdateRequest): Promise<boolean> => {
  return requestClient.post(`${BASE_URL}/update`, params);
};

/**
 * 删除印章
 */
export const deleteSeal = (id: number): Promise<boolean> => {
  return requestClient.post(`${BASE_URL}/delete`, { id });
};

/**
 * 批量删除印章
 */
export const deleteSealList = (ids: number[]): Promise<boolean> => {
  return requestClient.post(`${BASE_URL}/deleteList`, { ids });
};

/**
 * 获取印章详情
 */
export const getSeal = (params: SealIdRequest): Promise<Seal> => {
  // 确保id存在，满足后端@NotNull验证
  if (!params.id) {
    throw new Error('印章ID不能为空');
  }
  return requestClient.post(`${BASE_URL}/get`, params);
};

/**
 * 分页查询印章列表
 */
export const getSealList = (
  params: PageParam<SealQueryParams>,
): Promise<PageResult<Seal>> => {
  return requestClient.post(`${BASE_URL}/page`, params);
};

// =====================================================
// 电子签名相关API
// =====================================================

/**
 * 创建手写签名
 */
export const createSignature = (params: {
  description?: string;
  isDefault?: boolean;
  recordSort?: number;
  signatureName: string;
  status?: number;
  svgData: string;
}): Promise<number> => {
  return requestClient.post(`${SIGNATURE_BASE_URL}/create`, params);
};

/**
 * 更新手写签名
 */
export const updateSignature = (params: {
  description?: string;
  id: number;
  isDefault?: boolean;
  recordSort?: number;
  signatureName: string;
  status?: number;
  svgData: string;
}): Promise<boolean> => {
  return requestClient.post(`${SIGNATURE_BASE_URL}/update`, params);
};

/**
 * 删除手写签名
 */
export const deleteSignature = (
  params: SignatureDeleteRequest,
): Promise<boolean> => {
  return requestClient.post(`${SIGNATURE_BASE_URL}/delete`, params);
};

/**
 * 获取签名详情
 */
export const getSignature = (
  params: SignatureIdRequest,
): Promise<Signature> => {
  return requestClient.post(`${SIGNATURE_BASE_URL}/get`, params);
};

/**
 * 获取用户签名列表
 */
export const getUserSignatures = (params?: {
  onlyDefault?: boolean;
  status?: number;
  userId?: number;
}): Promise<Signature[]> => {
  return requestClient.post(`${SIGNATURE_BASE_URL}/list`, params || {});
};

/**
 * 分页查询消息
 * @param params 分页参数和查询条件
 * @returns 消息分页结果
 */
export const pageList = (
  params: HttpPageRequestParams<SignatureQueryParams>,
): Promise<HttpListResponse<Signature>> => {
  return requestClient.post<HttpListResponse<Signature>>(
    '/api/signature/page',
    params,
  );
};

/**
 * 设置默认签名
 */
export const setDefaultSignature = (
  params: SignatureSetDefaultRequest,
): Promise<boolean> => {
  return requestClient.post(`${SIGNATURE_BASE_URL}/setDefault`, params);
};

/**
 * 验证签名完整性
 */
export const verifySignature = (
  params: SignatureVerifyRequest,
): Promise<SignatureVerifyResponse> => {
  return requestClient.post(`${SIGNATURE_BASE_URL}/verify`, params);
};

/**
 * 应用签名到文档
 */
export const applySignature = (
  params: SignatureApplyRequest,
): Promise<DocumentSignResponse> => {
  return requestClient.post(`${SIGNATURE_BASE_URL}/apply`, params);
};

/**
 * 获取签名审计日志
 */
export const getSignatureAuditList = (
  params: PageParam<{
    operationType?: string;
    signatureId?: number;
    userId?: number;
  }>,
): Promise<PageResult<SignatureAuditResponse>> => {
  return requestClient.post(`${SIGNATURE_BASE_URL}/auditLog/page`, params);
};
