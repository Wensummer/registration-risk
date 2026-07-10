<script lang="ts" setup>
import type { CSSProperties, SetupContext } from 'vue';

import type { MenuRecordRaw } from '@udp/types';

import { computed, useSlots, watch } from 'vue';
import { useRoute } from 'vue-router';

import { useRefresh } from '@udp/hooks';
import { $t, i18n } from '@udp/locales';
import {
  preferences,
  updatePreferences,
  usePreferences,
} from '@udp/preferences';
import { useAccessStore, useSystemStore, useUserStore } from '@udp/stores';
import { cloneDeep, mapTree } from '@udp/utils';

import { VbenAdminLayout } from '@udp-core/layout-ui';
import { VbenBackTop, VbenLogo } from '@udp-core/shadcn-ui';

import { Breadcrumb, CheckUpdates, Preferences } from '../widgets';
import { LayoutContent, LayoutContentSpinner } from './content';
import { Copyright } from './copyright';
import { LayoutFooter } from './footer';
import { LayoutHeader } from './header';
import {
  LayoutExtraMenu,
  LayoutMenu,
  LayoutMixedMenu,
  useExtraMenu,
  useMixedMenu,
} from './menu';
import { LayoutTabbar } from './tabbar';

defineOptions({ name: 'BasicLayout' });

const emit = defineEmits<{
  beforeMenuSelect: [
    { cb: (key: string, mode?: string) => void; key: string; mode?: string },
  ];
  clearPreferencesAndLogout: [];
  clickLogo: [];
  savePreferencesAndClose: [callback: () => void];
}>();

const {
  isDark,
  isHeaderNav,
  isMixedNav,
  isMobile,
  isSideMixedNav,
  isHeaderMixedNav,
  isHeaderSidebarNav,
  layout,
  preferencesButtonPosition,
  sidebarCollapsed,
  theme,
} = usePreferences();

const accessStore = useAccessStore();
const { refresh } = useRefresh();

const userStore = useUserStore();
const systemStore = useSystemStore();

const sidebarTheme = computed(() => {
  const dark = isDark.value || preferences.theme.semiDarkSidebar;
  return dark ? 'dark' : 'light';
});

const headerTheme = computed(() => {
  const dark = isDark.value || preferences.theme.semiDarkHeader;
  return dark ? 'dark' : 'light';
});

const logoClass = computed(() => {
  const { collapsedShowTitle } = preferences.sidebar;
  const classes: string[] = [];

  if (collapsedShowTitle && sidebarCollapsed.value && !isMixedNav.value) {
    classes.push('mx-auto');
  }

  if (isSideMixedNav.value) {
    classes.push('flex-center');
  }

  return classes.join(' ');
});

const isMenuRounded = computed(() => {
  return preferences.navigation.styleType === 'rounded';
});

const logoCollapsed = computed(() => {
  if (isMobile.value && sidebarCollapsed.value) {
    return true;
  }
  if (
    isHeaderNav.value ||
    isMixedNav.value ||
    isHeaderSidebarNav.value ||
    isHeaderMixedNav.value
  ) {
    return false;
  }
  return sidebarCollapsed.value || isSideMixedNav.value;
});

const showHeaderNav = computed(() => {
  return (
    !isMobile.value &&
    !isHeaderSidebarNav.value &&
    (isHeaderNav.value ||
      (preferences.header.hasSystemNav &&
        accessStore.accessSystemNavs?.length > 0))
  );
});

const showParentLogo = computed(() => {
  if (isMobile.value) {
    return false;
  }
  if (
    isHeaderNav.value ||
    isMixedNav.value ||
    isHeaderSidebarNav.value ||
    isHeaderMixedNav.value
  ) {
    return true;
  }
  return false;
});

const logoSize = computed(() => {
  if (isMobile.value) {
    return 32;
  }
  return Math.min(preferences.header.height * 0.8, 56);
});

const showSettingFixed = computed(() => {
  return (
    preferencesButtonPosition.value.fixed &&
    (userStore.accountInfo?.type !== 2 || systemStore.configType !== 0)
  );
});

