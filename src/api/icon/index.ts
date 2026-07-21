import type { HxIconifyJson } from './types';

import { requestClient } from '#/api/request';

/** 获取平台自定义图标；默认关闭，不影响本地业务开发。 */
export async function getAllIconJson(): Promise<HxIconifyJson[]> {
  if (import.meta.env.VITE_ENABLE_REMOTE_ICONS !== 'true') {
    return [];
  }

  return requestClient.post<HxIconifyJson[]>('/api/iconify/getAllJson');
}
