<script lang="ts" setup>
import type { MenuRecordRaw } from '@udp/types';

import type { MenuProps } from '@udp-core/menu-ui';

import { computed } from 'vue';

import { Menu } from '@udp-core/menu-ui';

interface Props extends MenuProps {
  menus?: MenuRecordRaw[];
}

const props = withDefaults(defineProps<Props>(), {
  accordion: true,
  groupSpecial: false,
  menus: () => [],
});

const emit = defineEmits<{
  open: [string, string[]];
  select: [string, string?];
}>();

// 2026年6月5日 fjl modify
// 2026年6月23日 fjl modify 默认展开「第一个有子菜单」的菜单，
// 并逐级向下继续展开其第一个有子菜单的子项，直到最后一级（叶子）
const defaultOpeneds = computed(() => {
  if (props.mode !== 'vertical' || !props.menus.length) return [];

  const paths: string[] = [];
  // 在当前层级找到第一个有子菜单的菜单，记录其 path 后递归进入它的 children，直到无子菜单
  const drillDown = (list: MenuRecordRaw[]) => {
    const firstWithChildren = list.find((menu) => menu.children?.length);
    if (!firstWithChildren?.children?.length) return;
    paths.push(firstWithChildren.path);
    drillDown(firstWithChildren.children);
  };
  drillDown(props.menus);
  return paths;
});

function handleMenuSelect(key: string) {
  emit('select', key, props.mode);
}

function handleMenuOpen(key: string, path: string[]) {
  emit('open', key, path);
}
</script>

<template>
  <Menu
    :accordion="accordion"
    :collapse="collapse"
    :collapse-show-title="collapseShowTitle"
    :default-active="defaultActive"
    :default-openeds="defaultOpeneds"
    :group-special="groupSpecial"
    :menus="menus"
    :mode="mode"
    :rounded="rounded"
    scroll-to-active
    :theme="theme"
    @open="handleMenuOpen"
    @select="handleMenuSelect"
  />
</template>
