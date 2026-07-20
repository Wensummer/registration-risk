<script setup lang="ts">
defineProps<{
  description?: string;
  title: string;
}>();
</script>

<template>
  <div
    class="bg-background h-full w-full overflow-y-auto rounded-[var(--radius)] p-6"
  >
    <div
      class="flex w-full items-center justify-between border-b border-gray-200 pb-6"
      :class="{ 'mb-2': description }"
    >
      <span class="text-foreground text-md font-bold">{{ title }}</span>
      <slot name="title-right"></slot>
    </div>
    <slot></slot>
  </div>
</template>
