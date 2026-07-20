<script setup lang="ts">
import type {
  UploadFile,
  UploadInstance,
  UploadProps,
  UploadRawFile,
  UploadUserFile,
} from 'element-plus';

import { computed, ref } from 'vue';

import { Icon } from '@udp/component-ui';
import { useAppConfig } from '@udp/hooks';
import { compressImageToBase64, imageToBase64 } from '@udp/utils';

import { ElMessage, ElMessageBox, genFileId } from 'element-plus';
import { Loading, Delete, ZoomIn, Download } from '@element-plus/icons-vue';
import { baseUrlFile, requestClientFile } from '#/api/request';

import wordIcon from './assets/word.png';
import pdfIcon from './assets/pdf.png';
import excelIcon from './assets/excel.png';
import pptIcon from './assets/ppt.png';
import zipIcon from './assets/zip.png';
import upFileIcon from './assets/up_file.png';
import audioIcon from './assets/audio_icon.png';

// 上传返回的数据类型
export interface UploadResult {
  id?: string;
  picId?: string;
  fileUrl: string;
  fileName?: string;
  fileSize?: number;
  fileType?: string;
  annexNum?: string;
  [key: string]: any;
}

// 文件项类型
export interface FileItem {
  url?: string;
  fileUrl: string;
  annexNum?: string;
  id?: string;
  fileId?: string;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  [key: string]: any;
}

// 图片项兼容类型
export type ImageItem = FileItem;

// 文件类型与图标映射
const FILE_ICON_MAP: Record<string, string> = {
  doc: wordIcon,
  docx: wordIcon,
  pdf: pdfIcon,
  xls: excelIcon,
  xlsx: excelIcon,
  ppt: pptIcon,
  pptx: pptIcon,
  zip: zipIcon,
  jpg: '',
  jpeg: '',
  png: '',
};

// 图片类型集合
const IMAGE_TYPES = ['jpg', 'jpeg', 'png'];

// 视频类型集合
const VIDEO_TYPES = ['mp4'];

// 音频类型集合
const AUDIO_TYPES = ['mp3', 'awb', 'm4a'];

interface Props {
  modelValue?: string;
  fileList?: FileItem[];
  /** 上传模式：img-图片上传，file-附件上传 */
  mode?: 'img' | 'file';
  action?: string;
  autoUpload?: boolean;
  compress?: boolean;
  /** 文件大小限制，单位MB */
  limitSize?: number;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  valueType?: 'base64' | 'url';
  uploadType?: string;
  disabled?: boolean;
  showPreview?: boolean;
  showDownload?: boolean;
  onError?: (error: Error, uploadFile: UploadFile, uploadFiles: UploadFile[]) => void;
  onExceed?: UploadProps['onExceed'];
  /** img模式: MIME类型数组; file模式: 文件扩展名数组 */
  accept?: string[];
  annexNum?: string;
  /** 限制上传数量 */
  limit?: number;
  multiple?: boolean;
  /** 是否显示提示语 */
  showTip?: boolean;
  /** 自定义提示语第一行 */
  tipText1?: string;
  /** 自定义提示语第二行 */
  tipText2?: string;
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'file',
  valueType: 'url',
  action: '/api/file/upload',
  uploadType: '06',
  disabled: false,
  showPreview: true,
  showDownload: true,
  accept: () => ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'pdf', 'jpg', 'jpeg', 'png'],
  autoUpload: false,
  compress: true,
  limitSize: 5,
  maxWidth: 500,
  maxHeight: 500,
  quality: 0.8,
  onExceed: () => {},
  onError: () => {},
  annexNum: '',
  limit: 1,
  multiple: false,
  fileList: () => [],
  showTip: true,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'update:fileList', value: FileItem[]): void;
  (e: 'uploadSuccess', result: UploadResult): void;
  (e: 'remove', index?: number, item?: FileItem): void;
}>();

// ==================== 通用逻辑 ====================

