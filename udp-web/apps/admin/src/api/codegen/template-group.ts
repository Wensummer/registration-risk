import type {
  PageResponse,
  TemplateGroup,
  TemplateGroupQueryRequest,
  TemplateGroupSaveRequest,
} from './types';

import type { PageParam } from '#/types';

import { requestClient as request } from '#/api/request';

/**
 * 模板分组 API
 */
export const templateGroupApi = {
  /**
   * 分页查询分组
   */
  getPage: (params: PageParam & TemplateGroupQueryRequest) =>
    request.post<PageResponse<TemplateGroup>>(
      '/api/codegen/templateGroups/page',
      params,
    ),

  /**
   * 获取所有启用分组
   */
  getActiveGroups: () =>
    request.post<TemplateGroup[]>('/api/codegen/templateGroups/list', {}),

  /**
   * 根据表类型获取推荐分组
   */
  getByTableType: (tableType: string) =>
    request.post<TemplateGroup[]>(
      '/api/codegen/templateGroups/querryTemplateGroups',
      {
        tableType,
      },
    ),

  /**
   * 根据ID获取分组
   */
  getById: (id: number) =>
    request.post<TemplateGroup>('/api/codegen/templateGroups/get-by-id', {
      id,
    }),

  /**
   * 新增分组
   */
  create: (data: TemplateGroupSaveRequest) =>
    request.post<TemplateGroup>('/api/codegen/templateGroups/create', data),

  /**
   * 更新分组
   */
  update: (id: number, data: TemplateGroupSaveRequest) =>
    request.post<TemplateGroup>('/api/codegen/templateGroups/update', {
      id,
      ...data,
    }),

  /**
   * 删除分组
   */
  delete: (id: number) =>
    request.post('/api/codegen/templateGroups/delete', { id }),

  /**
   * 获取默认分组
   */
  getDefault: () =>
    request.post<TemplateGroup>('/api/codegen/templateGroups/get-default', {}),

  /**
   * 设置默认分组
   */
  setDefault: (id: number) =>
    request.post('/api/codegen/templateGroups/set-default', { id }),
};
