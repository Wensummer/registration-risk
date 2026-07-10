<script setup lang="ts">
import type { UploadFile } from 'element-plus';

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  unref,
  watch,
} from 'vue';

import { useDebounceFn } from '@vueuse/core';
import Cropper from 'cropperjs';
import { ElMessage } from 'element-plus';

import { Icon } from '../../icon';

import 'cropperjs/dist/cropper.min.css';

const props = defineProps({
  imageUrl: {
    type: String,
    default: '',
    required: true,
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
  showActions: {
    type: Boolean,
    default: true,
  },
});

const getBase64 = useDebounceFn(() => {
  imgBase64.value =
    unref(cropperRef)
      ?.getCroppedCanvas({
        fillColor: 'transparent',
      })
      ?.toDataURL('image/png', 1) ?? '';
}, 80);

const resetCropBox = () => {
  const containerData = unref(cropperRef)?.getContainerData();
  unref(cropperRef)?.setCropBoxData({
    width: props.cropBoxWidth,
    height: props.cropBoxHeight,
    left: (containerData?.width || 0) / 2 - 100,
    top: (containerData?.height || 0) / 2 - 100,
  });
  imgBase64.value =
    unref(cropperRef)
      ?.getCroppedCanvas({
        fillColor: 'transparent',
      })
      ?.toDataURL('image/png', 1) ?? '';
};

const getBoxStyle = computed(() => {
  return {
    width:
      typeof props.boxWidth === 'number'
        ? `${props.boxWidth}px`
        : props.boxWidth,
    height:
      typeof props.boxHeight === 'number'
        ? `${props.boxHeight}px`
        : props.boxHeight,
    backgroundColor: 'transparent',
  };
});

const getCropBoxStyle = computed(() => {
  return {
    width: `${props.cropBoxWidth}px`,
    height: `${props.cropBoxHeight}px`,
  };
});

// 获取对应的缩小倍数的宽高
const getScaleSize = (scale: number) => {
  return {
    width: `${props.cropBoxWidth * scale}px`,
    height: `${props.cropBoxHeight * scale}px`,
  };
};

const imgBase64 = ref('');
const imgRef = ref<HTMLImageElement>();
const cropperRef = ref<Cropper>();
const intiCropper = () => {
  if (!unref(imgRef)) return;
  const imgEl = unref(imgRef)!;
  cropperRef.value = new Cropper(imgEl, {
    aspectRatio:
      props.cropBoxWidth && props.cropBoxHeight
        ? props.cropBoxWidth / props.cropBoxHeight
        : 1,
    viewMode: 0,
    dragMode: 'move',
    // cropBoxResizable: false,
    // cropBoxMovable: false,
    toggleDragModeOnDblclick: false,
    checkCrossOrigin: true, // 启用跨域检查，避免 Canvas 污染
    background: false, // 禁用背景
    ready() {
      resetCropBox();
    },
    cropmove() {
      getBase64();
    },
    zoom() {
      getBase64();
    },
    crop() {
      getBase64();
    },
  });
};

const uploadChange = (uploadFile: UploadFile) => {
  // 判断是否是图片
  if (uploadFile?.raw?.type.indexOf('image') === -1) {
    ElMessage.error('请上传图片格式的文件');
    return;
  }
  if (!uploadFile.raw) return;
  // 获取图片的访问地址
  const url = URL.createObjectURL(uploadFile.raw);
  unref(cropperRef)?.replace(url);
};

const reset = () => {
  unref(cropperRef)?.reset();
};

const rotate = (deg: number) => {
  unref(cropperRef)?.rotate(deg);
};

const scaleX = ref(1);
const scaleY = ref(1);
const scale = (type: 'scaleX' | 'scaleY') => {
  if (type === 'scaleX') {
    scaleX.value = scaleX.value === 1 ? -1 : 1;
    unref(cropperRef)?.[type](unref(scaleX));
  } else {
    scaleY.value = scaleY.value === 1 ? -1 : 1;
    unref(cropperRef)?.[type](unref(scaleY));
  }
};

const zoom = (num: number) => {
  unref(cropperRef)?.zoom(num);
};

// 预览圆角控制，范围 0-1
const radiusValue = ref(props.resultRadiusValue);
const radiusStyle = computed(() => {
  // 计算最小边长度，确保圆角始终是圆形
  const minSide = Math.min(props.cropBoxWidth, props.cropBoxHeight);
  // 将半径值转换为像素，radiusValue范围是0-1
  const radiusPixel = (minSide / 2) * radiusValue.value;
  return {
    borderRadius: `${radiusPixel.toFixed(0)}px`,
  };
});
const formatRadiusTooltip = (val: number) => `${(val * 100).toFixed(0)}%`;

onMounted(() => {
  intiCropper();
});

watch(
  () => props.imageUrl,
  async (url) => {
    if (url) {
      unref(cropperRef)?.replace(url);
      await nextTick();
      resetCropBox();
    }
  },
);

onBeforeUnmount(() => {
  unref(cropperRef)?.destroy();
});

function toBase64() {
  return imgBase64.value;
}

function toFile() {
  return new Promise<File | null>((resolve, reject) => {
    const sourceCanvas = unref(cropperRef)?.getCroppedCanvas({
      fillColor: 'transparent',
    });
    if (!sourceCanvas) {
      reject(new Error('图片裁剪失败'));
      return;
    }

    // 使用toBlob导出，确保使用PNG格式保留透明通道
    sourceCanvas.toBlob(
      (blob: Blob | null) => {
        if (blob) {
          const file = new File([blob], 'cropped.png', {
            type: 'image/png',
          });
          resolve(file);
        } else {
          reject(new Error('图片导出失败'));
        }
      },
      'image/png',
      1, // 最高质量
    );
  });
}

defineExpose({
  cropperExpose: cropperRef,
  toBase64,
  toFile,
});
</script>

<template>
  <div
    :class="{
      'flex items-center': showResult,
    }"
  >
    <div>
      <div :style="getBoxStyle" class="flex items-center justify-center">
        <!-- 当没有图片时显示提示文案 -->
        <el-empty
          v-if="!imageUrl && !imgBase64"
          description="尚未选择图片文件"
        />
        <img
          v-show="imageUrl"
          ref="imgRef"
          :src="imageUrl"
          crossorigin="anonymous"
          class="block max-w-full bg-transparent"
          alt=""
          srcset=""
        />
      </div>
      <div v-if="showActions" class="mt-[10px] flex items-center">
        <div class="flex items-center">
          <el-tooltip content="选择文件" placement="bottom">
            <ElUpload
              action="''"
              accept="image/*"
              :auto-upload="false"
              :show-file-list="false"
              :on-change="uploadChange"
            >
              <el-button size="small" type="primary" class="mt-[2px]">
                <Icon name="ep:upload-filled" />
              </el-button>
            </ElUpload>
          </el-tooltip>
        </div>
        <div class="flex flex-1 items-center justify-end">
          <el-tooltip content="重置" placement="bottom">
            <el-button size="small" type="primary" @click="reset">
              <Icon name="ep:refresh" />
            </el-button>
          </el-tooltip>
          <el-tooltip content="逆时针旋转" placement="bottom">
            <el-button size="small" type="primary" @click="rotate(-45)">
              <Icon name="ant-design:rotate-left-outlined" />
            </el-button>
          </el-tooltip>
          <el-tooltip content="顺时针旋转" placement="bottom">
            <el-button size="small" type="primary" @click="rotate(45)">
              <Icon name="ant-design:rotate-right-outlined" />
            </el-button>
          </el-tooltip>
          <el-tooltip content="水平翻转" placement="bottom">
            <el-button size="small" type="primary" @click="scale('scaleX')">
              <Icon name="vaadin:arrows-long-h" />
            </el-button>
          </el-tooltip>
          <el-tooltip content="垂直翻转" placement="bottom">
            <el-button size="small" type="primary" @click="scale('scaleY')">
              <Icon name="vaadin:arrows-long-v" />
            </el-button>
          </el-tooltip>
          <el-tooltip content="放大" placement="bottom">
            <el-button size="small" type="primary" @click="zoom(0.1)">
              <Icon name="ant-design:zoom-in-outlined" />
            </el-button>
          </el-tooltip>
          <el-tooltip content="缩小" placement="bottom">
            <el-button size="small" type="primary" @click="zoom(-0.1)">
              <Icon name="ant-design:zoom-out-outlined" />
            </el-button>
          </el-tooltip>
        </div>
      </div>
    </div>
    <div
      v-if="imgBase64 && showResult"
      class="ml-[20px] flex w-full flex-col items-center justify-between"
    >
      <div>
        <div class="flex items-center justify-center">
          <img :src="imgBase64" :style="[getCropBoxStyle, radiusStyle]" />
        </div>
        <ElDivider />
        <div class="flex items-center justify-center">
          <img
            :src="imgBase64"
            class=""
            :style="[getScaleSize(0.2), radiusStyle]"
          />
          <img
            :src="imgBase64"
            class="ml-[20px]"
            :style="[getScaleSize(0.25), radiusStyle]"
          />
          <img
            :src="imgBase64"
            class="ml-[20px]"
            :style="[getScaleSize(0.3), radiusStyle]"
          />
          <img
            :src="imgBase64"
            class="ml-[20px]"
            :style="[getScaleSize(0.35), radiusStyle]"
          />
        </div>
      </div>
      <div class="mt-[20px] flex w-full items-center gap-[12px]">
        <span class="text-#323233 text-[14px]">圆角</span>
        <el-slider
          v-model="radiusValue"
          :min="0"
          :max="1"
          :step="0.01"
          :format-tooltip="formatRadiusTooltip"
          class="max-w-[240px] flex-1"
        />
        <span class="text-#646566 w-[60px] text-right text-[13px]">
          {{ formatRadiusTooltip(radiusValue) }}
        </span>
      </div>
    </div>
  </div>
</template>
