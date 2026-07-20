import type { HttpListResponse } from '@udp/request';

import type {
  ReceiptAuditParams,
  ReceiptPageItem,
  ReceiptPageParams,
} from './types';

import { requestClientYgYkzshq } from '../request';

/**
 * P 端 - 积分审核列表（按 是否异常 + 审核状态 组合过滤）
 * POST /api/admin/points/receipt/page
 */
export function getReceiptPage(
  params: ReceiptPageParams,
): Promise<HttpListResponse<ReceiptPageItem>> {
  return requestClientYgYkzshq.post<HttpListResponse<ReceiptPageItem>>(
    '/api/admin/points/receipt/page',
    params,
  );
}

/**
 * P 端 - 审核通过（CAS 0→1，系统自动算积分）
 * POST /api/admin/points/receipt/approve
 */
export function approveReceipt(data: ReceiptAuditParams): Promise<boolean> {
  return requestClientYgYkzshq.post<boolean>(
    '/api/admin/points/receipt/approve',
    data,
  );
}

/**
 * P 端 - 审核拒绝（CAS 0→2）
 * POST /api/admin/points/receipt/reject
 */
export function rejectReceipt(data: ReceiptAuditParams): Promise<boolean> {
  return requestClientYgYkzshq.post<boolean>(
    '/api/admin/points/receipt/reject',
    data,
  );
}

/** 积分审核统计结果 */
export interface ReceiptStatistics {
  /** 积分总额（审核通过记录的 grantedPoints 求和） */
  totalPoints: number;
  /** 共审核（个） */
  totalCount: number;
  /** 审核通过（个） */
  passCount: number;
  /** 审核不通过（个） */
  failCount: number;
  /** 待审核（个） */
  pendingCount: number;
}

/** 单次统计拉取通过记录的最大条数（best-effort 求积分总额） */
const STATS_PASS_BATCH = 1000;

/**
 * 积分审核统计（文档未提供专门统计接口，并行取各状态 total 汇总）
 * 共审核/待审核/通过/拒绝 取各状态 total；积分总额取通过记录 grantedPoints 求和。
 */
export async function getReceiptStatistics(): Promise<ReceiptStatistics> {
  const [all, pending, passPage, fail] = await Promise.all([
    getReceiptPage({ auditStatus: null, current: 1, size: 1 }),
    getReceiptPage({ auditStatus: 0, current: 1, size: 1 }),
    getReceiptPage({
      auditStatus: 1,
      current: 1,
      size: STATS_PASS_BATCH,
    }),
    getReceiptPage({ auditStatus: 2, current: 1, size: 1 }),
  ]);

  const totalPoints = passPage.records.reduce(
    (sum, item) => sum + (item.grantedPoints ?? 0),
    0,
  );

  return {
    totalPoints,
    totalCount: all.total,
    pendingCount: pending.total,
    passCount: passPage.total,
    failCount: fail.total,
  };
}
