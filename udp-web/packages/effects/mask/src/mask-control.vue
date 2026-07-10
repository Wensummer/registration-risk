<!--
  脱敏控制组件
  用于组件级别的脱敏控制，支持插槽内容脱敏
-->
<script lang="ts" setup>
import { computed } from 'vue';

import { useMask } from './use-mask';
import type { MaskOptions } from './types';

interface Props {
  /**
   * 需要脱敏的文本
   */
  text?: string | number;

  /**
   * 脱敏配置选项
   */
  options?: MaskOptions;
}

defineOptions({
  name: 'MaskControl',
});

const props = defineProps<Props>();

const { maskText } = useMask();

const maskedText = computed(() => {
  const text = props.text?.toString() || '';
  if (!text) return '';
  return maskText(text, props.options);
});
</script>

<template>
  <span :data-original-text="text">{{ maskedText }}</span>
</template>

