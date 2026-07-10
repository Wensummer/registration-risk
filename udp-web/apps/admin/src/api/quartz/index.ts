import { requestClient } from '#/api/request';

// 基础字典
export interface jobListParams {
  model: {
    jobName?: string;
  };
  current: number;
  size: number;
}

export interface jobFormData {
  id?: string;
  jobName: string;
  jobGroup: string;
  invokeTarget: string;
  cronExpression: string;
  misfirePolicy: string;
  jobConcurrent: string;
  jobStatus: string;
  dicCode: string;
  dicSort: number;
  dicDescription: string;
}

export const page = (params: jobListParams) => {
  return requestClient.post('/api/quartz/job/page', params);
};

export const create = (params: jobFormData) => {
  return requestClient.post('/api/quartz/job/create', params);
};

export const update = (params: jobFormData) => {
  return requestClient.post('/api/quartz/job/update', params);
};

export const deleteSingle = (params: jobFormData) => {
  return requestClient.post(`/api/quartz/job/delete`, params);
};

export const deleteBatch = (params: jobFormData) => {
  return requestClient.post(`/api/quartz/job/deleteBatch`, params);
};

export const stop = (params: jobFormData) => {
  return requestClient.post(`/api/quartz/job/stop`, params);
};

export const start = (params: jobFormData) => {
  return requestClient.post(`/api/quartz/job/start`, params);
};

export const logPage = (params: {
  executionTimeList: any;
  jobId: any;
  jobStatus: any;
}) => {
  return requestClient.post('/api/quartz/job/log/page', params);
};

export const logDelete = (params: { jobLogId: any }) => {
  return requestClient.post('/api/quartz/job/log/delete', params);
};

export type JobFilterParams = {
  jobName?: string;
};
/**
 * 导出定时任务Excel
 * @param data 导出参数
 * @param onProgress 下载进度回调函数（可选）
 * @returns Blob数据流
 */
export function exportJobExcel(
  data: {
    columns: string[];
    fileName: string;
    filter: Partial<JobFilterParams>;
  },
  onProgress?: (progress: number) => void
) {
  return requestClient.download('/api/quartz/job/excel/export', data, {
    responseReturn: 'body',
    ...(onProgress && {
      onDownloadProgress: ({ progress }) => {
        if (progress !== undefined) {
          onProgress(progress);
        }
      }
    })
  });
}
