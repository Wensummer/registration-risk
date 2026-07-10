<script setup lang="ts">
import type { MetricCardItem } from './types';

import MetricCard from './metric-card.vue';

withDefaults(
  defineProps<{
    items: MetricCardItem[];
  }>(),
  {
    items: () => [],
  },
);
</script>

<template>
  <div class="grid w-full grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
    <MetricCard
      v-for="item in items"
      :key="item.title"
      v-bind="item"
    />
  </div>
</template>
