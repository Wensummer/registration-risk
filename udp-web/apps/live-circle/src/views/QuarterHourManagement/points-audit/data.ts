/**
 * 积分审核 - 页面 UI 选项与映射
 * 字段口径对齐 api/points-receipt（接口文档第十五章）
 */
import type {
  ReceiptAbnormalFlag,
  ReceiptAuditStatus,
} from '#/api/points-receipt/types';

/** 审核状态 下拉选项（0=待审核 / 1=通过 / 2=拒绝） */
export const AUDIT_STATUS_OPTIONS = [
  { label: '待审核', value: 0 as ReceiptAuditStatus },
  { label: '审核通过', value: 1 as ReceiptAuditStatus },
  { label: '审核不通过', value: 2 as ReceiptAuditStatus },
];

/** 是否异常 下拉选项（0=正常 / 1=异常） */
export const ABNORMAL_OPTIONS = [
  { label: '否', value: 0 as ReceiptAbnormalFlag },
  { label: '是', value: 1 as ReceiptAbnormalFlag },
];

/** 审核状态 文案与标签配色 */
export const AUDIT_STATUS_MAP: Record<
  ReceiptAuditStatus,
  { text: string; type: 'danger' | 'info' | 'success' }
> = {
  0: { text: '待审核', type: 'info' },
  1: { text: '审核通过', type: 'success' },
  2: { text: '审核不通过', type: 'danger' },
};

/** 金额格式化（保留两位小数） */
export const formatAmount = (val: null | number | undefined): string => {
  if (val == null) return '-';
  return `¥${Number(val).toFixed(2)}`;
};
