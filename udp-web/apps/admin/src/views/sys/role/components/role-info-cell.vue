<script setup lang="ts">
import { Icon } from '@udp/component-ui';

defineProps<{
  roleName?: string;
}>();
</script>

<template>
  <div class="flex min-w-0 items-center gap-3">
    <div
      class="bg-primary/10 text-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
    >
      <Icon name="carbon:user-role" size="18" />
    </div>
    <div class="min-w-0">
      <div class="truncate font-medium">{{ roleName || '-' }}</div>
    </div>
  </div>
</template>
