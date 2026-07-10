import type {
  AvailableTools,
  DocumentSignRequest,
  DocumentSignResponse,
  SealListItem,
  SignatureListItem,
} from './demo-types';

import { requestClient } from '#/api/request';

/**
 * 获取可用印章列表
 */
export function getAvailableSeals() {
  return requestClient.get<SealListItem[]>('/api/sealDocument/available-seals');
}

/**
 * 获取可用签名列表
 */
export function getAvailableSignatures() {
  // 复用现有的getUserSignatures接口
  return requestClient.post<SignatureListItem[]>('/api/signature/list', {
    status: 1, // 只获取有效签名
  });
}

/**
 * 获取所有可用工具（印章和签名）
 */
export async function getAvailableTools(): Promise<AvailableTools> {
  try {
    const [sealsRes, signaturesRes] = await Promise.all([
      getAvailableSeals(),
      getAvailableSignatures(),
    ]);

    return {
      seals: sealsRes || [],
      signatures: signaturesRes || [],
    };
  } catch (error) {
    console.error('获取可用工具失败:', error);
    return {
      seals: [],
      signatures: [],
    };
  }
}

/**
 * 获取签章历史记录
 */
export function getSignHistory(documentId: string) {
  return requestClient.post<DocumentSignResponse>('/api/sealDocument/history', {
    documentId,
  });
}
