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

import { ElMessage, genFileId } from 'element-plus';
import { Loading, Delete, ZoomIn, Download } from '@element-plus/icons-vue';
import { baseUrlFile, requestFile } from '#/api/request';

// 上传返回的数据类型
export interface UploadResult {
  id?: string;
  picId?: string;
  fileUrl: string;
  fileName?: string;
  fileSize?: number;
  annexNum?: string;
}

// 图片项类型
export interface ImageItem {
  url: string;
  fileUrl: string;
  annexNum?: string;
  id?: string;
  fileId?: string;
  fileName?: string;
  [key: string]: any;
}

interface Props {
  modelValue: string | undefined;
  fileList?: ImageItem[];
  action?: string;
  autoUpload?: boolean;
  compress?: boolean;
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
  accept?: string[];
  annexNum?: string;
  limit?: number;
  multiple?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  valueType: 'url',
  action: '/api/file/upload',
  uploadType: '06',
  disabled: false,
  showPreview: true,
  showDownload: true,
  accept: () => ['image/png', 'image/jpg', 'image/jpeg'],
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
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'update:fileList', value: ImageItem[]): void;
  (e: 'uploadSuccess', result: UploadResult): void;
  (e: 'remove', index?: number, item?: ImageItem): void;
}>();

// 内部维护的图片列表
const internalImageList = ref<ImageItem[]>([]);

// 解析 modelValue 为图片列表
const imageList = computed<ImageItem[]>(() => {
  if (props.fileList && props.fileList.length > 0) {
    return props.fileList.map((item) => ({
      ...item,
      url: item.url || (item.fileUrl?.startsWith('http') ? item.fileUrl : baseUrlFile + item.fileUrl),
      fileUrl: item.fileUrl?.startsWith('http') ? item.fileUrl.replace(baseUrlFile, '') : item.fileUrl,
    }));
  }

  if (internalImageList.value.length > 0) {
    return internalImageList.value;
  }

  if (!props.modelValue) return [];
  const urls = props.modelValue.split(',').filter(Boolean);
  return urls.map((url) => ({
    url: url.startsWith('http') ? url : baseUrlFile + url,
    fileUrl: url.startsWith('http') ? url.replace(baseUrlFile, '') : url,
  }));
});

// 是否是单图模式
const isSingleMode = computed(() => props.limit === 1 && !props.multiple);

const upload = ref<UploadInstance>();
const uploading = ref(false);
const dialogVisible = ref(false);
const dialogImageUrl = ref('');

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
    ElMessage.warning(`最多只能上传 ${props.limit} 张图片`);
    props.onExceed?.(files, []);
  }
};

const beforeAvatarUpload = (file: UploadRawFile) => {
  const isAccept = props.accept.includes(file.type);
  const isLt2M = file.size / 1024 / 1024 < props.limitSize;
  if (!isAccept) {
    ElMessage.error(`图片必须是 ${imgType.value} 格式!`);
  }
  if (!isLt2M) {
    ElMessage.error(`图片大小不能超过 ${props.limitSize}MB!`);
  }
  return isAccept && isLt2M;
};

// 上传图片到服务器
const uploadImage = async (file: File): Promise<UploadResult> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('annexNum', props.annexNum);
  formData.append('fileType', '1');

  const res: any = await requestFile.post(
    '/api/fileRelation/upload',
    formData,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );

  if (res) {
    return res as UploadResult;
  }
  throw new Error('上传失败');
};