// 生成附件编号
const generateAnnexNum = (): string => {
  let result = '';
  for (let i = 0; i < 10; i++) result += Math.floor(Math.random() * 10);
  return result + new Date().getTime();
};

// 内部 annexNum：优先用父组件传入的，否则自动生成
const internalAnnexNum = ref('');

const getAnnexNum = (): string => {
  if (!internalAnnexNum.value) {
    internalAnnexNum.value = props.annexNum || generateAnnexNum();
  }
  return internalAnnexNum.value;
};

const internalList = ref<FileItem[]>([]);
const upload = ref<UploadInstance>();
const uploading = ref(false);

// 图片预览
const dialogVisible = ref(false);
const dialogImageUrl = ref('');

// 附件模式：图片预览列表
const previewList = computed(() => {
  return fileList.value
    .filter((item) => IMAGE_TYPES.includes(item.fileType || ''))
    .map((item) => baseUrlFile + item.fileUrl);
});

const previewIndex = ref(0);

// 文件列表
const fileList = computed<FileItem[]>(() => {
  if (props.fileList && props.fileList.length > 0) {
    return props.fileList.map((item) => ({
      ...item,
      url: item.url || (item.fileUrl?.startsWith('http') ? item.fileUrl : baseUrlFile + item.fileUrl),
      fileUrl: item.fileUrl?.startsWith('http') ? item.fileUrl.replace(baseUrlFile, '') : item.fileUrl,
    }));
  }
  if (internalList.value.length > 0) return internalList.value;
  if (!props.modelValue) return [];
  const urls = props.modelValue.split(',').filter(Boolean);
  return urls.map((url) => ({
    url: url.startsWith('http') ? url : baseUrlFile + url,
    fileUrl: url.startsWith('http') ? url.replace(baseUrlFile, '') : url,
  }));
});

const isSingleMode = computed(() => props.limit === 1 && !props.multiple);

const isFileMode = computed(() => props.mode === 'file');

// ==================== 提示语 ====================

const defaultTipText1 = computed(() => {
  if (isFileMode.value) {
    const formats = props.accept.join(' ');
    return `允许文件上传的格式为：${formats}`;
  }
  const imgType = props.accept.map((item) => item.split('/')[1]).join(', ');
  return `限制图片格式为${imgType}`;
});

const defaultTipText2 = computed(() => {
  return `文件大小不能超过${props.limitSize}MB`;
});

const tipText1 = computed(() => props.tipText1 || defaultTipText1.value);
const tipText2 = computed(() => props.tipText2 || defaultTipText2.value);

// ==================== 图片模式逻辑 ====================

const imgType = computed(() => {
  return props.accept.map((item) => item.split('/')[1]).join(', ');
});

const handleExceed: UploadProps['onExceed'] = (files) => {
  if (isSingleMode.value) {
    upload.value!.clearFiles();
    const file = files[0] as UploadRawFile;
    file.uid = genFileId();
    upload.value!.handleStart(file);
  } else {
    ElMessage.warning(`最多只能上传 ${props.limit} 个文件`);
    props.onExceed?.(files, []);
  }
};

const beforeAvatarUpload = (file: UploadRawFile) => {
  const isAccept = props.accept.includes(file.type);
  const isLt = file.size / 1024 / 1024 < props.limitSize;
  if (!isAccept) {
    ElMessage.error(`图片必须是 ${imgType.value} 格式!`);
  }
  if (!isLt) {
    ElMessage.error(`图片大小不能超过 ${props.limitSize}MB!`);
  }
  return isAccept && isLt;
};

// 上传到服务器
const uploadFile = async (file: File, fileType: string): Promise<UploadResult> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('annexNum', getAnnexNum());
  formData.append('fileType', fileType);

  const res: any = await requestClientFile.post(
    '/api/fileRelation/upload',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );

  if (res) {
    return res as UploadResult;
  }
  throw new Error('上传失败');
};

