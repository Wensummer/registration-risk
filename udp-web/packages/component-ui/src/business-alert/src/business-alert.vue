<script setup lang="ts">
import type { BusinessAlertAction, BusinessAlertType } from './types';

import { computed } from 'vue';

import { Icon } from '../../icon';

const props = withDefaults(
  defineProps<{
    actions?: BusinessAlertAction[];
    description?: string;
    icon?: string;
    title?: string;
    type?: BusinessAlertType;
  }>(),
  {
    actions: () => [],
    type: 'info',
  },
);

const emit = defineEmits<{
  action: [action: BusinessAlertAction, index: number];
}>();

const typeClass = computed(() => {
  const map: Record<BusinessAlertType, string> = {
    danger: 'border-red-200 bg-red-50 text-red-600',
    info: 'border-blue-200 bg-blue-50 text-blue-600',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-600',
    warning: 'border-amber-200 bg-amber-50 text-amber-600',
  };
  return map[props.type];
});

const iconName = computed(() => {
  if (props.icon) return props.icon;
  const map: Record<BusinessAlertType, string> = {
    danger: 'hx-line-built-in:error-warning-line',
    info: 'hx-line-built-in:information-line',
    success: 'hx-line-built-in:checkbox-circle-line',
    warning: 'hx-line-built-in:time-line',
  };
  return map[props.type];
});
</script>

<template>
  <div
    class="flex min-h-[48px] w-full items-center justify-between rounded-lg border px-4 py-3"
    :class="typeClass"
  >
    <div class="flex min-w-0 items-center gap-3">
      <Icon :name="iconName" class="shrink-0" size="18" />
      <div class="min-w-0 text-sm">
        <span v-if="title" class="font-semibold">{{ title }}</span>
        <span v-if="description" class="ml-2">{{ description }}</span>
        <slot></slot>
      </div>
    </div>
    <div v-if="actions.length > 0" class="ml-4 flex shrink-0 items-center gap-2">
      <el-button
        v-for="(actionItem, index) in actions"
        :key="`${actionItem.label}-${index}`"
        :type="actionItem.type || (type === 'danger' ? 'danger' : 'primary')"
        size="small"
        @click="emit('action', actionItem, index)"
      >
        {{ actionItem.label }}
      </el-button>
    </div>
  </div>
</template>
