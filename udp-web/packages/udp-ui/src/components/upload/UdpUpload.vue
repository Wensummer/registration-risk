<script setup lang="ts">
import { computed, inject, ref, watch } from 'vue';

import { ElMessage, genFileId } from 'element-plus';
import { Loading, Plus } from '@element-plus/icons-vue';
import type { UploadInstance, UploadProps, UploadRawFile, UploadUserFile } from 'element-plus';

import type { FileInfo } from './types';
import { isImageType, normalizeFileInfo } from './types';
import { UDP_UPLOAD_REQUEST_FN_KEY } from './constants';
import { useUpload } from './useUpload';

interface Props {
  /** 绑定的文件信息，支持 FileInfo 对象或 URL 字符串 */
  modelValue?: FileInfo | string | null;
  /** 请求函数，由调用方注入。为空时尝试从 inject 获取 */
  requestFn?: (url: string, data: any, config?: any) => Promise<any>;
  /** 上传接口地址，默认 /api/common/upload/file */
  action?: string;
  /** 允许的文件类型，MIME 或扩展名 */
  accept?: string;
  /** 最大文件大小（MB），默认 10 */
  maxSize?: number;
  /** 最大文件数量，默认 1 */
  maxCount?: number;
  /** 展示样式：text | picture | picture-card，默认 picture */
  listType?: 'text' | 'picture' | 'picture-card';
  /** 是否启用拖拽上传 */
  draggable?: boolean;
  /** 是否禁用 */
  disabled?: boolean;
  /** 选文件后是否自动上传，默认 true。设为 false 时需手动调用 submit() */
  autoUpload?: boolean;
  /** 是否显示文件列表，默认 true。设为 false 时仅作为上传触发器 */
  showFileList?: boolean;
  /** 上传成功后是否自动弹出成功消息，默认 true */
  showSuccessMessage?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: null,
  action: '/api/common/upload/file',
  maxSize: 10,
  maxCount: 1,
  listType: 'picture',
  draggable: false,
  disabled: false,
  autoUpload: true,
  showFileList: true,
  showSuccessMessage: true,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: FileInfo | string | null): void;
  (e: 'success', fileInfo: FileInfo): void;
  (e: 'error', error: Error): void;
  /** 文件选择变化（autoUpload=false 时有用），参数为原始 File 对象 */
  (e: 'change', file: File): void;
}>();

const uploadRef = ref<UploadInstance>();

// 内部文件列表（兼容 el-upload 的数据结构）
const internalFileList = ref<UploadUserFile[]>([]);

// autoUpload=false 时暂存的待上传文件
const pendingFile = ref<File | null>(null);
// 最近一次上传的结果
const lastUploadResult = ref<FileInfo | null>(null);

// 通过 provide/inject 获取全局 requestFn 作为 fallback
const injectedRequestFn = inject<((url: string, data: any, config?: any) => Promise<any>) | undefined>(
  UDP_UPLOAD_REQUEST_FN_KEY,
  undefined,
);

// 解析 requestFn：prop 优先，其次 inject
const resolvedRequestFn = computed(() => {
  return props.requestFn || injectedRequestFn || (() => Promise.reject(new Error('请注入 requestFn')));
});

// 当前上传状态
const { upload: doUpload, uploading } = useUpload({
  requestFn: resolvedRequestFn.value,
  action: props.action,
  maxSize: props.maxSize,
  accept: props.accept,
  onSuccess(fileInfo) {
    lastUploadResult.value = fileInfo;
    emit('update:modelValue', fileInfo);
    emit('success', fileInfo);
    if (props.showSuccessMessage) {
      ElMessage.success('上传成功');
    }
  },
  onError(error) {
    lastUploadResult.value = null;
    emit('error', error);
    ElMessage.error(error.message || '上传失败');
  },
});

/** 将 FileInfo 转换为 el-upload 的 UploadUserFile */
function toUploadUserFile(info: FileInfo): UploadUserFile {
  return {
    name: info.fileName || '',
    url: info.fileUrl,
    status: 'success',
    raw: undefined as any,
    response: info,
  };
}

/** 初始化内部文件列表 */
function syncFileList() {
  const info = normalizeFileInfo(props.modelValue);
  if (info) {
    internalFileList.value = [toUploadUserFile(info)];
  } else {
    internalFileList.value = [];
  }
}

watch(
  () => props.modelValue,
  () => syncFileList(),
  { immediate: true },
);

/** 处理超出数量限制 */
const handleExceed: UploadProps['onExceed'] = (files) => {
  uploadRef.value!.clearFiles();
  const file = files[0] as UploadRawFile;
  file.uid = genFileId();
  uploadRef.value!.handleStart(file);
};

