<script setup lang="ts">
import { computed } from 'vue';

import { Picture } from '@element-plus/icons-vue';

interface Props {
  src: string;                  // 图片地址
  previewList?: string[];       // 预览列表
  fit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';  // 适应方式
}

const props = withDefaults(defineProps<Props>(), {
  previewList: () => [],
  fit: 'cover',
});

// 预览列表，如果没有传入则使用当前图片
const previewSrcList = computed(() => {
  return props.previewList.length > 0 ? props.previewList : [props.src];
});
</script>

<template>
  <el-image
    :src="src"
    :preview-src-list="previewSrcList"
    :fit="fit"
    class="preview-image"
    :preview-teleported="true"
  >
    <template #error>
      <div class="image-slot">
        <el-icon :size="24">
          <Picture />
        </el-icon>
        <span class="text-xs mt-1">加载失败</span>
      </div>
    </template>
  </el-image>
</template>

<style scoped lang="scss">
.preview-image {
  display: block;
  width: 60px;
  height: 60px;
  cursor: pointer;
  border-radius: 4px;

  :deep(.el-image__inner) {
    width: 100%;
    height: 100%;
  }
}

.image-slot {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: var(--el-text-color-secondary);
  background: var(--el-fill-color-light);
}
</style>
