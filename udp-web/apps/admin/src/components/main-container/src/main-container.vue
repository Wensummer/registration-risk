<script setup lang="ts">
import { Icon } from '@udp/component-ui'

defineProps<{
  title?: string;
  headerTitle?: string
  showBack?: boolean
  showHeader?: boolean
}>();

const emit = defineEmits(['back']);
</script>
<template>
  <div
    class="bg-background relative flex h-full w-full flex-col items-center overflow-hidden rounded-[var(--radius)] box-border"
  >
    <slot name="header">
      <div v-if="showHeader" class="w-full flex items-center gap-1 p-4 border-b">
        <template v-if="showBack">
          <el-button size="large" type="info" link @click="emit('back')">
            <Icon name="hx-line-built-in:arrow-left-s-line" />
            返回
          </el-button>
          <el-divider direction="vertical" />
        </template>
        <div class="text-lg font-bold">
          <slot name="header-title">{{ headerTitle }}</slot>
        </div>
      </div>
    </slot>
    <div class="w-full flex-1 overflow-hidden flex items-center">
      <slot name="side"></slot>
      <div class="flex h-full flex-1 flex-col overflow-hidden py-4">
        <slot name="title">
          <div v-if="title" class="w-full px-4 pb-4 text-xl font-bold">
            {{ title }}
          </div>
        </slot>
        <div class="flex w-full flex-1 flex-col overflow-y-hidden px-4 box-border">
          <slot name="search"></slot>
          <div class="flex w-full flex-1 flex-col overflow-y-hidden overflow-x-auto">
            <slot></slot>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

