<script lang="ts" setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import { useContentMaximize, useTabs } from '@udp/hooks';
import { preferences } from '@udp/preferences';
import { useTabbarStore } from '@udp/stores';

import { TabsToolMore, TabsToolScreen, TabsView } from '@udp-core/tabs-ui';

import { useTabbar } from './use-tabbar';

defineOptions({
  name: 'LayoutTabbar',
});

defineProps<{ showIcon?: boolean; theme?: string }>();

const route = useRoute();
const tabbarStore = useTabbarStore();
const { contentIsMaximize, toggleMaximize } = useContentMaximize();
const { unpinTab } = useTabs();

const {
  createContextMenus,
  currentActive,
  currentTabs,
  handleClick,
  handleClose,
} = useTabbar();

const menus = computed(() => {
  const tab = tabbarStore.getTabByKey(currentActive.value);
  const menus = createContextMenus(tab);
  return menus.map((item) => {
    return {
      ...item,
      label: item.text,
      value: item.key,
    };
  });
});

// 刷新后如果不保持tab状态，关闭其他tab
if (!preferences.tabbar.persist) {
  tabbarStore.closeOtherTabs(route);
}
</script>

<template>
  <TabsView
    :active="currentActive"
    :class="theme"
    :context-menus="createContextMenus"
    :draggable="preferences.tabbar.draggable"
    :show-icon="showIcon"
    :style-type="preferences.tabbar.styleType"
    :tabs="currentTabs"
    :wheelable="preferences.tabbar.wheelable"
    :middle-click-to-close="preferences.tabbar.middleClickToClose"
    @close="handleClose"
    @sort-tabs="tabbarStore.sortTabs"
    @unpin="unpinTab"
    @update:active="handleClick"
    :style="{
      paddingLeft:
        preferences.tabbar.styleType === 'card'
          ? `${preferences.app.contentPaddingLeft}px`
          : '0',
    }"
  />
  <div
    class="flex-center h-full"
    :class="{
      'gap-2': preferences.tabbar.styleType === 'card',
    }"
    :style="{
      paddingRight:
        preferences.tabbar.styleType === 'card'
          ? `${preferences.app.contentPaddingRight}px`
          : '0',
    }"
  >
    <TabsToolMore
      v-if="preferences.tabbar.showMore"
      :menus="menus"
      :style-type="preferences.tabbar.styleType"
    />
    <TabsToolScreen
      v-if="preferences.tabbar.showMaximize"
      :class="{
        'bg-background hover:bg-background hover:text-primary w-[36px] rounded-[var(--radius)] border-none':
          preferences.tabbar.styleType === 'card',
      }"
      :screen="contentIsMaximize"
      @change="toggleMaximize"
      @update:screen="toggleMaximize"
    />
  </div>
</template>
