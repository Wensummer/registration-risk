<script setup lang="ts">
import type { TourPropsConfig } from './types';

import { ElTour, ElTourStep } from 'element-plus';

defineOptions({
  name: 'Tour',
});

withDefaults(defineProps<TourPropsConfig>(), {
  closeOnPressEscape: true,
  mask: true,
  placement: 'bottom',
  scrollIntoViewOptions: () => ({ block: 'center' }),
  showArrow: true,
  showClose: true,
  targetAreaClickable: false,
  type: 'primary',
  zIndex: 3000,
});

const emit = defineEmits<{
  change: [current: number];
  close: [current: number];
  finish: [];
}>();
const open = defineModel<boolean>({ default: false });
const current = defineModel<number>('current', { default: 0 });
</script>

<template>
  <ElTour
    v-model="open"
    v-model:current="current"
    :append-to="appendTo"
    :close-on-press-escape="closeOnPressEscape"
    :content-style="contentStyle"
    :gap="gap"
    :mask="mask"
    :placement="placement"
    :scroll-into-view-options="scrollIntoViewOptions"
    :show-arrow="showArrow"
    :show-close="showClose"
    :target-area-clickable="targetAreaClickable"
    :type="type"
    :z-index="zIndex"
    @change="emit('change', $event)"
    @close="emit('close', $event)"
    @finish="emit('finish')"
  >
    <ElTourStep
      v-for="(step, index) in steps"
      :key="step.key ?? index"
      v-bind="step"
    />
  </ElTour>
</template>
