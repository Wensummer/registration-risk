import { requestClient } from '#/api/request';

export interface noticeListParams {
  model: {
    content?: string;
    noticeType?: string;
    noticeStatus?: string;
  };
  current: number;
  size: number;
}

export interface noticeFormData {
  id?: string;
  title: string;
  noticeType: number;
  publishUserId: string;
  weight: number;
  content: string;
  noticeStatus: number;
  sendingMethod: number;
  notificationScope: number;
  mustRead: number;
}

export const page = (params: noticeListParams) => {
  return requestClient.post('/api/notice/page', params);
};

export const create = (params: noticeFormData) => {
  return requestClient.post('/api/notice/create', params);
};

export const update = (params: noticeFormData) => {
  return requestClient.post('/api/notice/update', params);
};

export const deleteSingle = (params: noticeFormData) => {
  return requestClient.post(`/api/notice/delete`, params);
};