<script setup lang="ts">
import type { MetricCardTone } from './types';

import { computed } from 'vue';

import { Icon } from '../../icon';

const props = withDefaults(
  defineProps<{
    description?: string;
    icon?: string;
    label?: string;
    title: string;
    tone?: MetricCardTone;
    value: number | string;
  }>(),
  {
    tone: 'blue',
  },
);

const toneClass = computed(() => {
  const map: Record<MetricCardTone, string> = {
    blue: 'border-t-blue-500 text-blue-600 bg-blue-50',
    green: 'border-t-emerald-500 text-emerald-600 bg-emerald-50',
    orange: 'border-t-amber-500 text-amber-600 bg-amber-50',
    purple: 'border-t-violet-500 text-violet-600 bg-violet-50',
    red: 'border-t-red-500 text-red-600 bg-red-50',
  };
  return map[props.tone];
});
</script>

<template>
  <div class="min-h-[118px] rounded-lg border border-border border-t-4 bg-background p-5" :class="toneClass">
    <div class="flex items-start justify-between gap-4">
      <div class="min-w-0">
        <div class="text-sm text-foreground/70">{{ title }}</div>
        <div class="mt-4 text-3xl font-semibold leading-none">{{ value }}</div>
        <div v-if="description || label" class="mt-3 flex items-center gap-2 text-xs text-foreground/60">
          <span v-if="description">{{ description }}</span>
          <span v-if="label" class="rounded-full bg-white/80 px-2 py-0.5" :class="toneClass">
            {{ label }}
          </span>
        </div>
      </div>
      <div v-if="icon" class="rounded-lg p-2" :class="toneClass">
        <Icon :name="icon" size="20" />
      </div>
    </div>
  </div>
</template>
