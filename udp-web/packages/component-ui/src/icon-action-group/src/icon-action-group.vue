<script setup lang="ts">
import type { IconActionItem } from './types';

import { computed } from 'vue';

import { useAccess } from '@udp/access';

import { Icon } from '../../icon';

const props = withDefaults(
  defineProps<{
    actions: IconActionItem[];
    row?: any;
  }>(),
  {
    actions: () => [],
  },
);

const emit = defineEmits<{
  action: [action: IconActionItem, row: any];
}>();

const { hasAccessByCodes } = useAccess();

const isShown = (action: IconActionItem) => {
  if (action.access?.length && !hasAccessByCodes(action.access)) return false;
  if (typeof action.show === 'function') return action.show(props.row);
  return action.show !== false;
};

const isDisabled = (action: IconActionItem) => {
  if (typeof action.disabled === 'function') return action.disabled(props.row);
  return !!action.disabled;
};

const visibleActions = computed(() => props.actions.filter(isShown));

const handleClick = (action: IconActionItem) => {
  if (isDisabled(action)) return;
  action.onClick?.(props.row);
  emit('action', action, props.row);
};
</script>

<template>
  <div class="flex items-center gap-1">
    <el-tooltip
      v-for="action in visibleActions"
      :key="action.key"
      :content="action.label"
      placement="top"
    >
      <button
        class="flex h-7 w-7 items-center justify-center rounded-md text-foreground/60 transition-colors hover:bg-primary/10 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
        :class="{ 'hover:bg-red-50 hover:text-red-500': action.type === 'danger' }"
        :disabled="isDisabled(action)"
        type="button"
        @click="handleClick(action)"
      >
        <Icon :name="action.icon" size="16" />
      </button>
    </el-tooltip>
  </div>
</template>
