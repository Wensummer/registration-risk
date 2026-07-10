<script setup lang="ts">
defineProps<{
  title?: string;
}>();
</script>

<template>
  <div class="flex min-h-[56px] w-full items-center justify-between gap-4 border-b bg-background px-4 py-3">
    <div class="flex min-w-0 items-center gap-2">
      <slot name="left">
        <span v-if="title" class="font-semibold">{{ title }}</span>
      </slot>
    </div>
    <div class="flex shrink-0 items-center gap-2">
      <slot name="right"></slot>
    </div>
  </div>
</template>
