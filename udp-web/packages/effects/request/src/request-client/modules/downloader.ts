import type { RequestClient } from '../request-client';
import type { RequestClientConfig } from '../types';

type DownloadRequestConfig = {
  /**
   * 定义期望获得的数据类型。
   * raw: 原始的AxiosResponse，包括headers、status等。
   * body: 只返回响应数据的BODY部分(Blob)
   */
  method?: 'get' | 'post';
  responseReturn?: 'body' | 'raw';
  /**
   * 下载进度回调函数
   * @param progressEvent 进度事件对象
   */
  onDownloadProgress?: (progressEvent: {
    loaded: number;
    total?: number;
    progress?: number;
  }) => void;
  /**
   * 上传进度回调函数（用于POST请求的请求体）
   * @param progressEvent 进度事件对象
   */
  onUploadProgress?: (progressEvent: {
    loaded: number;
    total?: number;
    progress?: number;
  }) => void;
} & Omit<RequestClientConfig, 'responseReturn'>;

class FileDownloader {
  private readonly client: RequestClient;

  constructor(client: RequestClient) {
    this.client = client;
  }
  /**
   * 下载文件
   * @param url 文件的完整链接
   * @param data POST请求的数据
   * @param config 配置信息，可选。
   * @returns 如果config.responseReturn为'body'，则返回Blob(默认)，否则返回RequestResponse<Blob>
   */
  public async download<T = Blob>(
    url: string,
    data?: any,
    config?: DownloadRequestConfig,
  ): Promise<T> {
    const { onDownloadProgress, onUploadProgress, ...restConfig } = config || {};

    const finalConfig: DownloadRequestConfig = {
      responseReturn: 'body',
      method: 'post',
      ...restConfig,
      responseType: 'blob',
      // 传递进度回调给 axios
      ...(onDownloadProgress && {
        onDownloadProgress: (progressEvent: any) => {
          const progress = progressEvent.total
            ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
            : undefined;
          onDownloadProgress({
            loaded: progressEvent.loaded,
            total: progressEvent.total,
            progress,
          });
        }
      }),
      ...(onUploadProgress && {
        onUploadProgress: (progressEvent: any) => {
          const progress = progressEvent.total
            ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
            : undefined;
          onUploadProgress({
            loaded: progressEvent.loaded,
            total: progressEvent.total,
            progress,
          });
        }
      }),
    };

    const method = finalConfig.method || 'post';
    const response = method === 'get'
      ? await this.client.get<T>(url, finalConfig)
      : await this.client[method]<T>(url, data, finalConfig);

    return response;
  }
}

export { FileDownloader };
