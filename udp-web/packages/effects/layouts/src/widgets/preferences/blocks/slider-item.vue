<script setup lang="ts">
import { useSlots } from 'vue';

import { CircleHelp } from '@udp/icons';

import { VbenTooltip } from '@udp-core/shadcn-ui';

defineOptions({
  name: 'PreferenceSliderItem',
});

withDefaults(defineProps<Props>(), {
  disabled: false,
  tip: '',
  min: 0,
  max: 100,
  step: 1,
  showStops: false,
  showTooltip: true,
  formatTooltip: (value: number) => `${value}`,
  marks: () => ({}),
});

interface Props {
  disabled?: boolean;
  tip?: string;
  min?: number;
  max?: number;
  step?: number;
  showStops?: boolean;
  showTooltip?: boolean;
  formatTooltip?: (value: number) => string;
  marks?: Record<number, string>;
}

const modelValue = defineModel<number>();

const slots = useSlots();
</script>

<template>
  <div
    :class="{
      'pointer-events-none opacity-50': disabled,
    }"
    class="my-1 flex w-full flex-col rounded-md px-2 py-2.5"
  >
    <div class="mb-3 flex items-center justify-between">
      <span class="flex items-center text-sm">
        <slot></slot>

        <VbenTooltip v-if="slots.tip || tip" side="bottom">
          <template #trigger>
            <CircleHelp class="ml-1 size-3 cursor-help" />
          </template>
          <slot name="tip">
            <template v-if="tip">
              <p v-for="(line, index) in tip.split('\n')" :key="index">
                {{ line }}
              </p>
            </template>
          </slot>
        </VbenTooltip>
      </span>
      <span v-if="$slots.value" class="text-xs opacity-60">
        <slot name="value" :value="modelValue">
          {{ formatTooltip(modelValue || 0) }}
        </slot>
      </span>
      <span v-else class="text-xs opacity-60">
        {{ formatTooltip(modelValue || 0) }}
      </span>
    </div>
    <div class="px-1">
      <el-slider
        v-model="modelValue"
        :disabled="disabled"
        :min="min"
        :max="max"
        :step="step"
        :show-stops="showStops"
        :show-tooltip="showTooltip"
        :format-tooltip="formatTooltip"
        :marks="marks"
        class="w-full"
      />
    </div>
  </div>
</template>

<style scoped>
:deep(.el-slider__runway) {
  @apply bg-border;
}

:deep(.el-slider__bar) {
  @apply bg-primary;
}

:deep(.el-slider__button) {
  @apply border-primary bg-background;
}

:deep(.el-slider__button:hover) {
  @apply border-primary/80;
}

:deep(.el-slider__stop) {
  @apply bg-border;
}

:deep(.el-slider__marks-text) {
  @apply text-muted-foreground text-xs;
}
</style>