const handleChange = async (file: UploadUserFile) => {
  if (!beforeAvatarUpload(file.raw as UploadRawFile)) {
    return;
  }

  if (props.valueType === 'base64') {
    if (props.compress) {
      const base64 = await compressImageToBase64(
        file.raw as File,
        props.maxWidth,
        props.maxHeight,
        props.quality,
      );
      if (isSingleMode.value) {
        emit('update:modelValue', base64);
      } else {
        const current = props.modelValue ? props.modelValue + ',' + base64 : base64;
        emit('update:modelValue', current);
      }
    } else {
      const base64 = await imageToBase64(file.raw as File);
      if (isSingleMode.value) {
        emit('update:modelValue', base64);
      } else {
        const current = props.modelValue ? props.modelValue + ',' + base64 : base64;
        emit('update:modelValue', current);
      }
    }
  } else if (props.valueType === 'url') {
    uploading.value = true;
    try {
      const result = await uploadImage(file.raw as File);
      const fullUrl = baseUrlFile + result.fileUrl;

      const imageItem: ImageItem = {
        url: fullUrl,
        fileUrl: result.fileUrl,
        annexNum: result.annexNum,
        id: result.id || result.picId,
        fileName: result.fileName,
      };

      if (isSingleMode.value) {
        internalImageList.value = [imageItem];
        emit('update:modelValue', fullUrl);
        emit('update:fileList', [imageItem]);
      } else {
        internalImageList.value = [...internalImageList.value, imageItem];
        const current = props.modelValue ? props.modelValue + ',' + fullUrl : fullUrl;
        emit('update:modelValue', current);
        emit('update:fileList', internalImageList.value);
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

// 预览图片
const handlePreview = (index: number) => {
  const item = imageList.value[index];
  if (item) {
    dialogImageUrl.value = item.url;
    dialogVisible.value = true;
  }
};

// 下载图片
const handleDownload = (index: number) => {
  const item = imageList.value[index];
  if (item?.url) {
    window.open(item.url, '_blank');
  } else {
    ElMessage.error('下载失败');
  }
};

// 删除图片
const handleRemove = async (index: number) => {
  const item = imageList.value[index];
  if (!item) return;

  try {
    const deleteId = item.id || item.fileId || item.annexNum;
    if (deleteId) {
      await requestFile.post(
        `/api/fileRelation/delete/${deleteId}`,
      );
      ElMessage.success('删除成功');
    }

    const newInternalList = internalImageList.value.filter((_, i) => i !== index);
    internalImageList.value = newInternalList;

    const newList = [...imageList.value];
    newList.splice(index, 1);
    const newValue = newList.map((img) => img.fileUrl).join(',');
    emit('update:modelValue', newValue);
    emit('update:fileList', newInternalList);
    emit('remove', index, item);
  } catch (error) {
    console.error('删除文件失败:', error);
    ElMessage.error('删除失败');
  }
};

// 是否显示上传按钮
const showUploadBtn = computed(() => {
  if (props.disabled) return false;
  if (isSingleMode.value) return imageList.value.length === 0;
  return imageList.value.length < props.limit;
});
</script>

<template>
  <div class="upload-img-container">
    <el-upload
      ref="upload"
      :action="action"
      :limit="limit"
      list-type="picture-card"
      :on-exceed="handleExceed"
      :auto-upload="autoUpload"
      :show-file-list="false"
      :before-upload="beforeAvatarUpload"
      :on-change="handleChange"
      :disabled="uploading || disabled"
      :multiple="multiple"
      class="upload-img-wrapper"
      :class="{ 'hide-upload-card': !showUploadBtn }"
    >
      <el-icon v-if="uploading" class="is-loading"><Loading /></el-icon>
      <Icon v-else name="ep:plus" class="h-8 w-8" />
    </el-upload>

    <!-- 图片列表 -->
    <div
      v-for="(item, index) in imageList"
      :key="index"
      class="img-preview-box upload-img-wrapper"
    >
      <img :src="item.url" class="avatar" />
      <div v-if="!disabled" class="img-actions">
        <span v-if="showPreview" class="action-item" title="预览" @click.stop="handlePreview(index)">
          <el-icon size="16"><ZoomIn /></el-icon>
        </span>
        <span v-if="showDownload" class="action-item" title="下载" @click.stop="handleDownload(index)">
          <el-icon size="16"><Download /></el-icon>
        </span>
        <span class="action-item" title="删除" @click.stop="handleRemove(index)">
          <el-icon size="16"><Delete /></el-icon>
        </span>
      </div>
    </div>

    <div v-if="!disabled" class="el-upload__tip text-muted-foreground text-xs">
      限制图片格式为{{ imgType }}，不得超过{{ limitSize }}MB<template v-if="!isSingleMode">，最多{{ limit }}张</template>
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
.upload-img-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: flex-start;
  flex-direction: column;
}

.upload-img-wrapper {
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
</style>
