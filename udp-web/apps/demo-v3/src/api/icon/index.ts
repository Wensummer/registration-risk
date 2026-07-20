import type { HxIconifyJson } from './types';

import { requestClientUdpAdmin } from '#/api/request';

/**
 * 获取所有图标JSON
 * @returns HxIconifyJson
 */
export function getAllIconJson(): Promise<HxIconifyJson[]> {
  return requestClientUdpAdmin.post<HxIconifyJson[]>('/api/iconify/getAllJson');
}
