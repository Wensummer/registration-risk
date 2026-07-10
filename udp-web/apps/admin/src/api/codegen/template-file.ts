import type {
  PageResponse,
  TemplateFile,
  TemplateFileQueryRequest,
  TemplateFileSaveRequest,
} from './types';

import type { PageParam } from '#/types';

import { requestClient as request } from '#/api/request';

/**
 * 模板文件 API
 */
export const templateFileApi = {
  /**
   * 分页查询文件
   */
  getPage: (params: PageParam & TemplateFileQueryRequest) =>
    request.post<PageResponse<TemplateFile>>(
      '/api/codegen/template-files/page',
      params,
    ),

  /**
   * 根据分组获取启用的文件
   */
  getEnabledByGroupId: (groupId: number) =>
    request.post<TemplateFile[]>('/api/codegen/template-files/list-by-group', {
      groupId,
    }),

  /**
   * 根据ID获取文件
   */
  getById: (id: number) =>
    request.post<TemplateFile>('/api/codegen/template-files/get-by-id', { id }),

  /**
   * 获取文件内容
   */
  getContent: (id: number) =>
    request.post<string>('/api/codegen/template-files/get-content', { id }),

  /**
   * 新增文件
   */
  create: (data: TemplateFileSaveRequest) =>
    request.post<TemplateFile>('/api/codegen/template-files/create', data),

  /**
   * 更新文件
   */
  update: (id: number, data: TemplateFileSaveRequest) =>
    request.post<TemplateFile>('/api/codegen/template-files/update', {
      id,
      ...data,
    }),

  /**
   * 删除文件
   */
  delete: (id: number) =>
    request.post('/api/codegen/template-files/delete', { id }),

  /**
   * 批量保存文件
   */
  batchCreate: (data: TemplateFileSaveRequest[]) =>
    request.post<void>('/api/codegen/template-files/batch-create', {
      files: data,
    }),
};
