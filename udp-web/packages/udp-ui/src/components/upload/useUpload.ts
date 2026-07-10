import type { FileInfo } from './types';

import { ref } from 'vue';

interface UseUploadOptions {
  /** 允许的文件类型（MIME 或扩展名），默认不限 */
  accept?: string;
  /** 上传接口地址，默认 /api/common/upload/file */
  action?: string;
  /** 最大文件大小（MB），默认 10 */
  maxSize?: number;
  /** 上传失败回调 */
  onError?: (error: Error) => void;
  /** 上传进度回调 */
  onProgress?: (percent: number) => void;
  /** 上传成功回调 */
  onSuccess?: (fileInfo: FileInfo) => void;
  /** 请求函数，由调用方注入 */
  requestFn: (url: string, data: any, config?: any) => Promise<any>;
}

function sanitizeFilePath(path: null | string | undefined): string | undefined {
  if (!path) return undefined;
  const sanitized = path
    .replaceAll('..', '')
    .replaceAll('\\', '/')
    .replaceAll(/\/+/g, '/')
    .replace(/^\/+/, '');
  return sanitized || undefined;
}

/** 将后端响应映射为 FileInfo */
function mapToFileInfo(response: any): FileInfo {
  const data = response?.data || response;
  // 兼容独立接口返回纯 URL 字符串的情况（如 /api/msg/upLoadImage 返回 "url_string"）
  if (typeof data === 'string') {
    return { fileUrl: data, fileName: data.split('/').pop() || '' };
  }
  return {
    id: data?.id,
    fileUrl: data?.fileUrl || '',
    filePath: sanitizeFilePath(data?.filePath),
    fileName: data?.fileName || '',
    fileType: data?.fileType || '',
    fileSize: data?.fileSize || '',
    storageType: data?.storageType,
    fileConfigId: data?.fileConfigId,
    bucketName: data?.bucketName,
  };
}

export function useUpload(options: UseUploadOptions) {
  const {
    requestFn,
    action = '/api/common/upload/file',
    maxSize = 10,
    accept,
    onProgress,
    onSuccess,
    onError,
  } = options;

  const uploading = ref(false);
  const progress = ref(0);

  /**
   * 上传前验证
   * @returns true 表示验证通过，string 表示错误信息
   */
  function validate(file: File): string | true {
    // 文件类型检查
    if (accept) {
      const acceptList = accept.split(',').map((s) => s.trim().toLowerCase());

      const fileName = file.name.toLowerCase();
      const fileExt = fileName.includes('.')
        ? fileName.slice(fileName.lastIndexOf('.') + 1)
        : '';

      const typeMatch = acceptList.some((rule) => {
        if (rule.startsWith('.')) {
          return fileExt === rule.slice(1);
        }
        if (rule.endsWith('/*')) {
          return file.type.startsWith(rule.slice(0, -1));
        }
        return file.type === rule || fileExt === rule;
      });

      if (!typeMatch) {
        return `不支持的文件类型: ${file.name}`;
      }
    }

    // 文件大小检查
    const sizeMB = file.size / 1024 / 1024;
    if (sizeMB > maxSize) {
      return `文件大小不能超过 ${maxSize}MB`;
    }

    return true;
  }

  /**
   * 执行上传
   */
  async function upload(file: File): Promise<FileInfo> {
    const validation = validate(file);
    if (validation !== true) {
      const err = new Error(validation);
      onError?.(err);
      throw err;
    }

    uploading.value = true;
    progress.value = 0;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await requestFn(action, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60_000,
        onUploadProgress: (event: any) => {
          if (event.total > 0) {
            const percent = Math.round((event.loaded / event.total) * 100);
            progress.value = percent;
            onProgress?.(percent);
          }
        },
      });

      const fileInfo = mapToFileInfo(response);
      onSuccess?.(fileInfo);
      return fileInfo;
    } catch (error: any) {
      const err =
        error instanceof Error
          ? error
          : new Error(error?.message || '上传失败');
      onError?.(err);
      throw err;
    } finally {
      uploading.value = false;
      progress.value = 0;
    }
  }

  return {
    validate,
    upload,
    uploading,
    progress,
  };
}
