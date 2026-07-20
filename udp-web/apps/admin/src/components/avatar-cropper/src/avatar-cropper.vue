<script setup lang="ts">
import { ref, unref } from 'vue';

import { ImageCropping } from '@udp/component-ui';
import { useUpload } from '@udp/ui';

import { requestClient } from '#/api/request';

defineProps({
  url: {
    type: String,
    default: '',
  },
  cropBoxWidth: {
    type: Number,
    default: 200,
  },
  cropBoxHeight: {
    type: Number,
    default: 200,
  },
  boxWidth: {
    type: [Number, String],
    default: 425,
  },
  boxHeight: {
    type: [Number, String],
    default: 320,
  },
  showResult: {
    type: Boolean,
    default: true,
  },
  resultRadiusValue: {
    type: Number,
    default: 1,
  },
  action: {
    type: String,
    default: '',
  },
  autoUpload: {
    type: Boolean,
    default: false,
  },
});

const fileUrl = ref('');
const cropperRef = ref();

const { upload: uploadFileFn } = useUpload({
  requestFn: (url: any, data: any, config: any) => requestClient.post(url, data, config),
  accept: 'image/png,image/jpg,image/jpeg',
  maxSize: 5,
});

const getBase64 = () => {
  return unref(cropperRef)?.toBase64() ?? '';
};

const uploadCroppedImage = async () => {
  const file = await unref(cropperRef)?.toFile();
  if (file) {
    return await uploadFileFn(file);
  }
  return null;
};

const getUrl = async () => {
  try {
    const fileInfo = await uploadCroppedImage();
    return fileInfo?.fileUrl || '';
  } catch (error) {
    console.log(error);
    return '';
  }
};

const getImageId = async () => {
  try {
    const fileInfo = await uploadCroppedImage();
    return fileInfo?.id || '';
  } catch (error) {
    console.log(error);
    return '';
  }
};
defineExpose({
  getBase64,
  getUrl,
  getImageId,
});
</script>

<template>
  <div>
    <ImageCropping
      ref="cropperRef"
      :image-url="fileUrl || url"
      :crop-box-width="cropBoxWidth"
      :crop-box-height="cropBoxHeight"
      :box-width="boxWidth"
      :box-height="boxHeight"
      :show-result="showResult"
      :result-radius-value="resultRadiusValue"
    />
  </div>
</template>