// 获取文件扩展名
const getFileExtension = (fileName: string): string => {
  return fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase();
};

// 判断文件是否为图片
const isImageFile = (file: File): boolean => {
  const ext = getFileExtension(file.name);
  return IMAGE_TYPES.includes(ext);
};

// 图片模式 change 处理
const handleImgChange = async (file: UploadUserFile) => {
  if (!beforeAvatarUpload(file.raw as UploadRawFile)) return;

  if (props.valueType === 'base64') {
    let base64 = '';
    if (props.compress) {
      base64 = await compressImageToBase64(file.raw as File, props.maxWidth, props.maxHeight, props.quality);
    } else {
      base64 = await imageToBase64(file.raw as File);
    }
    const current = props.modelValue ? props.modelValue + ',' + base64 : base64;
    emit('update:modelValue', isSingleMode.value ? base64 : current);
  } else if (props.valueType === 'url') {
    uploading.value = true;
    try {
      const result = await uploadFile(file.raw as File, '1');
      const fullUrl = baseUrlFile + result.fileUrl;
      const imageItem: FileItem = {
        url: fullUrl,
        fileUrl: result.fileUrl,
        annexNum: result.annexNum,
        id: result.id || result.picId,
        fileName: result.fileName,
        fileType: result.fileType,
      };

      if (isSingleMode.value) {
        internalList.value = [imageItem];
        emit('update:modelValue', fullUrl);
        emit('update:fileList', [imageItem]);
      } else {
        internalList.value = [...internalList.value, imageItem];
        const current = props.modelValue ? props.modelValue + ',' + fullUrl : fullUrl;
        emit('update:modelValue', current);
        emit('update:fileList', internalList.value);
      }
      emit('uploadSuccess', result);
    } catch (error) {
      ElMessage.error('图片上传失败');
      props.onError?.(error as Error, file as UploadFile, [file] as UploadFile[]);
    } finally {
      uploading.value = false;
    }
  }
};

// ==================== 附件模式逻辑 ====================

const fileAcceptStr = computed(() => {
  if (isFileMode.value) {
    return props.accept.map((ext) => `.${ext}`).join(',');
  }
  return props.accept.join(',');
});

// 附件上传前校验
const beforeFileUpload = (file: UploadRawFile) => {
  const ext = getFileExtension(file.name);
  if (!props.accept.includes(ext)) {
    ElMessage.error(`文件 ${file.name} 格式不正确，请上传${props.accept.join('、')}格式的文件`);
    return false;
  }
  if (file.size / 1024 / 1024 > props.limitSize) {
    ElMessage.error(`文件 ${file.name} 太大，不能超过 ${props.limitSize}MB`);
    return false;
  }
  return true;
};

// 附件模式 change 处理
const handleFileChange = async (file: UploadUserFile) => {
  const rawFile = file.raw as File;
  if (!beforeFileUpload(rawFile)) return;

  uploading.value = true;
  try {
    const ext = getFileExtension(rawFile.name);
    const fileType = IMAGE_TYPES.includes(ext) ? '1' : '2';
    const result = await uploadFile(rawFile, fileType);
    const fileItem: FileItem = {
      fileUrl: result.fileUrl,
      url: baseUrlFile + result.fileUrl,
      annexNum: result.annexNum,
      id: result.id,
      fileName: result.fileName,
      fileType: result.fileType || ext,
      fileSize: result.fileSize,
    };

    const newList = [fileItem, ...fileList.value];
    internalList.value = newList;
    emit('update:fileList', newList);
    emit('uploadSuccess', result);
  } catch (error) {
    ElMessage.error('文件上传失败');
    props.onError?.(error as Error, file as UploadFile, [file] as UploadFile[]);
  } finally {
    uploading.value = false;
  }
};

// 附件模式统一 change 入口
const handleChange = (file: UploadUserFile) => {
  if (isFileMode.value) {
    handleFileChange(file);
  } else {
    handleImgChange(file);
  }
};

