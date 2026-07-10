import type { BasicAccountInfo } from '@udp-core/typings';

/** 用户信息 */
interface AccountInfo extends BasicAccountInfo {
  /**
   * 部门id
   */
  departmentId: string;

  /**
   * 部门名称
   */
  departmentName: string;

  /**
   * 岗位id
   */
  postId: string;
  /**
   * 排序
   */
  sort: number;
  /**
   * 租户id
   */
  tenantId: string;
  /**
   * 用户id
   */
  userId: string;

  /**
   * 租户名称
   */
  tenantName: string;

  /**
   * ip
   */
  ip: string;

  /**
   * 备注
   */
  description?: string;
}

export type { AccountInfo };
