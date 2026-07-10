<script lang="ts" setup>
import type { CSSProperties } from 'vue';

import { computed, useSlots } from 'vue';

import { useRefresh } from '@udp/hooks';
import { RotateCw } from '@udp/icons';
import { preferences, usePreferences } from '@udp/preferences';
import { useAccessStore, useSystemStore, useUserStore } from '@udp/stores';

import { VbenFullScreen, VbenIconButton } from '@udp-core/shadcn-ui';

import {
  ApplicationSelect,
  GlobalSearch,
  LanguageToggle,
  PreferencesButton,
  ThemeToggle,
} from '../../widgets';

interface Props {
  /**
   * Logo 主题
   */
  theme?: string;
  headerActive?: string;
}

defineOptions({
  name: 'LayoutHeader',
});

withDefaults(defineProps<Props>(), {
  theme: 'light',
  headerActive: '',
});

const emit = defineEmits<{
  clearPreferencesAndLogout: [];
  menuSelect: [key: string, mode?: string];
  savePreferencesAndClose: [callback: () => void];
}>();

const REFERENCE_VALUE = 60;

const accessStore = useAccessStore();
const userStore = useUserStore();
const systemStore = useSystemStore();
const {
  globalSearchShortcutKey,
  isDark,
  preferencesButtonPosition,
  isHeaderNav,
} = usePreferences();
const slots = useSlots();
const { refresh } = useRefresh();

const topMenuTextStyle = computed(
  (): CSSProperties => ({
    color: isDark.value ? '#ffffff' : systemStore.topMenuTextColor || '#333333',
    fontFamily: systemStore.topMenuTextFont || 'Microsoft YaHei',
  }),
);

const rightSlots = computed(() => {
  const list = [{ index: REFERENCE_VALUE + 100, name: 'user-dropdown' }];
  if (preferences.widget.globalSearch) {
    list.push({
      index: REFERENCE_VALUE,
      name: 'global-search',
    });
  }

  console.log('呀，，现在是什么模式了》》》》', isHeaderNav.value);

  if (isHeaderNav.value) {
    list.push({
      index: REFERENCE_VALUE - 10,
      name: 'application-select',
    });
  }

  if (
    preferencesButtonPosition.value.header &&
    (systemStore.configType !== 0 || userStore.accountInfo?.type !== 2)
  ) {
    list.push({
      index: REFERENCE_VALUE + 10,
      name: 'preferences',
    });
  }
  if (preferences.widget.themeToggle) {
    list.push({
      index: REFERENCE_VALUE + 20,
      name: 'theme-toggle',
    });
  }
  if (preferences.widget.languageToggle) {
    list.push({
      index: REFERENCE_VALUE + 30,
      name: 'language-toggle',
    });
  }
  if (preferences.widget.fullscreen) {
    list.push({
      index: REFERENCE_VALUE + 40,
      name: 'fullscreen',
    });
  }
  if (preferences.widget.notification) {
    list.push({
      index: REFERENCE_VALUE + 50,
      name: 'notification',
    });
  }

  Object.keys(slots).forEach((key) => {
    const name = key.split('-');
    if (key.startsWith('header-right')) {
      list.push({ index: Number(name[2]), name: key });
    }
  });
  return list.sort((a, b) => a.index - b.index);
});

const leftSlots = computed(() => {
  const list: Array<{ index: number; name: string }> = [];

  if (preferences.widget.refresh) {
    list.push({
      index: 0,
      name: 'refresh',
    });
  }

  Object.keys(slots).forEach((key) => {
    const name = key.split('-');
    if (key.startsWith('header-left')) {
      list.push({ index: Number(name[2]), name: key });
    }
  });
  return list.sort((a, b) => a.index - b.index);
});

function clearPreferencesAndLogout() {
  emit('clearPreferencesAndLogout');
}
function savePreferencesAndClose(callback: () => void) {
  emit('savePreferencesAndClose', callback);
}

function onMenuSelect(key: string, mode?: string) {
  emit('menuSelect', key, mode);
}
</script>

<template>
  <template
    v-for="slot in leftSlots.filter((item) => item.index < REFERENCE_VALUE)"
    :key="slot.name"
  >
    <slot :name="slot.name">
      <template v-if="slot.name === 'refresh'">
        <VbenIconButton
          class="my-0 mr-1 rounded-full hover:bg-[color-mix(in_srgb,var(--top-menu-text-color),transparent_80%)]"
          @click="refresh"
        >
          <RotateCw class="size-4 text-[var(--top-menu-text-color)]" />
        </VbenIconButton>
      </template>
    </slot>
  </template>
  <div class="flex-center hidden lg:block">
    <slot name="breadcrumb"></slot>
  </div>
  <template
    v-for="slot in leftSlots.filter((item) => item.index > REFERENCE_VALUE)"
    :key="slot.name"
  >
    <slot :name="slot.name"></slot>
  </template>
  <div
    :class="`menu-align-${preferences.header.menuAlign}`"
    class="flex h-full min-w-0 flex-1 items-center"
  >
    <slot name="menu"></slot>
  </div>
  <div class="flex h-full min-w-0 flex-shrink-0 items-center">
    <template v-for="slot in rightSlots" :key="slot.name">
      <slot :name="slot.name">
        <template v-if="slot.name === 'application-select'">
          <ApplicationSelect
            :active="headerActive"
            :menus="accessStore.accessSystemNavs"
            :text-style="topMenuTextStyle"
            class="mr-1 sm:mr-4"
            @select="onMenuSelect"
          />
        </template>
        <template v-if="slot.name === 'global-search'">
          <GlobalSearch
            :enable-shortcut-key="globalSearchShortcutKey"
            :menus="accessStore.accessMenus"
            class="mr-1 sm:mr-4"
          />
        </template>

        <template v-else-if="slot.name === 'preferences'">
          <PreferencesButton
            class="mr-1"
            @clear-preferences-and-logout="clearPreferencesAndLogout"
            @save-preferences-and-close="savePreferencesAndClose"
          />
        </template>
        <template v-else-if="slot.name === 'theme-toggle'">
          <ThemeToggle class="mr-1 mt-[2px]" />
        </template>
        <template v-else-if="slot.name === 'language-toggle'">
          <LanguageToggle class="mr-1" />
        </template>
        <template v-else-if="slot.name === 'fullscreen'">
          <VbenFullScreen class="mr-1" />
        </template>
      </slot>
    </template>
  </div>
</template>
<style lang="scss" scoped>
.menu-align-start {
  --menu-align: start;
}

.menu-align-center {
  --menu-align: center;
}

.menu-align-end {
  --menu-align: end;
}
</style>
