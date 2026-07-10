<script setup lang="ts">
import type { UploadProps, UploadRawFile } from 'element-plus';

import { ref } from 'vue';

import { Icon } from '@udp/component-ui';

import { ElMessage, genFileId } from 'element-plus';

import { uploadFile as uploadFileApi } from '#/api';

interface Props {
  // 允许上传的文件类型
  accept?: string;
  // 上传文件大小限制（MB）
  maxSize?: number;
  // 上传提示文本
  uploadTip?: string;
  // 限制上传数量
  limit?: number;
  // 绑定的文件
  file?: string;
  // 显示上传提示
  showUploadTip?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  accept: '.apk',
  maxSize: 100,
  uploadTip: '仅允许导入apk格式文件',
  limit: 1,
  file: '',
  showUploadTip: true,
});

// 上传的文件
const uploadFile = ref<File | null>(null);

const fileChangeFlag = ref(false);

// 上传组件引用
const uploadRef = ref();

// 处理el-upload的文件变化事件
const handleUploadChange = (uploadInfo: any) => {
  // 从uploadInfo中获取原始文件对象
  if (uploadInfo && uploadInfo.raw) {
    handleFileChange(uploadInfo.raw);
  }
};

// 处理文件变更
const handleFileChange = (file: File | null) => {
  uploadFile.value = file;
  fileChangeFlag.value = true;
};

// 文件上传前的验证
const beforeUpload = (file: File) => {
  // 检查文件类型
  const isValidType = props.accept
    .split(',')
    .some((type) =>
      file.name.toLowerCase().endsWith(type.replace('.', '').toLowerCase()),
    );

  if (!isValidType) {
    ElMessage.error(`请上传${props.accept}格式的文件`);
    return false;
  }

  // 检查文件大小
  const isValidSize = file.size / 1024 / 1024 < props.maxSize;
  if (!isValidSize) {
    ElMessage.error(`文件大小不能超过${props.maxSize}MB`);
    return false;
  }

  // 文件验证通过，直接处理
  handleFileChange(file);

  // 验证通过但阻止自动上传，使用 Upload.LIST_IGNORE 或返回 Promise.reject()
  return Promise.reject('handled');
};

const handleExceed: UploadProps['onExceed'] = (files) => {
  uploadRef.value!.clearFiles();
  const file = files[0] as UploadRawFile;
  file.uid = genFileId();
  uploadRef.value!.handleStart(file);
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

const submit = async () => {
  try {
    if (!fileChangeFlag.value) {
      return props.file;
    }

    const formData = new FormData();
    formData.append('file', uploadFile.value!);
    formData.append('source', 'minio');
    const updateFileRes = await uploadFileApi(formData);
    if (updateFileRes) {
      console.log(updateFileRes, '上传安装包成功');
      fileChangeFlag.value = false;
      // fileUrl
      return updateFileRes.fileUrl;
    }
  } catch (error) {
    console.error(error, '上传安装包失败');
  }
};

// 暴露方法
defineExpose({
  uploadFile,
  clearFile,
  triggerUpload,
  getFile,
  submit,
});
</script>

<template>
  <!-- 文件上传区域 -->
  <div>
    <!-- 当前文件状态显示 -->
    <div
      v-if="uploadFile || file"
      class="mb-3 flex items-center gap-1 text-sm text-green-600"
    >
      <Icon name="material-symbols:apk-document-outline-rounded" :size="26" />
      {{ uploadFile?.name || file?.split('/').pop() || '' }}
    </div>
    <el-upload
      ref="uploadRef"
      :auto-upload="false"
      :show-file-list="false"
      :accept="accept"
      :before-upload="beforeUpload"
      :limit="limit"
      :on-exceed="handleExceed"
      :on-change="handleUploadChange"
    >
      <template #trigger>
        <el-button type="primary">
          {{ uploadFile ? '重新选择' : '选择文件' }}
        </el-button>
      </template>
      <template #tip></template>
    </el-upload>
  </div>
</template>