watch(preferences.sidebar.collapsed, (val) => {
  console.log('preferences.sidebar.collapsed', val);
});

const headerMenuStyle = computed(
  (): CSSProperties => ({
    '--top-menu-text-color': isDark.value
      ? '#ffffff'
      : systemStore.topMenuTextColor || '#333333',
    '--top-menu-text-font-family':
      systemStore.topMenuTextFont || 'Microsoft YaHei',
  }),
);

const getMenuColor = (darkVal: string, lightVal?: string, fallback = '') =>
  isDark.value ? darkVal : lightVal || fallback;

const sidebarMenuStyle = computed((): CSSProperties => {
  const defaultActiveColor = getMenuColor(
    'hsl(var(--accent-foreground))',
    systemStore.sideMenuActiveTextColor,
    'hsl(var(--primary))',
  );
  const defaultActiveBg = getMenuColor(
    'hsl(var(--accent))',
    systemStore.sideMenuActiveBgColor,
    'hsl(var(--primary) / 8%)',
  );
  const textColor = getMenuColor(
    '#ffffff',
    systemStore.sideMenuTextColor,
    '#333333',
  );

  const style: CSSProperties = {
    '--menu-item-color': textColor,
    '--menu-item-icon-color': textColor,
    '--menu-collapsed-icon-color': textColor,
    '--menu-submenu-active-color': defaultActiveColor,
    '--menu-submenu-active-background-color': 'transparent',
    '--top-menu-text-color': textColor,
    '--top-menu-text-font-family':
      systemStore.sideMenuTextFont || 'Microsoft YaHei',
    '--menu-item-active-color': defaultActiveColor,
    '--menu-item-active-background-color': defaultActiveBg,
    '--menu-item-hover-color': defaultActiveColor,
    '--menu-item-hover-background-color': defaultActiveBg,
    '--menu-submenu-hover-color': defaultActiveColor,
    '--menu-submenu-hover-background-color': defaultActiveBg,
    '--menu-active-default-color': defaultActiveColor,
    '--menu-active-default-bg': defaultActiveBg,
    backgroundColor: getMenuColor(
      'hsl(var(--sidebar))',
      systemStore.sideMenuBackgroundColor,
      'transparent',
    ),
    // 2026年6月3日 fjl modify 移除无效的条件表达式

  };

  if (!isDark.value && systemStore.sideMenuActiveConfigs?.length) {
    for (const cfg of systemStore.sideMenuActiveConfigs) {
      if (cfg.menuLevel) {
        const textColor = cfg.textColor || defaultActiveColor;
        const bgColor = cfg.backgroundColor || defaultActiveBg;
        (style as any)[`--menu-active-color-level-${cfg.menuLevel}`] =
          textColor;
        (style as any)[`--menu-active-bg-level-${cfg.menuLevel}`] = bgColor;
      }
    }
  }

  return style;
});

const sidebarBackgroundColor = computed(() => {
  return isDark.value
    ? 'hsl(var(--sidebar))'
    : systemStore.sideMenuBackgroundColor || '#ffffff';
});

const sidebarBackgroundImage = computed(() => {
  return isDark.value ? '' : systemStore.sideMenuBackgroundImage || '';
});

const logoTextColor = computed(() => {
  return isDark.value ? '#ffffff' : systemStore.logoTextColor;
});

const sideExtraLogoTextColor = computed(() => {
  return isDark.value ? '#ffffff' : preferences.logo.textColor;
});

const onMenuSelect = (key: string, mode?: string) => {
  emit('beforeMenuSelect', { key, mode, cb: handleMenuSelect });
};

const {
  handleMenuSelect,
  handleMenuOpen,
  headerActive,
  appActive,
  headerMenus,
  sidebarActive,
  sidebarMenus,
  mixHeaderMenus,
  sidebarVisible,
} = useMixedMenu();

// 2026年7月1日 fjl modify 指定应用内容区顶满（去除外层默认 padding）
// 配合 access.ts 给路由 meta 打 hideContentPadding 标记
const route = useRoute();
const hideContentPadding = computed(
  () => route.meta?.hideContentPadding as boolean,
);

