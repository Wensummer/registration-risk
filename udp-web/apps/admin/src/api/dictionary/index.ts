import type { HttpListResponse, HttpPageRequestParams } from '@udp/request';

import { requestClient } from '#/api/request';

/**
 * 字典基础信息
 */
export interface DictionaryBase {
  /** ID */
  id: string;
  /** 字典名称 */
  dicName: string;
  /** 字典编码 */
  dicCode: string;
  /** 排序 */
  dicSort: number;
  /** 字典属性 */
  dicAttr: string;
  /** 字典描述 */
  dicDescription: string;
  /** 创建用户 */
  createUser: string;
  /** 创建时间 */
  createTime: string;
  /** 更新用户 */
  updateUser: string;
  /** 更新时间 */
  updateTime: string;
  /** 租户ID */
  tenantId?: string;
  /** 删除标志 */
  delFlag: number;
}

/**
 * 字典查询参数
 */
export interface DictionaryQueryParams {
  /** 字典名称 */
  dicName?: string;
  /** 字典编码 */
  dicCode?: string;
  /** 字典属性 */
  dicAttr?: string;
}

/**
 * 字典选项（用于下拉框）
 */
export interface DictionaryOption {
  /** 显示名称 */
  label: string;
  /** 值 */
  value: string;
  /** 描述 */
  description?: string;
}

/**
 * 获取字典基础数据列表（分页）
 * @param params 查询参数
 * @returns 字典列表
 */
export function getDictionaryBasePage(
  params: HttpPageRequestParams<DictionaryQueryParams>,
): Promise<HttpListResponse<DictionaryBase>> {
  return requestClient.post<HttpListResponse<DictionaryBase>>(
    '/api/dic/base/page',
    params,
  );
}

/**
 * 获取所有字典基础数据（不分页）
 * @param params 查询参数
 * @returns 字典列表
 */
export function getAllDictionaryBase(
  params?: DictionaryQueryParams,
): Promise<DictionaryBase[]> {
  return requestClient
    .post<any>('/api/dic/base/page', {
      model: params || {},
      current: 1,
      size: 1000, // 获取大量数据，实际应该根据需要调整
    })
    .then((response) => {
      console.log('原始响应:', response);
      // 检查返回结果是否成功
      if (!response.records) {
        throw new Error(response.msg || '获取字典列表失败');
      }

      return response.records || [];
    });
}

/**
 * 获取字典选项（用于下拉框显示）
 * @param params 查询参数
 * @returns 字典选项列表
 */
export function getDictionaryOptions(
  params?: DictionaryQueryParams,
): Promise<DictionaryOption[]> {
  return getAllDictionaryBase(params).then((dictionaries) => {
    console.log('字典原始数据:', dictionaries);
    const options = dictionaries.map((dict) => ({
      label: dict.dicName,
      value: dict.dicCode,
      description: dict.dicDescription,
    }));
    console.log('字典选项数据:', options);
    return options;
  });
}

/**
 * 根据字典编码获取字典信息
 * @param dicCode 字典编码
 * @returns 字典信息
 */
export function getDictionaryByCode(
  dicCode: string,
): Promise<DictionaryBase | null> {
  return getAllDictionaryBase({ dicCode }).then((dictionaries) =>
    dictionaries.length > 0 ? dictionaries[0] : null,
  );
}
