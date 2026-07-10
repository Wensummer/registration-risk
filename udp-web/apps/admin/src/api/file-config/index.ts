import type {
  FileConfig,
  FileConfigFormData,
  FileConfigPageParams,
  PageResponse,
} from './types';

export type {
  FileConfig,
  FileConfigFormData,
  FileConfigPageParams,
  PageResponse,
};

import { requestClient } from '#/api/request';

/**
 * 分页查询文件配置列表
 */
export const getFileConfigPage = (params: FileConfigPageParams) => {
  return requestClient.post<PageResponse<FileConfig>>('/api/fileConfig/page', params);
};

/**
 * 根据ID查询文件配置详情
 */
export const getFileConfigById = (id: string) => {
  return requestClient.post<FileConfig>('/api/fileConfig/get', { id });
};

/**
 * 创建文件配置
 */
export const createFileConfig = (params: FileConfigFormData) => {
  return requestClient.post<FileConfig>('/api/fileConfig/create', params);
};

/**
 * 更新文件配置
 */
export const updateFileConfig = (params: FileConfigFormData) => {
  return requestClient.post<FileConfig>('/api/fileConfig/update', params);
};

/**
 * 删除文件配置
 */
export const deleteFileConfig = (id: string) => {
  return requestClient.post('/api/fileConfig/delete', { id });
};

/**
 * 测试连接
 */
export const testConnection = (config: Record<string, any>) => {
  return requestClient.post<{ code: number; msg: string; data: string }>('/api/fileConfig/testConnection', config);
};

/**
 * 设为主配置
 */
export const enableFileConfig = (id: string) => {
  return requestClient.post('/api/fileConfig/enable', { id });
};

/**
 * 更新激活状态
 */
export const updateFileConfigStatus = (id: string, status: number) => {
  return requestClient.post('/api/fileConfig/updateStatus', { id, status });
};
