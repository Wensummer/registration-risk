<script setup lang="ts">
import { computed } from 'vue';

defineOptions({
  name: 'PreferenceColorMode',
});

const BASE_FONT_SIZE = 16;
const INPUT_MAX_FONT_SIZE = 20;
const INPUT_MIN_FONT_SIZE = 13;
const SLIDER_MAX_FONT_SIZE = 20;
const SLIDER_MIN_FONT_SIZE = 12;

const modelValue = defineModel<number | undefined>('themeFontSize', {
  default: 1,
});

const marks = {
  12: '12px',
  14: '14px',
  16: '16px',
  18: '18px',
  20: '20px',
};

function normalizeFontSize(value?: number) {
  const fontSize = Number(value);
  if (!Number.isFinite(fontSize)) return BASE_FONT_SIZE;
  return Math.min(
    INPUT_MAX_FONT_SIZE,
    Math.max(INPUT_MIN_FONT_SIZE, Math.round(fontSize)),
  );
}

const fontSizePx = computed({
  get() {
    return normalizeFontSize((modelValue.value || 1) * BASE_FONT_SIZE);
  },
  set(value) {
    modelValue.value = normalizeFontSize(value) / BASE_FONT_SIZE;
  },
});
</script>

<template>
  <div class="flex w-full items-center gap-4 px-4">
    <el-slider
      v-model="fontSizePx"
      :step="1"
      show-stops
      :min="SLIDER_MIN_FONT_SIZE"
      :max="SLIDER_MAX_FONT_SIZE"
      :marks="marks"
      :format-tooltip="(value: number) => `${value}px`"
      class="min-w-0 flex-1"
    />
    <el-input-number
      v-model="fontSizePx"
      :min="INPUT_MIN_FONT_SIZE"
      :max="INPUT_MAX_FONT_SIZE"
      :step="1"
      controls-position="right"
      class="!w-[92px]"
    />
  </div>
</template>
