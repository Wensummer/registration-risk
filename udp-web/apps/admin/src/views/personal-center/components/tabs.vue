<script setup lang="ts">
import { Icon } from '@udp/component-ui';

interface Props {
  modelValue: string;
  tabs?: {
    description?: string;
    icon: string;
    label: string;
    value: string;
  }[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();
</script>
<template>
  <div class="h-full w-full overflow-y-auto p-4">
    <div
      class="mb-1 flex w-full cursor-pointer items-center gap-2 rounded-[var(--radius)] px-3 py-4"
      :class="{
        'bg-gray-200 dark:bg-gray-800': props.modelValue === tab.value,
      }"
      v-for="tab in props.tabs"
      :key="tab.value"
      @click="emit('update:modelValue', tab.value)"
    >
      <div
        class="rounded-full bg-gray-200 p-2.5 dark:bg-gray-700"
        :class="{
          '!bg-background dark:!bg-gray-700': props.modelValue === tab.value,
        }"
      >
        <Icon :name="tab.icon" />
      </div>
      <div class="h-full flex-1">
        <div class="text-foreground font-600 text-sm">{{ tab.label }}</div>
        <div class="text-muted-foreground font-400 mt-2 text-xs">
          {{ tab.description }}
        </div>
      </div>
    </div>
  </div>
</template>

