<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';

import { ElImageViewer } from 'element-plus';
import { Download, RefreshRight, Picture } from '@element-plus/icons-vue';

import type { FileInfo } from './types';
import { isImageType, normalizeFileInfo } from './types';

interface Props {
  /** 文件信息对象或 URL 字符串 */
  fileInfo?: FileInfo | string | null;
  /** 鉴权请求函数，传入相对路径，返回 blob URL 字符串 */
  requestFn?: (url: string) => Promise<string>;
  /** 是否可点击预览（图片类型生效），默认 true */
  preview?: boolean;
  /** 缩略图宽度（px），默认 120 */
  width?: number;
  /** 缩略图高度（px），默认 120 */
  height?: number;
  /** 自定义圆角 */
  radius?: number | string;
  /** 懒加载：默认不渲染图片，点击时再加载，适合列表场景 */
  lazy?: boolean;
  /** 下载模式：显示下载占位符，点击触发文件下载 */
  download?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  fileInfo: null,
  preview: true,
  width: 120,
  height: 120,
  radius: 6,
  lazy: false,
  download: false,
});

const normalizedInfo = computed(() => normalizeFileInfo(props.fileInfo));
const isImage = computed(() => {
  const info = normalizedInfo.value;
  if (!info) return false;
  if (typeof props.fileInfo === 'string') {
    return true;
  }
  return isImageType(info.fileType);
});

/** 拼接预览接口相对路径 */
const previewPath = computed(() => {
  const info = normalizedInfo.value;
  if (!info) return '';
  if (typeof props.fileInfo === 'string') return '';
  if (info.id) return `/api/common/preview/file?id=${encodeURIComponent(info.id)}`;
  return '';
});

/** 拼接下载接口相对路径 */
const downloadPath = computed(() => {
  const info = normalizedInfo.value;
  if (!info || !info.id) return '';
  return `/api/common/download/file?id=${encodeURIComponent(info.id)}`;
});

/** 纯 URL 字符串场景直接用作 src */
const rawUrl = computed(() => {
  if (typeof props.fileInfo === 'string') return props.fileInfo;
  return '';
});

const blobUrl = ref('');
const showViewer = ref(false);
const loadError = ref(false);
const loaded = ref(false);
const fetching = ref(false);

/** 通过 requestFn 获取 blob URL */
async function fetchPreview() {
  if (!props.requestFn || !previewPath.value) return;
  fetching.value = true;
  loadError.value = false;
  try {
    blobUrl.value = await props.requestFn(previewPath.value);
    loaded.value = true;
  } catch {
    loadError.value = true;
  } finally {
    fetching.value = false;
  }
}

/** 实际展示用的 src */
const displaySrc = computed(() => blobUrl.value || rawUrl.value);

function handleLazyLoad() {
  if (!loaded.value && !fetching.value) {
    if (props.requestFn) {
      fetchPreview();
    } else {
      loaded.value = true;
    }
  } else if (loaded.value && displaySrc.value && !loadError.value) {
    handlePreview();
  }
}

function handleImageError() {
  loadError.value = true;
}

function handleRetry() {
  loadError.value = false;
  if (props.requestFn) {
    fetchPreview();
  }
}

function handlePreview() {
  if (props.preview && displaySrc.value && !loadError.value) {
    showViewer.value = true;
  }
}

function handleClose() {
  showViewer.value = false;
}

async function handleDownload() {
  const info = normalizedInfo.value;
  if (!info) return;

  if (props.requestFn && downloadPath.value) {
    try {
      const url = await props.requestFn(downloadPath.value);
      const a = document.createElement('a');
      a.href = url;
      if (info.fileName) a.download = info.fileName;
      a.click();
      URL.revokeObjectURL(url);
    } catch { /* ignore */ }
    return;
  }

  // 无 requestFn 的兜底：用 previewPath
  if (previewPath.value) {
    const a = document.createElement('a');
    a.href = previewPath.value;
    if (info.fileName) a.download = info.fileName;
    a.target = '_blank';
    a.click();
  }
}

