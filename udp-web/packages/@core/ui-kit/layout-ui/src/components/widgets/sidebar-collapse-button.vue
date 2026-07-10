<script setup lang="ts">
import { ChevronsLeft, ChevronsRight } from '@udp-core/icons';

const collapsed = defineModel<boolean>('collapsed');

function handleCollapsed() {
  collapsed.value = !collapsed.value;
}
</script>

<template>
  <button
    type="button"
    :aria-label="collapsed ? '展开菜单' : '收起菜单'"
    :title="collapsed ? '展开菜单' : '收起菜单'"
    :class="{ 'translate-x-1': !collapsed }"
    class="flex-center border-border/70 bg-background/95 hover:border-primary/40 hover:text-primary hover:shadow-primary/15 text-foreground/55 group absolute bottom-3 right-2 z-10 size-7 cursor-pointer rounded-full border shadow-sm backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
    @click.stop="handleCollapsed"
  >
    <ChevronsRight
      v-if="collapsed"
      class="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
    />
    <ChevronsLeft
      v-else
      class="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
    />
  </button>
</template>
