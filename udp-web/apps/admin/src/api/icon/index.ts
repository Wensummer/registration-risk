import type { HttpListResponse, HttpPageRequestParams } from '@udp/request';

import type { HxIcon, HxIconLib, HxIconifyJson } from './types';

import { requestClient } from '#/api/request';

/****** 图标库 ***************************/
/**
 *  分页查询图标库列表
 * @param data 请求参数
 * @returns 图标列表
 */
export function getIconLibList(
  data: HttpPageRequestParams<Partial<HxIconLib>>,
): Promise<HttpListResponse<HxIconLib>> {
  return requestClient.post<HttpListResponse<HxIconLib>>(
    '/api/iconify/lib/page',
    data,
  );
}

/**
 *  查询图标库列表
 * @param data 请求参数
 * @returns 图标列表
 */
export function getAllIconLibList(
  data: Partial<HxIconLib>,
): Promise<HxIconLib[]> {
  return requestClient.post<HxIconLib[]>(
    '/api/iconify/lib/list',
    data,
  );
}

/**
 * 新增图标库
 * @param data 请求参数
 * @returns
 */
export function createIconLib(
  data: HxIconLib,
): Promise<null> {
  return requestClient.post<null>(
    '/api/iconify/lib/create',
    data,
  );
}

/**
 * 修改图标库
 * @param data 请求参数
 * @returns
 */
export function updateIconLib(
  data: HxIconLib,
): Promise<null> {
  return requestClient.post<null>(
    '/api/iconify/lib/update',
    data,
  );
}

/**
 * 删除图标库
 * @param data 请求参数
 * @returns
 */
export function deleteIconLib(
  id: string,
): Promise<null> {
  return requestClient.post<null>(
    '/api/iconify/lib/delete',
    { id },
  );
}

/**
 * 校验图标库编码
 * @param data 请求参数
 * @returns
 */
export function checkIconLibCode(
  data: Partial<HxIconLib>,
): Promise<null> {
  return requestClient.post<null>(
    '/api/iconify/lib/checkCode',
    data,
  );
}

/**
 * 校验图标库名称
 * @param data 请求参数
 * @returns
 */
export function checkIconLibName(
  data: Partial<HxIconLib>,
): Promise<null> {
  return requestClient.post<null>(
    '/api/iconify/lib/checkName',
    data,
  );
}

/****** 图标 ***************************/
/**
 * 分页查询图标列表
 * @param data 请求参数
 * @returns 图标列表
 */
export function getIconList(
  data: HttpPageRequestParams<Partial<HxIcon>>,
): Promise<HttpListResponse<HxIcon>> {
  return requestClient.post<HttpListResponse<HxIcon>>(
    '/api/iconify/page',
    data,
  );
}
/**
 * 批量保存图标
 * @param data 请求参数
 * @returns
 */
export function saveIconList(
  data: HttpPageRequestParams<{ iconifyJson?: HxIconifyJson }>,
): Promise<HttpListResponse<HxIcon>> {
  return requestClient.post<HttpListResponse<HxIcon>>(
    '/api/iconify/saveBatch',
    data,
  );
}
/**
 * 获取所有图标JSON
 * @returns HxIconifyJson
 */
export function getAllIconJson(): Promise<HxIconifyJson[]> {
  return requestClient.post<HxIconifyJson[]>('/api/iconify/getAllJson');
}
/**
 * 按条件删除图标
 * @returns HxIconifyJson
 */
export function deleteByCondition(
  ids: string[],
) {
  return requestClient.post('/api/iconify/deleteByCondition', { ids });
}
/**
 * 校验图标名称是否重复
 * @returns data
 */
export function checkIconName(
  data: Partial<HxIcon>,
) {
  return requestClient.post('/api/iconify/checkName', data);
}