// 下载附件
const handleFileDownload = (item: FileItem) => {
  const url = baseUrlFile + item.fileUrl;
  const link = document.createElement('a');
  link.href = url;
  link.download = item.fileName || '';
  link.target = '_blank';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// 附件图片预览
const handleFilePreview = (item: FileItem) => {
  const idx = previewList.value.findIndex((url) => url === baseUrlFile + item.fileUrl);
  previewIndex.value = idx >= 0 ? idx : 0;
  dialogImageUrl.value = baseUrlFile + item.fileUrl;
  dialogVisible.value = true;
};

// ==================== 通用操作 ====================

// 图片模式预览
const handlePreview = (index: number) => {
  const item = fileList.value[index];
  if (item) {
    previewIndex.value = index;
    dialogImageUrl.value = item.url || baseUrlFile + item.fileUrl;
    dialogVisible.value = true;
  }
};

// 图片模式下载
const handleDownload = (index: number) => {
  const item = fileList.value[index];
  if (item?.url) {
    window.open(item.url, '_blank');
  } else {
    ElMessage.error('下载失败');
  }
};

// 删除
const handleRemove = async (index: number) => {
  const item = fileList.value[index];
  if (!item) return;

  try {
    const deleteId = item.id || item.fileId || item.annexNum;
    if (deleteId) {
      await requestClientFile.post(`/api/fileRelation/delete/${deleteId}`);
      ElMessage.success('删除成功');
    }

    const newInternalList = internalList.value.filter((_, i) => i !== index);
    internalList.value = newInternalList;

    if (!isFileMode.value) {
      const newList = [...fileList.value];
      newList.splice(index, 1);
      const newValue = newList.map((img) => img.fileUrl).join(',');
      emit('update:modelValue', newValue);
    }

    emit('update:fileList', newInternalList);
    emit('remove', index, item);
  } catch (error) {
    console.error('删除文件失败:', error);
    ElMessage.error('删除失败');
  }
};

// 附件模式删除
const handleFileRemove = (item: FileItem, index: number) => {
  ElMessageBox.confirm('确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    appendTo: 'body',
  })
    .then(async () => {
      if (!item) return;

      try {
        const deleteId = item.id || item.fileId || item.annexNum;
        if (deleteId) {
          await requestClientFile.post(`/api/fileRelation/delete/${deleteId}`);
          ElMessage.success('删除成功');
        }

        const newList = fileList.value.filter(
          (f) => f.id !== item.id && f.fileUrl !== item.fileUrl,
        );
        internalList.value = newList;

        emit('update:fileList', newList);
        emit('remove', index, item);
      } catch (error) {
        console.error('删除文件失败:', error);
        ElMessage.error('删除失败');
      }
    })
    .catch(() => {});
};

// 是否显示上传按钮
const showUploadBtn = computed(() => {
  if (props.disabled) return false;
  if (isSingleMode.value) return fileList.value.length === 0;
  return fileList.value.length < props.limit;
});

// 获取文件图标
const getFileIcon = (fileType?: string): string => {
  if (!fileType) return '';
  return FILE_ICON_MAP[fileType] || '';
};

const isImageType = (fileType?: string): boolean => {
  return fileType ? IMAGE_TYPES.includes(fileType) : false;
};

const isVideoType = (fileType?: string): boolean => {
  return fileType ? VIDEO_TYPES.includes(fileType) : false;
};

const isAudioType = (fileType?: string): boolean => {
  return fileType ? AUDIO_TYPES.includes(fileType) : false;
};

// 音频播放
const audioList = ref<HTMLAudioElement[]>([]);

// 重置组件状态（弹窗/抽屉重新打开时调用）
const reset = () => {
  internalList.value = [];
  internalAnnexNum.value = '';
  upload.value?.clearFiles();
};

defineExpose({ reset });

