import type { PreferenceConfig } from './types';

import { requestClient } from '../request';

/**
 * 保存配置
 * @param data 配置
 * @returns
 */
export const savePreferenceConfig = (data: PreferenceConfig) => {
  return requestClient.post(`/api/preference/saveOrUpdate`, data);
};

/**
 * 获取配置
 * @returns 配置
 */
export const getPreferenceConfig = (): Promise<PreferenceConfig> => {
  return requestClient.post(`/api/preference/query`);
};
