<script setup lang="ts">
import type { CSSProperties } from 'vue';

import type { TabsStyleType } from '@udp-core/typings';

import { computed } from 'vue';

interface Props {
  /**
   * 高度
   */
  height: number;
  /**
   * 样式类型
   */
  styleType: TabsStyleType;
}

const props = withDefaults(defineProps<Props>(), {});

const style = computed((): CSSProperties => {
  const { height } = props;
  return {
    height: `${height}px`,
  };
});
</script>

<template>
  <section
    :style="style"
    class="border-border bg-background flex w-full border-b transition-all"
    :class="{
      'bg-background-deep border-none': styleType === 'card',
    }"
  >
    <slot></slot>
  </section>
</template>
