<script setup lang="ts">
import type {
  UploadInstance,
  UploadProps,
  UploadRawFile,
  UploadUserFile,
} from 'element-plus';

import { computed, ref } from 'vue';

import { Icon } from '@udp/component-ui';
import { useAppConfig } from '@udp/hooks';
import { useAccessStore } from '@udp/stores';
import { compressImageToBase64, imageToBase64 } from '@udp/utils';

import { ElMessage, genFileId } from 'element-plus';

interface Props {
  modelValue: string | undefined;
  action?: string;
  autoUpload?: boolean;
  compress?: boolean;
  limitSize?: number;
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  valueType?: 'base64' | 'url';
  onError?: UploadProps['onError'];
  onExceed?: UploadProps['onExceed'];
  accept?: string[];
  clearable?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  valueType: 'base64',
  action: '/api/common/upload/file',
  accept: () => ['image/png', 'image/jpg', 'image/jpeg'],
  autoUpload: false,
  compress: true,
  limitSize: 5,
  maxWidth: 500,
  maxHeight: 500,
  quality: 0.8,
  onExceed: () => {},
  onError: () => {},
  clearable: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();
const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD);

const uploadHeaders = computed(() => {
  return {
    satoken: useAccessStore().accessToken || '',
  };
});

const imageUrl = computed(() => {
  return props.modelValue || '';
});

const upload = ref<UploadInstance>();

const imgType = computed(() => {
  return props.accept.map((item) => item.split('/')[1]).join(', ');
});

const handleExceed: UploadProps['onExceed'] = (files) => {
  upload.value!.clearFiles();
  const file = files[0] as UploadRawFile;
  file.uid = genFileId();
  upload.value!.handleStart(file);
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

const handleChange = (file: UploadUserFile) => {
  // before-upload 钩子已经做了校验,这里不需要重复校验
  if (props.compress && props.valueType === 'base64') {
    compressImageToBase64(
      file.raw as File,
      props.maxWidth,
      props.maxHeight,
      props.quality,
    ).then((base64) => {
      console.log('handleChange', base64);
      emit('update:modelValue', base64);
    });
  } else if (props.valueType === 'base64') {
    imageToBase64(file.raw as File).then((base64) => {
      console.log('handleChange', base64);
      emit('update:modelValue', base64);
    });
  }
};

const handleSuccess = (response: any, file: any) => {
  try {
    const data = response.data;
    console.log('handleSuccess', data, file);
    emit('update:modelValue', `${data.fileUrl || ''}`);
  } catch (error) {
    console.error('handleSuccess', error);
  }
};

const handleClear = () => {
  emit('update:modelValue', '');
};
</script>

<template>
  <el-upload
    ref="upload"
    :action="`${apiURL}${action}`"
    :limit="1"
    list-type="picture-card"
    :headers="uploadHeaders"
    :data="{ source: 'minio' }"
    :on-exceed="handleExceed"
    :auto-upload="autoUpload"
    :show-file-list="false"
    :accept="accept.join(',')"
    :before-upload="beforeAvatarUpload"
    :on-change="handleChange"
    :on-success="handleSuccess"
  >
    <img v-if="imageUrl" :src="imageUrl" class="avatar" />
    <Icon v-else name="ep:plus" class="h-8 w-8" />
    <Icon
      v-if="imageUrl && clearable"
      name="ep:circle-close-filled"
      class="absolute right-1 top-1 h-4 w-4 text-gray-500 hover:text-gray-700"
      clickable
      @click="handleClear"
    />
    <template #tip>
      <div class="el-upload__tip text-muted-foreground text-xs">
        限制图片格式为{{ imgType }}，不得超过{{ limitSize }}MB
      </div>
    </template>
  </el-upload>
</template>

<style lang="scss" scoped>
:deep(.el-upload--picture-card) {
  position: relative;
  width: 90px !important;
  height: 90px !important;
  overflow: hidden;
  border-radius: var(--radius) !important;

  img {
    width: 100%;
    border-radius: var(--radius) !important;
  }
}
</style>
