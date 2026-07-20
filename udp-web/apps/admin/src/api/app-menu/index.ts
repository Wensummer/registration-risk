import type {
  App,
  AppCreateParams,
  AppFilterParams,
  AppUpdateParams,
  ApplicationExtendItem,
  ApplicationExtendValueItem,
  ApplicationExtendFormData,
} from './types';

import { requestClient } from '../request';

/**
 * 创建应用
 * @param data 应用创建参数
 */
export const createApp = (data: AppCreateParams) => {
  return requestClient.post('/api/application/create', data);
};

/**
 * 更新应用
 * @param data 应用更新参数
 */
export const updateApp = (data: AppUpdateParams) => {
  return requestClient.post('/api/application/update', data);
};

/**
 * 删除应用
 * @param id 应用ID
 */
export const deleteApp = (id?: string) => {
  return requestClient.post('/api/application/delete', { id });
};

/**
 * 切换应用状态（启用/停用）
 * @param id 应用ID
 * @param status 状态值 1-启用，0-停用
 */
export const toggleAppStatus = (status: number, id?: string) => {
  return requestClient.post('/api/application/status/update', { id, status });
};

/**
 * 分页查询应用列表
 * @param params 查询参数
 */
export const getAppList = (params: AppFilterParams) => {
  return requestClient.post<
    Array<{
      appCode: string;
      appName: string;
      createTime: string;
      createUser: number;
      delFlag: number;
      description?: string;
      icon: string;
      id: number;
      sort: number;
      status: number;
      tenantId: number;
      updateTime?: string;
      updateUser?: number;
      url?: string;
    }>
  >('/api/application/list/page', params);
};

/**
 * 查询所有应用列表
 * @param params 查询参数
 */
export const getAllAppList = (params: AppFilterParams) => {
  return requestClient.post<App[]>('/api/application/list', params);
};

/**
 * 保存应用（创建或更新）
 * @param data 应用数据
 */
export const saveApp = (data: Partial<App>) => {
  if (data.id) {
    // 如果有ID，则是更新操作
    return updateApp(data as AppUpdateParams);
  } else {
    // 否则是创建操作
    return createApp(data as AppCreateParams);
  }
};

/**
 * 校验应用名称（新增）
 * @param appName 应用名称
 */
export const checkAppNameForCreate = (appName: string) => {
  return requestClient.post('/api/application/checkAppNameForCreate', {
    appName,
  });
};

/**
 * 校验应用名称（更新）
 * @param id 应用ID
 * @param appName 应用名称
 */
export const checkAppNameForUpdate = (id: string, appName: string) => {
  return requestClient.post('/api/application/checkAppNameForUpdate', {
    id,
    appName,
  });
};

/**
 * 校验应用编码（新增）
 * @param appCode 应用编码
 */
export const checkAppCodeForCreate = (appCode: string) => {
  return requestClient.post('/api/application/checkAppCodeForCreate', {
    appCode,
  });
};

/**
 * 校验应用编码（更新）
 * @param id 应用ID
 * @param appCode 应用编码
 */
export const checkAppCodeForUpdate = (id: string, appCode: string) => {
  return requestClient.post('/api/application/checkAppCodeForUpdate', {
    id,
    appCode,
  });
};

/**
 * 导出应用列表
 * @param data 导出参数
 * @param onProgress 下载进度回调函数（可选）
 * @returns Blob数据流
 */
export const exportAppList = (
  data: {
    columns: string[];
    extendFieldIds: string[]; // 扩展属性字段ID列表
    fileName: string;
    filter: Record<string, any>;
  },
  onProgress?: (progress: number) => void
): Promise<Blob> => {
  return requestClient.download('/api/application/excel/export', data, {
    responseReturn: 'body',
    ...(onProgress && {
      onDownloadProgress: ({ progress }) => {
        if (progress !== undefined) {
          onProgress(progress);
        }
      }
    })
  });
};

/**
 * 生成应用认证密钥
 * @returns 生成的认证密钥
 */
export const generateAuthSecret = () => {
  return requestClient.post<{ data: string }>(
    '/api/application/authSecret/generate',
  );
};

// ==================== 应用扩展属性管理接口 ====================

/**
 * 获取应用扩展属性列表
 */
export const getApplicationExtendList = (): Promise<ApplicationExtendItem[]> => {
  return requestClient.post<ApplicationExtendItem[]>(
    '/api/application/extend/list',
    {},
  );
};

/**
 * 创建应用扩展属性
 */
export const createApplicationExtend = (data: ApplicationExtendFormData): Promise<null> => {
  return requestClient.post<null>('/api/application/extend/create', data);
};

/**
 * 更新应用扩展属性
 */
export const updateApplicationExtend = (data: ApplicationExtendFormData): Promise<null> => {
  return requestClient.post<null>('/api/application/extend/update', data);
};

/**
 * 删除应用扩展属性
 */
export const deleteApplicationExtend = (params: { id: string }): Promise<null> => {
  return requestClient.post<null>('/api/application/extend/delete', params);
};

// ==================== 应用扩展属性值管理接口 ====================

/**
 * 获取应用扩展属性值列表
 */
export const getApplicationExtendValueList = (params: {
  dataId: string;
}): Promise<ApplicationExtendValueItem[]> => {
  return requestClient.post<ApplicationExtendValueItem[]>(
    '/api/application/extend/value/list',
    params,
  );
};

/**
 * 创建应用扩展属性值
 */
export const createApplicationExtendValue = (data: {
  dataId: string;
  fieldsId: string;
  fieldValue: string;
}): Promise<null> => {
  return requestClient.post<null>('/api/application/extend/value/create', data);
};

/**
 * 更新应用扩展属性值
 */
export const updateApplicationExtendValue = (data: {
  id?: string;
  dataId: string;
  fieldsId: string;
  fieldValue: string;
}): Promise<null> => {
  return requestClient.post<null>('/api/application/extend/value/update', data);
};

/**
 * 删除应用扩展属性值
 */
export const deleteApplicationExtendValue = (params: { id: number }): Promise<null> => {
  return requestClient.post<null>('/api/application/extend/value/delete', params);
};