/** 文件选择变化（on-change） */
const handleChange: UploadProps['onChange'] = (uploadFile) => {
  if (!props.autoUpload && uploadFile.raw) {
    pendingFile.value = uploadFile.raw;
    emit('change', uploadFile.raw);
  }
};

/** 自定义上传（httpRequest）——autoUpload=true 时由 el-upload 自动调用，autoUpload=false 时由 submit() 触发 */
const handleHttpRequest: UploadProps['httpRequest'] = async ({ file }) => {
  const result = await doUpload(file as File);
  pendingFile.value = null;
  return result;
};

/** 移除文件 */
const handleRemove = () => {
  emit('update:modelValue', null);
  pendingFile.value = null;
};

/** 判断当前文件是否为图片 */
const isCurrentImage = computed(() => {
  const info = normalizeFileInfo(props.modelValue);
  if (!info) return false;
  return isImageType(info.fileType);
});

/**
 * 手动触发上传（autoUpload=false 时使用）
 * 走 el-upload 的 submit() → 内部调用 handleHttpRequest → doUpload
 */
function submit(): Promise<FileInfo | null> {
  if (!pendingFile.value) return Promise.resolve(null);
  // 让 el-upload 自己处理上传流程，它会调 handleHttpRequest
  uploadRef.value?.submit();
  // doUpload 是 async 的，el-upload 不会等它完成
  // 这里返回一个 Promise，通过监听 uploading 状态来判断完成
  return new Promise<FileInfo | null>((resolve) => {
    const unwatch = watch(uploading, (val) => {
      if (!val) {
        unwatch();
        resolve(lastUploadResult.value);
      }
    });
  });
}

/**
 * 获取当前选中的原始 File 对象（autoUpload=false 时有用）
 */
function getSelectedFile(): File | null {
  return pendingFile.value;
}

/** 清空已选文件和文件列表 */
function clearFiles() {
  uploadRef.value?.clearFiles();
  pendingFile.value = null;
}

// 暴露方法供父组件调用
defineExpose({
  submit,
  getSelectedFile,
  clearFiles,
  /** 上传状态 */
  uploading,
});
</script>

<template>
  <el-upload
    ref="uploadRef"
    v-model:file-list="internalFileList"
    :action="action"
    :accept="accept"
    :limit="maxCount"
    :list-type="listType"
    :drag="draggable"
    :disabled="disabled || uploading"
    :auto-upload="autoUpload"
    :http-request="handleHttpRequest"
    :on-exceed="handleExceed"
    :on-change="handleChange"
    :on-remove="handleRemove"
    :show-file-list="showFileList && listType !== 'picture-card'"
    :class="{ 'is-uploading': uploading }"
    class="udp-upload"
  >
    <!-- 默认 slot：优先使用自定义内容，否则按 listType 回退 -->
    <slot>
      <!-- picture-card 模式回退 -->
      <img
        v-if="listType === 'picture-card' && internalFileList.length > 0 && isCurrentImage"
        :src="internalFileList[0]?.url"
        alt="已上传图片"
        class="udp-upload__image"
      />
      <el-icon
        v-else-if="listType === 'picture-card'"
        class="udp-upload__icon"
      >
        <Plus />
      </el-icon>

      <!-- 默认模式回退 -->
      <el-button v-else type="primary" :loading="uploading" :disabled="disabled">
        {{ uploading ? '上传中...' : '点击上传' }}
      </el-button>
    </slot>

    <!-- 上传中遮罩 -->
    <div v-if="uploading" class="udp-upload__loading" @click.stop>
      <el-icon class="udp-upload__loading-icon">
        <Loading />
      </el-icon>
      <span class="udp-upload__loading-text">上传中</span>
    </div>

    <template v-if="$slots.tip && listType !== 'picture-card'" #tip>
      <slot name="tip" />
    </template>
  </el-upload>
</template>

<style scoped lang="scss">
.udp-upload {
  position: relative;
}

.udp-upload__image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.udp-upload__icon {
  font-size: 28px;
  color: var(--el-text-color-secondary);
}

.udp-upload__loading {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #fff;
  background: rgb(0 0 0 / 45%);
}

.udp-upload__loading-icon {
  font-size: 20px;
  animation: udp-upload-spin 1s linear infinite;
}

.udp-upload__loading-text {
  margin-top: 4px;
  font-size: 12px;
}

@keyframes udp-upload-spin {
  from { transform: rotate(0deg); }

  to { transform: rotate(360deg); }
}
</style>
