import { requestClient as request } from '../request';

export const getExampleList = (params: any) => {
  return request.post('/mock/example/list', { params });
};
export const addExample = (params: any) => {
  return request.post('/mock/example/add', { params });
};
export const getExampleById = (id: string) => {
  return request.post(`/mock/example/get/${id}`);
};
export const deleteExample = (id: string) => {
  return request.delete(`/mock/example/delete/${id}`);
};
export const batchDeleteExample = (ids: string[]) => {
  return request.post('/mock/example/batch-delete', { ids });
};
