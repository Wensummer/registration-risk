<script setup lang="ts">
import type { MenuRecordRaw } from '@udp-core/typings';

import type { MenuProps } from './types';

import { useForwardProps } from '@udp-core/composables';

import { Menu } from './components';
import SubMenu from './sub-menu.vue';

interface Props extends MenuProps {
  menus: MenuRecordRaw[];
}

defineOptions({
  name: 'MenuView',
});

const props = withDefaults(defineProps<Props>(), {
  collapse: false,
  groupSpecial: false,
});

const forward = useForwardProps(props);
</script>

<template>
  <Menu v-bind="forward">
    <template v-for="menu in menus" :key="menu.path">
      <SubMenu :menu="menu" :group-special="groupSpecial" />
    </template>
  </Menu>
</template>
