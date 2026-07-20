<script setup lang="ts">
import type { UploadProps, UploadRawFile } from 'element-plus';

import { ref } from 'vue';

import { downloadFileFromBlob } from '@udp-core/shared/utils';

import { UploadFilled } from '@element-plus/icons-vue';
import { ElMessage, genFileId } from 'element-plus';

import { downloadTemplateNew } from '#/api';
import { requestClient } from '#/api/request';

interface Props {
  // 是否显示模板下载按钮
  showTemplateDownload?: boolean;
  // 模板下载的URL
  fileName?: string;
  // 模板下载按钮文本
  templateDownloadText?: string;
  // fjl modify 自定义模板下载地址
  templateDownloadUrl?: string;
  // 允许上传的文件类型
  accept?: string;
  // 上传文件大小限制（MB）
  maxSize?: number;
  // 上传提示文本
  uploadTip?: string;
  // 限制上传数量
  limit?: number;
  // 绑定的文件
  file?: File | null;
}

const props = withDefaults(defineProps<Props>(), {
  showTemplateDownload: true,
  fileName: '',
  templateDownloadText: '下载模板',
  templateDownloadUrl: '',
  accept: '.xlsx,.xls',
  maxSize: 10,
  uploadTip: '仅允许导入 xls、xlsx 格式文件',
  limit: 1,
  file: null,
});

const emit = defineEmits<{
  (e: 'update:file', file: File | null): void;
  (e: 'change', file: File | null): void;
}>();

// 上传的文件
const uploadFile = ref<File | null>(null);

// 拖拽状态
const isDragging = ref(false);

// 上传组件引用
const uploadRef = ref();

// 处理el-upload的文件变化事件
const handleUploadChange = (uploadInfo: any) => {
  // 从uploadInfo中获取原始文件对象
  if (uploadInfo && uploadInfo.raw) {
    const file = uploadInfo.raw;

    // 检查文件类型
    const isValidType = props.accept
      .split(',')
      .some((type) =>
        file.name.toLowerCase().endsWith(type.replace('.', '').toLowerCase()),
      );

    if (!isValidType) {
      ElMessage.error(`请上传${props.accept}格式的文件`);
      uploadRef.value?.clearFiles();
      return;
    }

    // 检查文件大小
    const isValidSize = file.size / 1024 / 1024 < props.maxSize;
    if (!isValidSize) {
      ElMessage.error(`文件大小不能超过${props.maxSize}MB`);
      uploadRef.value?.clearFiles();
      return;
    }

    handleFileChange(file);
  }
};

// 处理文件变更
const handleFileChange = (file: File | null) => {
  uploadFile.value = file;
  emit('update:file', file);
  emit('change', file);
};

// 文件上传前的验证（仅自动上传模式生效，手动上传模式不触发）
const beforeUpload = (file: File) => {
  return false;
};

// 处理模板下载
const handleDownloadTemplate = async () => {
  try {
    let res: any;
    if (props.templateDownloadUrl) {
      res = await requestClient.download(
        props.templateDownloadUrl,
        undefined,
        { responseReturn: 'body', method: 'get' },
      );
    } else {
      if (!props.fileName) {
        ElMessage.warning('未配置模板文件名');
        return;
      }
      res = await downloadTemplateNew(props.fileName);
    }
    downloadFileFromBlob({
      source: res,
      fileName: props.fileName || '模板.xlsx',
    });
  } catch {
    ElMessage.error('下载模板失败');
  }
};

const handleExceed: UploadProps['onExceed'] = (files) => {
  uploadRef.value!.clearFiles();
  const file = files[0] as UploadRawFile;
  file.uid = genFileId();
  uploadRef.value!.handleStart(file);
};

// 处理文件移除
const handleRemove = () => {
  handleFileChange(null);
};

// 清除文件
const clearFile = () => {
  handleFileChange(null);
};

// 手动触发上传
const triggerUpload = () => {
  uploadRef.value?.handleClick();
};

// 获取当前文件
const getFile = () => {
  return uploadFile.value;
};

// 暴露方法
defineExpose({
  uploadFile,
  clearFile,
  triggerUpload,
  getFile,
});
</script>

<template>
  <div class="h-full w-full">
    <!-- 模板下载区域 -->
    <div
      class="mb-3 flex w-full items-center justify-between rounded-[calc(var(--radius)+6px)] border border-dashed border-gray-300 bg-gray-50 p-4 dark:bg-gray-800"
      v-if="showTemplateDownload"
    >
      <span class="text-muted-foreground mr-2">
        1. 下载导入模板，根据模板提示完善内容
      </span>
      <el-button type="primary" plain @click="handleDownloadTemplate">
        {{ templateDownloadText }}
      </el-button>
    </div>

    <!-- 文件上传区域 -->
    <div
      class="rounded-[calc(var(--radius)+6px)] border border-dashed border-gray-300 bg-gray-50 p-4 transition-all dark:bg-gray-800"
      :class="{ 'border-primary-500 bg-primary-50': isDragging || uploadFile }"
    >
      <div class="text-muted-foreground mb-4">
        {{ showTemplateDownload ? '2.' : '1.' }} 上传完善好的内容，{{
          uploadTip
        }}
      </div>
      <el-upload
        ref="uploadRef"
        drag
        :auto-upload="false"
        :accept="accept"
        :before-upload="beforeUpload"
        :limit="limit"
        :on-exceed="handleExceed"
        :on-change="handleUploadChange"
        :on-remove="handleRemove"
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">将文件拖入此处，<em>或点击上传</em></div>
      </el-upload>

      <!-- 当前文件状态显示 -->
      <div v-if="uploadFile" class="mt-3 text-sm text-green-600">
        已选择文件: {{ uploadFile.name }} ({{
          (uploadFile.size / 1024).toFixed(2)
        }}KB)
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss"></style>
