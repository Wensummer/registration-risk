/**
 * 积分小票审核 - 接口类型定义
 * 对接文档：第十五章「自助积分 V2.0」/api/admin/points/receipt/**
 */

/** 审核状态：0=待审核 / 1=通过 / 2=拒绝 */
export type ReceiptAuditStatus = 0 | 1 | 2;

/** 是否异常：0=正常 / 1=异常 */
export type ReceiptAbnormalFlag = 0 | 1;

/** 小票审核记录（P 端列表项） */
export interface ReceiptPageItem {
  /** 小票记录 ID */
  receiptId: number | string;
  /** 提交账号 ID */
  accountId: number;
  /** 小票图片 URL */
  receiptImageUrl: string;
  /** OCR 解析店铺名 */
  parsedShopName: null | string;
  /** OCR 解析消费/活动时间 */
  parsedActivityTime: null | string;
  /** 消费金额 */
  consumeAmount: null | number;
  /** 是否异常 */
  isAbnormal: boolean;
  /** 异常原因 */
  abnormalReason: null | string;
  /** OCR 是否成功 */
  ocrSuccess: boolean;
  /** 审核状态 */
  auditStatus: ReceiptAuditStatus;
  /** 审核状态文案 */
  auditStatusText: string;
  /** 提交（积分申请）时间 */
  submitTime: string;
  /** 审核时间 */
  auditTime: null | string;
  /** 发放积分（换算积分） */
  grantedPoints: number;
  /** 审核意见 */
  auditRemark: null | string;
  /** 是否疑似重复 */
  isDuplicate: boolean;
}

/** 审核列表查询参数 */
export interface ReceiptPageParams {
  /** null=全部 / 0=正常 / 1=异常 */
  isAbnormal?: null | ReceiptAbnormalFlag;
  /** null=全部 / 0=待审核 / 1=通过 / 2=拒绝 */
  auditStatus?: null | ReceiptAuditStatus;
  current?: number;
  size?: number;
}

/** 审核操作（通过/拒绝）参数 */
export interface ReceiptAuditParams {
  /** 小票记录 ID */
  receiptId: number | string;
  /** 审核意见（≤200 字符，拒绝建议必填） */
  auditRemark?: string;
}
