import type { BasicUserInfo } from '@udp-core/typings';

/** 用户信息 */
interface UserInfo extends BasicUserInfo {
  /**
   * 租户id
   */
  tenantId?: string;
  /**
   * 紧急联系人
   */
  emergencyPerson?: string;
  /**
   * 紧急联系人电话
   */
  emergencyCall?: string;
  /**
   * 备注
   */
  remark?: string;
  /**
   * 排序
   */
  sort?: number;
}

export type { UserInfo };
