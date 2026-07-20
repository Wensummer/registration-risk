import { requestClient } from '#/api/request';

// 栏目管理
export interface columMangerListParams {
  model: {
    columName?: string;
    isRecycle?: number;
  };
  current: number;
  size: number;
}

export interface listParams {
  parentId?: any;
  id?: any;
}

export interface listTreeParams {
  id?: any;
}

export interface columMangerFormData {
  id?: string;
  columnName: string;
  parentId?: string;
}

export const getColumMangerList = (params: columMangerListParams) => {
  return requestClient.post('/api/column/manger/page', params);
};

export const create = (params: columMangerFormData) => {
  return requestClient.post('/api/column/manger/create', params);
};

export const update = (params: columMangerFormData) => {
  return requestClient.post('/api/column/manger/update', params);
};

export const deleteColumnManger = (id: string) => {
  return requestClient.post(`/api/column/manger/delete`, { id });
};

export const listByCondition = (params: listParams) => {
  return requestClient.post(`/api/column/manger/list`, params);
};

export const listTree = (params: listTreeParams) => {
  return requestClient.post(`/api/column/manger/listTree`, params);
};

// 回收站相关 API
export const restoreColumnManger = (id: string) => {
  return requestClient.post(`/api/column/manger/restore`, { id });
};

export const permanentDeleteColumnManger = (id: string) => {
  return requestClient.post(`/api/column/manger/permanentDelete`, { id });
};

export const batchRestoreColumnManger = (ids: string[]) => {
  return requestClient.post(`/api/column/manger/batchRestore`, { ids });
};

export const batchPermanentDeleteColumnManger = (ids: string[]) => {
  return requestClient.post(`/api/column/manger/batchPermanentDelete`, { ids });
};