const handlePlayAudio = (item: FileItem, index: number) => {
  // 暂停其他音频
  audioList.value.forEach((audio, idx) => {
    if (idx !== index) {
      audio.pause();
      audio.currentTime = 0;
    }
  });

  if (!audioList.value[index]) {
    audioList.value[index] = new Audio(baseUrlFile + item.fileUrl);
  }

  const audio = audioList.value[index];
  if (audio.paused) {
    audio.play();
  } else {
    audio.pause();
    audio.currentTime = 0;
  }
};
</script>

<template>
  <div class="upload-container" :class="{ 'file-mode': isFileMode }">
    <!-- 上传按钮 -->
    <el-upload
      v-if="showUploadBtn && !disabled"
      ref="upload"
      :action="action"
      :limit="limit"
      :list-type="isFileMode ? '' : 'picture-card'"
      :on-exceed="handleExceed"
      :auto-upload="autoUpload"
      :show-file-list="false"
      :before-upload="isFileMode ? beforeFileUpload : beforeAvatarUpload"
      :on-change="handleChange"
      :disabled="uploading"
      :multiple="multiple"
      :accept="fileAcceptStr"
      class="upload-btn-wrapper"
      :class="{ 'hide-upload-card': !showUploadBtn }"
    >
      <!-- 附件模式按钮 -->
      <template v-if="isFileMode">
        <div v-if="uploading" class="upload-btn uploading">
          <el-icon class="is-loading"><Loading /></el-icon>
          <span>上传中...</span>
        </div>
        <div v-else class="upload-btn">
          <img :src="upFileIcon" alt="" />
          <span>上传文件</span>
        </div>
      </template>
      <!-- 图片模式按钮 -->
      <template v-else>
        <el-icon v-if="uploading" class="is-loading"><Loading /></el-icon>
        <Icon v-else name="ep:plus" class="h-8 w-8" />
      </template>
    </el-upload>

    <!-- 图片模式：图片列表 -->
    <template v-if="!isFileMode">
      <div
        v-for="(item, index) in fileList"
        :key="index"
        class="img-preview-box upload-btn-wrapper"
      >
        <img :src="item.url" class="avatar" />
        <div v-if="!disabled" class="img-actions">
          <span v-if="showPreview" class="action-item" title="预览" @click.stop="handlePreview(index)">
            <el-icon size="16"><ZoomIn /></el-icon>
          </span>
          <span v-if="showDownload" class="action-item" title="下载" @click.stop="handleDownload(index)">
            <el-icon size="16"><Download /></el-icon>
          </span>
          <span class="action-item cursor-pointer" title="删除" @click.stop="handleRemove(index)">
            <el-icon size="16"><Delete /></el-icon>
          </span>
        </div>
      </div>
    </template>

    <!-- 附件模式：文件列表 -->
    <template v-if="isFileMode">
      <div class="upload-file-list">
        <div v-for="(item, index) in fileList" :key="index" class="file-item">
          <!-- 图片文件 -->
          <template v-if="isImageType(item.fileType)">
            <el-image
              :title="item.fileName"
              class="file-thumb"
              :src="baseUrlFile + item.fileUrl"
              fit="cover"
              :preview-src-list="previewList"
              :initial-index="previewIndex"
            />
            <span :title="item.fileName" class="file-name">{{ item.fileName }}</span>
          </template>
          <!-- 视频文件 -->
          <template v-else-if="isVideoType(item.fileType)">
            <div class="video-box">
              <video controls muted :src="baseUrlFile + item.fileUrl" />
            </div>
            <span :title="item.fileName" class="file-name">{{ item.fileName }}</span>
          </template>
          <!-- 音频文件 -->
          <template v-else-if="isAudioType(item.fileType)">
            <a class="file-thumb audio-thumb" @click="handlePlayAudio(item, index)">
              <img :src="audioIcon" alt="" />
            </a>
            <span :title="item.fileName" class="file-name">{{ item.fileName }}</span>
          </template>
          <!-- 其他文件 -->
          <template v-else>
            <a :title="item.fileName" class="file-thumb" @click="handleFileDownload(item)">
              <img :src="getFileIcon(item.fileType)" alt="" />
            </a>
            <a :title="item.fileName" class="file-name" @click="handleFileDownload(item)">
              {{ item.fileName }}
            </a>
          </template>
          <!-- 删除按钮 -->
          <div v-if="!disabled" class="file-remove cursor-pointer" @click.stop="handleFileRemove(item, index)">
            <Icon name="ep:delete" class="text-white" />
          </div>
        </div>
      </div>
    </template>

    <!-- 提示语 -->
    <div v-if="showTip && !disabled" class="upload-tip">
      <div>{{ tipText1 }}</div>
      <div v-if="tipText2">{{ tipText2 }}</div>
    </div>

    <!-- 图片预览对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="图片预览"
      width="600px"
      destroy-on-close
    >
      <img :src="dialogImageUrl" alt="预览图片" style="width: 100%;" />
    </el-dialog>
  </div>
