/**
 * OAuth接口相关类型定义
 */

import type { Account } from '../account/types';

// OAuth应用请求参数
export interface OAuthCreateParams {
  /**
   * 应用ID
   */
  appId: string;
  /**
   * 应用名称
   */
  appName: string;
  /**
   * 应用密钥
   */
  appSecret: string;
  /**
   * 描述
   */
  description?: string;
  /**
   * 验证签名
   * 0-关闭，1-开启
   */
  verifySignature: number;
  /**
   * 黑名单
   */
  blackList?: string;
  /**
   * 白名单
   */
  whiteList?: string;
  /**
   * 有效期
   */
  usefulLife?: null | string;
  /**
   * 排序码
   */
  sort: number;
  /**
   * 状态
   * 0-停用，1-启用
   */
  status: number;
}

export interface OAuth extends OAuthCreateParams {
  /**
   * 主键
   */
  id: string;
  /**
   * 创建时间
   */
  createTime?: string;
  /**
   * 创建人
   */
  createUser?: string;
  /**
   * 数据接口ID集合
   */
  dataInterfaceIds?: string[];
  /**
   * 更新时间
   */
  updateTime?: string;
  /**
   * 更新人
   */
  updateUser?: string;
  /**
   * 租户ID
   */
  tenantId?: string;
  /**
   * 用户集合
   */
  userList?: any[];
  /**
   * 数据接口列表
   */
  list?: any[];
}

// 分页查询参数
export interface OAuthQueryParams {
  appId?: string;
  appName?: string;
  status?: number;
  keyword?: string;
}

export interface OAuthBindInterfaceParams {
  id: string;
  dataInterfaceIds: string[];
}

/**
 * 授权绑定的账号
 */
export interface OAuthBindAccountParams {
  /**
   * 应用ID
   */
  dataInterfaceOauthId: string;
  /**
   * 账号ID列表
   */
  accountIds: string[];
}

export interface OAuthBindAccountItem extends Account {
  userKey: string;
  accountId: string;
}

export interface OAuthLogQueryParams {
  dataInterfaceId: string[];
  start?: string;
  end?: string;
}
