import type { HttpListResponse, HttpPageRequestParams } from '@udp/request';

import { requestClient, requestUserCenter } from '#/api/request';

enum Api {
  BASE = '/api/consult',
  NEWS = '/api/tbNewss',
}

/**
 * 时政要闻/通知公告 查询条件
 */
export interface ConsultQueryParams {
  title?: string;
  startTime?: string;
  endTime?: string;
}

/**
 * 时政要闻分页查询参数
 */
export interface TbNewsPageParams {
  page: number;
  size: number;
  title?: string | null;
  startTime?: string | null;
  endTime?: string | null;
}

/**
 * 时政要闻/通知公告 实体
 */
export interface ConsultItem {
  id?: string;
  title?: string;
  source?: string;
  peopleName?: string;
  time?: string;
  topFlag?: number;
  hidingFlag?: number;
  noticeType?: number;
  status?: number;
  content?: string;
  thumbnailUrl?: string;
  bannerShowFlag?: number;
}

/**
 * 分页查询时政要闻
 * @param params 分页参数和查询条件
 */
export const queryPageTbNewsByCondition = (
  params: TbNewsPageParams,
): Promise<any> => {
  return requestClient.post(
    `${Api.NEWS}/queryPageTbNewsByCondition`,
    params,
  );
};

/**
 * 分页查询通知公告
 * @param params 查询参数
 */
export const queryPageNoticeByCondition = (
  params: { page: number; size: number; noticeTitle?: string; noticeType?: string },
): Promise<any> => {
  return requestUserCenter.get<any>('/api/cscpNotice/getList', { params });
};

/**
 * 根据ID获取时政要闻详情
 * @param id 记录ID
 */
export const queryTbNewsByTableId = (
  id: string,
): Promise<ConsultItem> => {
  return requestClient.get<ConsultItem>(`${Api.NEWS}/queryTbNewsByTableId/${id}`);
};

/**
 * 根据ID获取通知公告详情
 * @param id 记录ID
 */
export const queryConsultByTableId = (
  id: string,
): Promise<any> => {
  return requestUserCenter.get<any>(`/api/cscpNotices/${id}`);
};

/**
 * 新增或更新时政要闻
 * @param params 实体数据
 */
export const saveOrUpdateTbNews = (
  params: ConsultItem,
): Promise<string> => {
  return requestClient.post<string>(`${Api.NEWS}/saveOrUpdateTbNews`, params);
};

/**
 * 新增通知公告
 * @param params 实体数据
 */
export const addNotice = (
  params: any,
): Promise<any> => {
  return requestUserCenter.post<any>('/api/cscpNotices', params);
};

/**
 * 更新通知公告
 * @param params 实体数据
 */
export const updateNotice = (
  params: any,
): Promise<any> => {
  return requestUserCenter.put<any>('/api/cscpNotices', params);
};

/**
 * 删除时政要闻记录
 * @param id 记录ID
 */
export const removeTbNewsByTableId = (id: string): Promise<string> => {
  return requestClient.delete<string>(`${Api.NEWS}/removeTbNewsByTableId/${id}`);
};

/**
 * 删除通知公告记录
 * @param id 记录ID
 */
export const removeConsultByTableId = (id: string): Promise<any> => {
  return requestUserCenter.delete<any>(`/api/cscpNotices/${id}`);
};

/**
 * 批量删除记录
 * @param ids 记录ID数组
 */
export const removeConsultBatch = (ids: string[]): Promise<any> => {
  return requestUserCenter.delete<any>(`/api/cscpNotices/batchDel?ids=${ids.join(',')}`);
};

/**
 * 修改时政要闻置顶状态
 * @param id 记录ID
 */
export const changeTbNewsTopStatus = (id: string): Promise<string> => {
  return requestClient.get<string>(`${Api.NEWS}/changeTopStatus/${id}`);
};

/**
 * 修改时政要闻推送状态
 * @param id 记录ID
 */
export const changeTbNewsPushStatus = (id: string): Promise<string> => {
  return requestClient.get<string>(`${Api.NEWS}/changePushStatus/${id}`);
};
