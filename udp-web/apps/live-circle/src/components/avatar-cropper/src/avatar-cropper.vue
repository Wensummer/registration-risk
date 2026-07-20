<script setup lang="ts">
import { ref, unref } from 'vue';

import { ImageCropping } from '@udp/component-ui';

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
});

const fileUrl = ref('');

const cropperRef = ref();

const getBase64 = () => {
  const base64 =
    unref(cropperRef)?.cropperExpose?.getCroppedCanvas()?.toDataURL() ?? '';
  return base64;
};

defineExpose({
  getBase64,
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
    />
  </div>
</template>
