<script setup lang="ts">
import type { BusinessPageTabItem } from './types';

withDefaults(
  defineProps<{
    items: BusinessPageTabItem[];
    modelValue?: number | string;
  }>(),
  {
    items: () => [],
  },
);

const emit = defineEmits<{
  change: [value: number | string, item: BusinessPageTabItem];
  'update:modelValue': [value: number | string];
}>();

const handleClick = (item: BusinessPageTabItem) => {
  if (item.disabled) return;
  emit('update:modelValue', item.value);
  emit('change', item.value, item);
};
</script>

<template>
  <div class="flex min-h-[40px] w-full items-center gap-1 border-b px-4">
    <button
      v-for="item in items"
      :key="item.value"
      class="relative flex h-10 items-center gap-2 px-4 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-45"
      :class="
        modelValue === item.value
          ? 'text-primary font-medium'
          : 'text-foreground/70 hover:text-primary'
      "
      :disabled="item.disabled"
      type="button"
      @click="handleClick(item)"
    >
      <span>{{ item.label }}</span>
      <span
        v-if="item.count !== undefined"
        class="rounded-full bg-[hsl(var(--primary)/0.1)] px-1.5 py-0.5 text-xs text-primary"
      >
        {{ item.count }}
      </span>
      <span
        v-if="modelValue === item.value"
        class="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-primary"
      ></span>
    </button>
  </div>
</template>
