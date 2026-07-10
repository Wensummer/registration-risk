<script setup lang="ts">
defineProps<{
  value?: number | string;
}>();
</script>

<template>
  <span
    class="inline-flex h-6 items-center rounded-md border px-2 text-xs font-medium"
    :class="
      Number(value) === 1
        ? 'border-amber-200 bg-amber-50 text-amber-600'
        : 'border-blue-200 bg-blue-50 text-blue-600'
    "
  >
    {{ Number(value) === 1 ? '系统角色' : '普通角色' }}
  </span>
</template>
