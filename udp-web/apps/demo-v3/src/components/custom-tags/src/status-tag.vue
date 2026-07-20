<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  /**
   * 状态值，可以是数字或字符串
   * 1/正常: 正常
   * 0/禁用: 禁用
   */
  value: number | string;
  /**
   * 正常值
   */
  activeValue?: number | string;
  /**
   * 禁用值
   */
  inactiveValue?: number | string;
  /**
   * 正常文本
   */
  activeText?: string;
  /**
   * 禁用文本
   */
  inactiveText?: string;
  /**
   * 正常类型
   */
  activeType?: 'danger' | 'info' | 'primary' | 'success' | 'warning';
  /**
   * 禁用类型
   */
  inactiveType?: 'danger' | 'info' | 'primary' | 'success' | 'warning';
  /**
   * 标签大小
   */
  size?: 'default' | 'large' | 'small';
  /**
   * 是否显示小圆点
   */
  showDot?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  showDot: true,
  activeValue: 1,
  inactiveValue: 0,
  activeText: '已启用',
  inactiveText: '未启用 ',
  activeType: 'primary',
  inactiveType: 'info',
  size: 'default',
});

const isActive = computed(() => {
  return props.value === props.activeValue;
});

// 状态文本
const statusText = computed(() =>
  isActive.value ? props.activeText : props.inactiveText,
);

// 标签类型
const tagType = computed(() => {
  return isActive.value ? props.activeType : props.inactiveType;
});
</script>

<template>
  <div class="flex items-center">
    <div
      v-if="showDot"
      class="mr-2 h-[6px] w-[6px] rounded-full"
      :style="{
        backgroundColor: `var(--el-color-${tagType})`,
        color: `var(--el-color-${tagType})`,
      }"
    ></div>
    <span>{{ statusText }}</span>
  </div>
</template>

<style scoped>
.gender-icon {
  margin-right: 4px;
  vertical-align: middle;
}
</style>
