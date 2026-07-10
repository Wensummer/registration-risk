import { requestClient as request } from '../request';
import type {
  SensitiveWordQueryParams,
  SensitiveWordTypeQueryParams,
  SensitiveWordFormData,
  SensitiveWordTypeFormData,
  BatchDeleteParams,
  BatchReplaceParams,
  ExportSensitiveWordParams,
} from './types';

// 获取敏感词类型列表
export const getSensitiveWordTypeList = (
  params: SensitiveWordTypeQueryParams,
) => {
  return request.post('/api/sensitiveword/type/list', params);
};

// 获取敏感词列表
export const getSensitiveWordList = (params: SensitiveWordQueryParams) => {
  return request.post('/api/sensitiveword/list/page', params);
};

// 添加敏感词
export const addSensitiveWord = (data: SensitiveWordFormData) => {
  return request.post('/api/sensitiveword/add', data);
};

// 更新敏感词
export const updateSensitiveWord = (data: SensitiveWordFormData) => {
  return request.post('/api/sensitiveword/update', data);
};

// 删除敏感词
export const deleteSensitiveWord = (params: { id: string | number }) => {
  return request.post('/api/sensitiveword/remove', { ids: [params.id] });
};

// 批量删除敏感词
export const batchDeleteSensitiveWord = (params: BatchDeleteParams) => {
  return request.post('/api/sensitiveword/remove', params);
};

// 添加敏感词类型
export const addSensitiveWordType = (data: SensitiveWordTypeFormData) => {
  return request.post('/api/sensitiveword/type/add', data);
};

// 更新敏感词类型
export const updateSensitiveWordType = (data: SensitiveWordTypeFormData) => {
  return request.post('/api/sensitiveword/type/update', data);
};

// 删除敏感词类型
export const deleteSensitiveWordType = (params: { id: string | number }) => {
  return request.post('/api/sensitiveword/type/remove', { ids: [params.id] });
};

// 批量替换敏感词
export const batchReplaceSensitiveWord = (params: BatchReplaceParams) => {
  return request.post('/api/sensitiveword/replace/update/batch', params);
};

// 导入敏感词
export const importSensitiveWord = (formData: FormData) => {
  return request.post('/api/sensitiveword/excel/import', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

// 导出敏感词
export const exportSensitiveWord = (data: ExportSensitiveWordParams) => {
  return request.download('/api/sensitiveword/excel/export', data, {
    responseReturn: 'body',
  });
};

// 下载导入模板
export const downloadTemplate = () => {
  return request.get('/api/common/download/file', {
    params: {
      fileName: '敏感词批量导入模板.xlsx',
      source: 'local',
    },
    responseType: 'blob',
  });
};
