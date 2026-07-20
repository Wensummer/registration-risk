<script setup lang="ts">
const { title = undefined } = defineProps<{
  title?: string;
}>();
</script>
<template>
  <div
    class="bg-background relative flex h-full w-full items-center overflow-hidden rounded-[var(--radius)]"
  >
    <slot name="side"></slot>
    <div class="flex h-full flex-1 flex-col overflow-hidden py-4">
      <slot name="title">
        <div v-if="title" class="w-full px-4 pb-4 text-xl font-bold">
          {{ title }}
        </div>
      </slot>
      <div class="flex w-full flex-1 flex-col overflow-y-hidden px-4">
        <slot name="search"></slot>
        <div class="flex w-full flex-1 flex-col overflow-y-hidden">
          <slot></slot>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss"></style>