// 2026年7月3日 被外层 iframe 嵌入且当前子应用为 sjcz-v3 时，隐藏顶部头部、标签栏与左侧菜单，
// 让 ai-agent 的工单缩略图 / 详情弹窗只展示 sjcz-v3 表单本身，不带门户外壳。
// 仅在 iframe 内生效，门户自身正常使用（window.top === window.self）完全不受影响。
const EMBEDDED_HIDE_CHROME_APP_CODES = ['sjcz-v3'];
const isEmbeddedMicroApp = computed(() => {
  if (typeof window === 'undefined') return false;
  if (window.top === window.self) return false; // 非嵌入，门户自身正常显示
  const appCode = route.meta?.appCode as string | undefined;
  if (appCode && EMBEDDED_HIDE_CHROME_APP_CODES.includes(appCode)) return true;
  // 路由 meta 尚未注入时，按路径前缀 / 地址栏 hash 同步兜底，避免初次加载闪一下外壳
  const pathOk =
    typeof route.path === 'string' &&
    EMBEDDED_HIDE_CHROME_APP_CODES.some((c) => route.path.startsWith(`/${c}`));
  if (pathOk) return true;
  const hash = typeof window !== 'undefined' ? window.location.hash || '' : '';
  return EMBEDDED_HIDE_CHROME_APP_CODES.some((c) => hash.includes(`/${c}`));
});

// 复合 preferences 与嵌入态：嵌入 sjcz-v3 时强制隐藏头部/侧栏/标签栏
const headerHidden = computed(
  () => preferences.header.hidden || isEmbeddedMicroApp.value,
);
const sidebarHidden = computed(
  () => preferences.sidebar.hidden || isEmbeddedMicroApp.value,
);
const tabbarEnabled = computed(
  () => preferences.tabbar.enable && !isEmbeddedMicroApp.value,
);

// 侧边多列菜单
const {
  extraActiveMenu,
  extraMenus,
  handleDefaultSelect,
  handleMenuMouseEnter,
  handleMixedMenuSelect,
  handleSideMouseLeave,
  sidebarExtraVisible,
} = useExtraMenu(mixHeaderMenus);

/**
 * 包装菜单，翻译菜单名称
 * @param menus 原始菜单数据
 * @param deep 是否深度包装。对于双列布局，只需要包装第一层，因为更深层的数据会在扩展菜单中重新包装
 */
function wrapperMenus(menus: MenuRecordRaw[], deep: boolean = true) {
  return deep
    ? mapTree(menus, (item) => {
        return { ...cloneDeep(item), name: $t(item.name) };
      })
    : menus.map((item) => {
        return { ...cloneDeep(item), name: $t(item.name) };
      });
}

function toggleSidebar() {
  updatePreferences({
    sidebar: {
      hidden: !preferences.sidebar.hidden,
    },
  });
}

function clearPreferencesAndLogout() {
  emit('clearPreferencesAndLogout');
}

function savePreferencesAndClose(callback: () => void) {
  emit('savePreferencesAndClose', callback);
}

function clickLogo() {
  emit('clickLogo');
}

watch(
  () => preferences.app.layout,
  async (val) => {
    if (val === 'sidebar-mixed-nav' && preferences.sidebar.hidden) {
      updatePreferences({
        sidebar: {
          hidden: false,
        },
      });
    }
  },
);

// 语言更新后，刷新页面
// i18n.global.locale会在preference.app.locale变更之后才会更新，因此watchpreference.app.locale是不合适的，刷新页面时可能语言配置尚未完全加载完成
watch(i18n.global.locale, refresh, { flush: 'post' });

const slots: SetupContext['slots'] = useSlots();
const headerSlots = computed(() => {
  return Object.keys(slots).filter((key) => key.startsWith('header-'));
});
</script>

