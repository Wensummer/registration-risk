import type { FileInfo, FileInfoPageParams, FileUploadResponse, PageResponse } from './types';

import { requestClient } from '#/api/request';

/**
 * 分页查询文件列表
 */
export const getFileInfoPage = (params: FileInfoPageParams) => {
  return requestClient.post<PageResponse<FileInfo>>('/api/fileInfo/page', params);
};

/**
 * 根据ID查询文件详情
 */
export const getFileInfoById = (id: string) => {
  return requestClient.post<FileInfo>('/api/fileInfo/get', { id });
};

/**
 * 删除单个文件
 */
export const deleteFileInfo = (id: string) => {
  return requestClient.post('/api/fileInfo/delete', { id });
};

/**
 * 上传文件
 */
export const uploadFile = (file: File, source?: string) => {
  const formData = new FormData();
  formData.append('file', file);
  if (source) {
    formData.append('source', source);
  }

  return requestClient.post<FileUploadResponse>('/api/common/upload/file', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

/**
 * 获取文件访问链接（复制链接）
 * 后端接口：POST /api/fileInfo/getLink
 * 响应 data 直接是 URL 字符串
 */
export const getFileLink = (id: string) => {
  return requestClient.post<string>('/api/fileInfo/getLink', { id });
};