watch(
  () => props.fileInfo,
  () => {
    // 清理旧 blobUrl
    if (blobUrl.value) {
      URL.revokeObjectURL(blobUrl.value);
      blobUrl.value = '';
    }
    loadError.value = false;
    loaded.value = false;
    if (!props.lazy && props.requestFn) {
      fetchPreview();
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  if (blobUrl.value) {
    URL.revokeObjectURL(blobUrl.value);
  }
});
</script>

<template>
  <div class="udp-file-preview">
    <!-- 无数据 -->
    <div
      v-if="!normalizedInfo"
      class="udp-file-preview__empty"
      :style="{
        width: `${width}px`,
        height: `${height}px`,
        borderRadius: typeof radius === 'number' ? `${radius}px` : radius,
      }"
    >
      <el-icon :size="24" class="udp-file-preview__empty-icon">
        <Picture />
      </el-icon>
    </div>

    <!-- 下载模式 -->
    <div
      v-else-if="download"
      class="udp-file-preview__download"
      :style="{
        width: `${width}px`,
        height: `${height}px`,
        borderRadius: typeof radius === 'number' ? `${radius}px` : radius,
      }"
      @click="handleDownload"
    >
      <el-icon :size="width < 80 ? 16 : 24" class="udp-file-preview__download-icon">
        <Download />
      </el-icon>
      <span class="udp-file-preview__download-text" :style="{ fontSize: width < 80 ? '10px' : '12px' }">点击下载</span>
    </div>

    <!-- 图片类型 -->
    <template v-else-if="isImage">
      <!-- 懒加载占位：点击触发加载 -->
      <div
        v-if="props.lazy && !loaded && !fetching"
        class="udp-file-preview__lazy"
        :style="{
          width: `${width}px`,
          height: `${height}px`,
          borderRadius: typeof radius === 'number' ? `${radius}px` : radius,
        }"
        @click="handleLazyLoad"
      >
        <el-icon :size="width < 80 ? 16 : 24" class="udp-file-preview__lazy-icon">
          <Picture />
        </el-icon>
        <span class="udp-file-preview__lazy-text" :style="{ fontSize: width < 80 ? '10px' : '12px' }">点击加载</span>
      </div>

      <!-- 加载中 -->
      <div
        v-else-if="fetching"
        class="udp-file-preview__loading"
        :style="{
          width: `${width}px`,
          height: `${height}px`,
          borderRadius: typeof radius === 'number' ? `${radius}px` : radius,
        }"
      >
        <el-icon class="udp-file-preview__loading-icon" :size="width < 80 ? 20 : 28">
          <RefreshRight />
        </el-icon>
        <span class="udp-file-preview__loading-text" :style="{ fontSize: width < 80 ? '10px' : '12px' }">加载中</span>
      </div>

      <template v-else>
        <!-- 加载失败 -->
        <div
          v-if="loadError"
          class="udp-file-preview__error"
          :style="{
            width: `${width}px`,
            height: `${height}px`,
            borderRadius: typeof radius === 'number' ? `${radius}px` : radius,
          }"
          @click="handleRetry"
        >
          <el-icon :size="width < 80 ? 16 : 28" class="udp-file-preview__error-icon">
            <RefreshRight />
          </el-icon>
          <span class="udp-file-preview__error-text" :style="{ fontSize: width < 80 ? '10px' : '12px' }">加载失败</span>
        </div>

        <!-- 正常展示 -->
        <img
          v-else
          :src="displaySrc"
          :style="{
            width: `${width}px`,
            height: `${height}px`,
            borderRadius: typeof radius === 'number' ? `${radius}px` : radius,
            cursor: preview ? 'pointer' : 'default',
          }"
          class="udp-file-preview__image"
          @click="handlePreview"
          @error="handleImageError"
        />
      </template>
    </template>

    <!-- 非图片类型：点击下载 -->
    <div
      v-else
      class="udp-file-preview__file"
      :style="{
        width: `${width}px`,
        height: `${height}px`,
        borderRadius: typeof radius === 'number' ? `${radius}px` : radius,
      }"
      @click="handleDownload"
    >
      <el-icon :size="width < 80 ? 16 : 24" class="udp-file-preview__file-icon">
        <Download />
      </el-icon>
      <span class="udp-file-preview__file-text" :style="{ fontSize: width < 80 ? '10px' : '12px' }">点击下载</span>
    </div>

    <!-- 图片预览弹窗 -->
    <Teleport to="body">
      <ElImageViewer
        v-if="showViewer"
        :url-list="[displaySrc]"
        @close="handleClose"
      />
    </Teleport>
  </div>