<template>
  <VbenAdminLayout
    :top-avatar="systemStore.topAvatar"
    v-model:sidebar-extra-visible="sidebarExtraVisible"
    :breadcrumb-enable="preferences.breadcrumb.enable"
    :content-compact="preferences.app.contentCompact"
    :content-compact-width="preferences.app.contentCompactWidth"
    :content-padding="hideContentPadding ? 0 : preferences.app.contentPadding"
    :content-padding-bottom="hideContentPadding ? 0 : preferences.app.contentPaddingBottom"
    :content-padding-left="hideContentPadding ? 0 : preferences.app.contentPaddingLeft"
    :content-padding-right="hideContentPadding ? 0 : preferences.app.contentPaddingRight"
    :content-padding-top="hideContentPadding ? 0 : preferences.app.contentPaddingTop"
    :footer-enable="preferences.footer.enable"
    :footer-fixed="preferences.footer.fixed"
    :footer-height="preferences.footer.height"
    :header-height="preferences.header.height"
    :header-hidden="headerHidden"
    :header-mode="preferences.header.mode"
    :header-theme="headerTheme"
    :header-toggle-sidebar-button="preferences.widget.sidebarToggle"
    :header-visible="preferences.header.enable"
    :is-mobile="preferences.app.isMobile"
    :layout="layout"
    :sidebar-collapse="preferences.sidebar.collapsed"
    :sidebar-collapse-show-title="preferences.sidebar.collapsedShowTitle"
    :sidebar-enable="sidebarVisible"
    :sidebar-collapsed-button="preferences.sidebar.collapsedButton"
    :sidebar-fixed-button="preferences.sidebar.fixedButton"
    :sidebar-expand-on-hover="preferences.sidebar.expandOnHover"
    :sidebar-extra-collapse="preferences.sidebar.extraCollapse"
    :sidebar-extra-collapsed-width="preferences.sidebar.extraCollapsedWidth"
    :sidebar-hidden="sidebarHidden"
    :sidebar-background-color="sidebarBackgroundColor"
    :sidebar-background-image="sidebarBackgroundImage"
    :sidebar-mixed-width="preferences.sidebar.mixedWidth"
    :sidebar-theme="sidebarTheme"
    :sidebar-width="preferences.sidebar.width"
    :side-collapse-width="preferences.sidebar.collapseWidth"
    :tabbar-enable="tabbarEnabled"
    :tabbar-height="preferences.tabbar.height"
    :tabbar-style-type="preferences.tabbar.styleType"
    :z-index="preferences.app.zIndex"
    @side-mouse-leave="handleSideMouseLeave"
    @toggle-sidebar="toggleSidebar"
    @update:sidebar-collapse="
      (value: boolean) => updatePreferences({ sidebar: { collapsed: value } })
    "
    @update:sidebar-enable="
      (value: boolean) => updatePreferences({ sidebar: { enable: value } })
    "
    @update:sidebar-expand-on-hover="
      (value: boolean) =>
        updatePreferences({ sidebar: { expandOnHover: value } })
    "
    @update:sidebar-extra-collapse="
      (value: boolean) =>
        updatePreferences({ sidebar: { extraCollapse: value } })
    "
    :style="headerMenuStyle"
  >
    <!-- logo -->
    <template #logo>
      <div class="flex items-center">
        <img
          v-if="showParentLogo"
          :src="systemStore.parentLogo"
          :style="{ height: `${logoSize}px` }"
          class="py-2 dark:brightness-200"
        />
        <VbenLogo
          v-if="preferences.logo.enable"
          :class="logoClass"
          :collapsed="logoCollapsed"
          :src="systemStore.systemLogo"
          :logo-size="logoSize"
          :text="systemStore.systemName"
          :theme="showHeaderNav ? headerTheme : theme"
          :text-color="logoTextColor"
          :text-size="systemStore.logoTextSize || 22"
          :text-font="systemStore.logoTextFont"
          @click="clickLogo"
        >
          <template v-if="$slots['logo-text']" #text>
            <slot name="logo-text"></slot>
          </template>
        </VbenLogo>
      </div>
    </template>
    <!-- 头部区域 -->
    <template #header>
      <LayoutHeader
        :theme="theme"
        :header-active="appActive"
        @clear-preferences-and-logout="clearPreferencesAndLogout"
        @save-preferences-and-close="savePreferencesAndClose"
        @menu-select="onMenuSelect"
      >
        <template v-if="showHeaderNav" #menu>
          <LayoutMenu
            :default-active="headerActive"
            :menus="wrapperMenus(headerMenus)"
            :rounded="isMenuRounded"
            :theme="headerTheme"
            class="w-full"
            :style="headerMenuStyle"
            mode="horizontal"
            @select="onMenuSelect"
          />
        </template>
        <template #user-dropdown>
          <slot name="user-dropdown"></slot>
        </template>
        <template #notification>
          <slot name="notification"></slot>
        </template>
        <template v-for="item in headerSlots" #[item]>
          <slot :name="item"></slot>
        </template>
      </LayoutHeader>
    </template>
    <!-- 侧边菜单区域 -->
    <template #menu>
      <LayoutMenu
        :accordion="preferences.navigation.accordion"
        :collapse="preferences.sidebar.collapsed"
        :collapse-show-title="false"
        :default-active="sidebarActive"
        :menus="wrapperMenus(sidebarMenus)"
        :rounded="isMenuRounded"
        :theme="sidebarTheme"
        :group-special="isMixedNav"
        :style="sidebarMenuStyle"
        mode="vertical"
        @open="handleMenuOpen"
        @select="onMenuSelect"
      />
    </template>
    <template #mixed-menu>
      <LayoutMixedMenu
        :active-path="extraActiveMenu"
        :menus="wrapperMenus(mixHeaderMenus, false)"
        :rounded="isMenuRounded"
        :theme="sidebarTheme"
        :style="sidebarMenuStyle"
        @default-select="handleDefaultSelect"
        @enter="handleMenuMouseEnter"
        @select="handleMixedMenuSelect"
      />
    </template>
    <!-- 侧边额外区域 -->
    <template #side-extra>
      <LayoutExtraMenu
        :accordion="preferences.navigation.accordion"
        :collapse="preferences.sidebar.extraCollapse"
        :menus="wrapperMenus(extraMenus)"
        :rounded="isMenuRounded"
        :theme="sidebarTheme"
        :style="sidebarMenuStyle"
      />
    </template>
    <template #side-extra-title>
      <VbenLogo
        v-if="preferences.logo.enable"
        :text="preferences.app.name"
        :theme="theme"
        :text-color="sideExtraLogoTextColor"
        :text-size="preferences.logo.textSize"
        :text-font="preferences.logo.textFont"
      >
        <template v-if="$slots['logo-text']" #text>
          <slot name="logo-text"></slot>
        </template>
      </VbenLogo>
    </template>

    <template #tabbar>
      <LayoutTabbar
        v-if="preferences.tabbar.enable"
        :show-icon="preferences.tabbar.showIcon"
        :theme="theme"
      />
      <Breadcrumb
        v-if="preferences.breadcrumb.enable"
        :hide-when-only-one="preferences.breadcrumb.hideOnlyOne"
        :show-home="preferences.breadcrumb.showHome"
        :show-icon="preferences.breadcrumb.showIcon"
        :type="preferences.breadcrumb.styleType"
      />
    </template>

    <!-- 主体内容 -->
    <template #content>
      <LayoutContent />
    </template>

    <template v-if="preferences.transition.loading" #content-overlay>
      <LayoutContentSpinner />
    </template>

    <!-- 页脚 -->
    <template v-if="preferences.footer.enable" #footer>
      <LayoutFooter>
        <Copyright
          v-if="preferences.copyright.enable"
          v-bind="preferences.copyright"
        />
      </LayoutFooter>
    </template>

    <template #extra>
      <slot name="extra"></slot>
      <CheckUpdates
        v-if="preferences.app.enableCheckUpdates"
        :check-updates-interval="preferences.app.checkUpdatesInterval"
      />

      <Transition v-if="preferences.widget.lockScreen" name="slide-up">
        <slot v-if="accessStore.isLockScreen" name="lock-screen"></slot>
      </Transition>

      <template v-if="showSettingFixed">
        <Preferences
          class="z-100 fixed bottom-20 right-0"
          @clear-preferences-and-logout="clearPreferencesAndLogout"
          @save-preferences-and-close="savePreferencesAndClose"
        />
      </template>
      <VbenBackTop />
    </template>
  </VbenAdminLayout>
</template>
