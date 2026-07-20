<script setup lang="ts">
import { computed, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Upload, Close, Document } from '@element-plus/icons-vue';
import { requestClient } from '#/api/request';
import { UdpUpload } from '@udp/ui';
import type { FileInfo } from '@udp/ui';

interface Props {
  modelValue: boolean;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'success'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const dialogVisible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

const uploadRef = ref<InstanceType<typeof UdpUpload>>();
const previewUrl = ref('');
const previewName = ref('');
const previewSize = ref('');
const hasFile = ref(false);
const previewIsImage = ref(false);

const requestFn = requestClient.post.bind(requestClient);

/** 文件选择变化 */
const handleFileChange = (file: File) => {
  previewIsImage.value = file.type.startsWith('image/');
  previewUrl.value = previewIsImage.value ? URL.createObjectURL(file) : '';
  previewName.value = file.name;
  previewSize.value = (file.size / 1024 / 1024).toFixed(2);
  hasFile.value = true;
};

/** 移除文件 */
const handleRemove = () => {
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value);
  }
  previewUrl.value = '';
  previewName.value = '';
  previewSize.value = '';
  hasFile.value = false;
  uploadRef.value?.clearFiles();
};

/** 上传文件 */
const handleUpload = async () => {
  if (!hasFile.value) {
    ElMessage.warning('请先选择要上传的文件');
    return;
  }

  try {
    const result = await uploadRef.value?.submit();
    if (result) {
      ElMessage.success('文件上传成功');
      dialogVisible.value = false;
      emit('success');
    }
  } catch (error) {
    console.error('上传失败:', error);
  }
};

/** 取消上传 */
const handleCancel = () => {
  dialogVisible.value = false;
};

/** 弹窗关闭时清空 */
const handleClosed = () => {
  handleRemove();
};
</script>

<template>
  <el-dialog
    v-model="dialogVisible"
    title="上传文件"
    width="500px"
    :close-on-click-modal="false"
    @closed="handleClosed"
  >
    <div class="upload-container">
      <UdpUpload
        ref="uploadRef"
        :request-fn="requestFn"
        :max-size="100"
        :auto-upload="false"
        draggable
        :max-count="1"
        :show-file-list="false"
        :show-success-message="false"
        @change="handleFileChange"
      >
        <el-icon class="upload-icon">
          <Upload />
        </el-icon>
        <div class="upload-text">
          <div class="upload-hint">拖拽文件到此处或点击上传</div>
          <div class="upload-tips">文件大小不超过 100MB</div>
        </div>
      </UdpUpload>

      <!-- 文件预览 -->
      <div v-if="hasFile" class="preview-card">
        <img
          v-if="previewIsImage"
          :src="previewUrl"
          class="preview-image"
          alt="预览"
        />
        <div v-else class="preview-file-icon">
          <el-icon :size="32"><Document /></el-icon>
        </div>
        <div class="preview-info">
          <span class="preview-name" :title="previewName">{{ previewName }}</span>
          <span class="preview-size">{{ previewSize }} MB</span>
        </div>
        <el-icon class="remove-icon" @click="handleRemove">
          <Close />
        </el-icon>
      </div>
    </div>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" :loading="uploadRef?.uploading" @click="handleUpload">
          确定
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.upload-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.upload-area {
  :deep(.el-upload-dragger) {
    padding: 40px 20px;
    background: var(--el-fill-color-blank);
    border: 2px dashed var(--el-border-color);
    border-radius: var(--el-border-radius-base);
    transition: all 0.3s;

    &:hover {
      border-color: var(--el-color-primary);
    }
  }
}

.upload-icon {
  margin-bottom: 16px;
  font-size: 48px;
  color: var(--el-text-color-secondary);
}

.upload-text {
  text-align: center;
}

.upload-hint {
  margin-bottom: 8px;
  font-size: 14px;
  color: var(--el-text-color-regular);
}

.upload-tips {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.preview-card {
  position: relative;
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 8px;
  background: var(--el-fill-color-light);
  border-radius: 6px;
}

.preview-image {
  flex-shrink: 0;
  width: 80px;
  height: 80px;
  object-fit: cover;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 4px;
}

.preview-file-icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  color: var(--el-text-color-secondary);
  background: var(--el-fill-color-light);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 4px;
}

.preview-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.preview-name {
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 14px;
  color: var(--el-text-color-regular);
  white-space: nowrap;
}

.preview-size {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.remove-icon {
  flex-shrink: 0;
  font-size: 16px;
  color: var(--el-text-color-secondary);
  cursor: pointer;

  &:hover {
    color: var(--el-color-danger);
  }
}
</style>