</template>

<style lang="scss" scoped>
.upload-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: flex-start;
  flex-direction: column;
}

// 图片模式样式
.upload-btn-wrapper {
  :deep(.el-upload--picture-card) {
    width: 90px !important;
    height: 90px !important;
    border-radius: var(--radius) !important;
    overflow: hidden;
  }
}

.hide-upload-card {
  :deep(.el-upload--picture-card) {
    display: none;
  }
}

.img-preview-box {
  position: relative;
  width: 90px;
  height: 90px;
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid var(--el-border-color);

  .avatar {
    width: 100%;
    height: 100%;
    border-radius: var(--radius) !important;
    object-fit: cover;
  }

  .img-actions {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    background: rgba(0, 0, 0, 0.5);
    opacity: 0;
    transition: opacity 0.3s;
    border-radius: var(--radius) !important;

    .action-item {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      cursor: pointer;
      color: #fff;
      border-radius: 50%;
      transition: background-color 0.3s;

      &:hover {
        background: rgba(255, 255, 255, 0.2);
      }
    }
  }

  &:hover .img-actions {
    opacity: 1;
  }
}

// 附件模式样式
.file-mode {
  .upload-btn-wrapper {
    :deep(.el-upload) {
      width: auto;
    }
  }
}

.upload-btn {
  display: flex;
  align-items: center;
  height: 28px;
  padding: 0 13px 0 11px;
  border-radius: 3px;
  border: 1px solid #3b86f7;
  cursor: pointer;

  img {
    width: 14px;
    height: 14px;
  }

  span {
    font-size: 14px;
    color: #3b86f7;
    line-height: 28px;
    margin-left: 3px;
  }

  &.uploading {
    pointer-events: none;
    opacity: 0.6;
  }
}

.upload-file-list {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  flex: 1;
  margin-left: 2px;

  .file-item {
    position: relative;
    width: 80px;
    height: 112px;
    box-sizing: border-box;
    margin-right: 10px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;

    .file-thumb {
      display: block;
      width: 80px;
      height: 80px;

      img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }
    }

    .file-name {
      display: block;
      width: 80px;
      padding: 0 6px;
      word-break: keep-all;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: #000;
      cursor: pointer;

      &:hover {
        color: #3b86f7;
      }
    }

    .file-remove {
      position: absolute;
      bottom: 37px;
      right: 4px;
      width: 20px;
      height: 20px;
      border-radius: 50%;
      background: rgba(0, 0, 0, 0.6);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10;
      opacity: 0;
      transition: opacity 0.3s;
    }
  }

  .file-item:hover .file-remove {
    opacity: 1;
  }

  .video-box {
    width: 190px;
    height: 112px;

    video {
      width: 100%;
      height: 80px;
      object-fit: fill;
    }
  }

  .audio-thumb {
    cursor: pointer;
  }
}

.upload-tip {
  margin-left: 4px;
  color: #999;
  font-size: 12px;
}
</style>
