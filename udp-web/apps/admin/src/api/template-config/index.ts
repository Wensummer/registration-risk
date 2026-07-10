import { requestClient as request } from '../request';

export interface tempLateListParams {
  model: {
    templateName?: string;
  };
  current: number;
  size: number;
}

export interface tempLateFormData {
  id?: string;
  templateName: string;
  templateIcon: string;
  templateStatus: number;
}

export interface fileInfoId {
  id?: string;
  businessId?: string;
}

// 定义模板响应接口
export interface TemplateConfigResponse {
  id?: string;
  templateName?: string;
  templateIcon?: string;
  templateStatus?: number;
  templateBuiltin?: number;
  createTime?: string;
  updateTime?: string;
  avatar?: string;
}

export const getTemplateList = (params: tempLateListParams) => {
  return request.post('/api/portal/template/page', params);
};

// 获取当前启用的模板
export const getCurrentTemplate = (params: { tenantId: any }) => {
  return request.post<TemplateConfigResponse>(
    '/api/portal/template/currentTemplate',
    params,
  );
};

export const addTemplate = (params: tempLateFormData) => {
  return request.post('/api/portal/template/create', params);
};

export const updateTemplate = (params: tempLateFormData) => {
  return request.post('/api/portal/template/update', params);
};
export const deleteBeforeImager = (params: fileInfoId) => {
  return request.post('/api/fileInfo/delete', params);
};
export const deletetempLateFormData = (id: string) => {
  return request.post(`/api/portal/template/delete`, { id });
};

export const enableTemplate = (params: { id: string }) => {
  return request.post(`/api/portal/template/enableTemplate`, params);
};

export const checkEnable = (params: { id: string }) => {
  return request.post(`/api/portal/template/checkEnable`, params);
};

export const checkTempLateName = (params: {
  id: string;
  templateName: string;
}) => {
  return request.post(`/api/portal/template/checkTempLateName`, params);
};
