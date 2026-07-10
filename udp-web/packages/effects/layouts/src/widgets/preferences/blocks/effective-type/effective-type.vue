<script setup lang="ts">
import { MdiGlobe, MdiUser } from '@udp/icons';

const modelValue = defineModel({
  type: Number,
  default: 1,
});

const configTypeItems = [
  {
    label: '全局生效',
    value: 0,
    icon: MdiGlobe,
  },
  {
    label: '个人生效',
    value: 1,
    icon: MdiUser,
  },
];

function activeClass(value: number): string[] {
  return value === modelValue.value ? ['outline-box-active'] : [];
}
</script>

<template>
  <div class="flex w-full flex-wrap justify-start gap-4">
    <template v-for="item in configTypeItems" :key="item.value">
      <div
        class="flex cursor-pointer flex-col"
        @click="modelValue = item.value"
      >
        <div
          :class="activeClass(item.value)"
          class="outline-box flex-center py-2"
        >
          <component :is="item.icon" class="mx-9 size-5" />
        </div>
        <div class="text-muted-foreground mt-2 text-center text-xs">
          {{ item.label }}
        </div>
      </div>
    </template>
  </div>
</template>