</template>

<style scoped lang="scss">
.udp-file-preview {
  display: inline-flex;
  flex-direction: column;
  align-items: flex-start;
}

.udp-file-preview__empty {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--el-fill-color-light);
  border: 1px dashed var(--el-border-color);
}

.udp-file-preview__empty-icon {
  color: var(--el-text-color-placeholder);
}

.udp-file-preview__image {
  box-sizing: border-box;
  display: block;
  object-fit: cover;
  border: 1px solid var(--el-border-color-lighter);
}

.udp-file-preview__lazy {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background-color: var(--el-fill-color-light);
  border: 1px dashed var(--el-border-color);
  transition: border-color 0.2s;

  &:hover {
    border-color: var(--el-color-primary);

    .udp-file-preview__lazy-icon {
      color: var(--el-color-primary);
    }
  }
}

.udp-file-preview__lazy-icon {
  color: var(--el-text-color-placeholder);
  transition: color 0.2s;
}

.udp-file-preview__lazy-text {
  color: var(--el-text-color-placeholder);
  white-space: nowrap;
}

.udp-file-preview__loading {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
  justify-content: center;
  background-color: var(--el-fill-color-light);
  border: 1px dashed var(--el-border-color);
}

.udp-file-preview__loading-text {
  color: var(--el-text-color-placeholder);
  white-space: nowrap;
}

.udp-file-preview__loading-icon {
  color: var(--el-text-color-placeholder);
  animation: udp-preview-spin 1.2s linear infinite;
}

@keyframes udp-preview-spin {
  from { transform: rotate(0deg); }

  to { transform: rotate(360deg); }
}

.udp-file-preview__download {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background-color: var(--el-fill-color-light);
  border: 1px dashed var(--el-border-color);
  transition: border-color 0.2s;

  &:hover {
    border-color: var(--el-color-primary);

    .udp-file-preview__download-icon {
      color: var(--el-color-primary);
    }
  }
}

.udp-file-preview__download-icon {
  color: var(--el-text-color-placeholder);
  transition: color 0.2s;
}

.udp-file-preview__download-text {
  color: var(--el-text-color-placeholder);
  white-space: nowrap;
}

.udp-file-preview__error {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background-color: var(--el-fill-color-light);
  border: 1px dashed var(--el-border-color);
  transition: border-color 0.2s;

  &:hover {
    border-color: var(--el-color-primary);

    .udp-file-preview__error-icon {
      color: var(--el-color-primary);
    }
  }
}

.udp-file-preview__error-icon {
  color: var(--el-text-color-placeholder);
  transition: color 0.2s;
}

.udp-file-preview__error-text {
  font-size: 12px;
  color: var(--el-text-color-placeholder);
  white-space: nowrap;
}

.udp-file-preview__file {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 4px;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  background-color: var(--el-fill-color-light);
  border: 1px dashed var(--el-border-color);
  transition: border-color 0.2s;

  &:hover {
    border-color: var(--el-color-primary);

    .udp-file-preview__file-icon {
      color: var(--el-color-primary);
    }
  }
}

.udp-file-preview__file-icon {
  color: var(--el-text-color-placeholder);
  transition: color 0.2s;
}

.udp-file-preview__file-text {
  color: var(--el-text-color-placeholder);
  white-space: nowrap;
}
</style>
