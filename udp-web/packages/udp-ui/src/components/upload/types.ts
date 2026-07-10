/** 图片扩展名集合 */
const IMAGE_EXTENSIONS = new Set([
  'jpg',
  'jpeg',
  'png',
  'gif',
  'svg',
  'webp',
  'bmp',
  'ico',
  'tiff',
  'tif',
]);

/** 文件信息对象，与后端 FileResponse 对齐 */
export interface FileInfo {
  /** 文件记录 ID */
  id?: string;
  /** 文件访问 URL（可能是代理 URL 或完整 URL） */
  fileUrl: string;
  /** 文件存储路径（相对路径） */
  filePath?: string;
  /** 原始文件名 */
  fileName?: string;
  /** 文件扩展名（不含点，如 jpg、png） */
  fileType?: string;
  /** 格式化的文件大小（如 "1.50 MB"） */
  fileSize?: string;
  /** 存储类型 */
  storageType?: 'local' | 'minio' | 'sftp';
  /** 文件配置 ID */
  fileConfigId?: string;
  /** 桶名 */
  bucketName?: string;
}

/** 将 FileInfo | string | null 统一转换为 FileInfo */
export function normalizeFileInfo(input: FileInfo | string | null | undefined): FileInfo | null {
  if (!input) return null;
  if (typeof input === 'string') {
    return { fileUrl: input };
  }
  return input;
}

/** 判断文件扩展名是否为图片类型 */
export function isImageType(fileType?: string): boolean {
  if (!fileType) return false;
  return IMAGE_EXTENSIONS.has(fileType.toLowerCase());
}
