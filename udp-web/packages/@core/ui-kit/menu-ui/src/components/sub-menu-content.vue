<script lang="ts" setup>
import type { CSSProperties } from 'vue';

import type { MenuItemProps } from '../types';

import { computed } from 'vue';

import { useNamespace } from '@udp-core/composables';
import { createIconifyIcon } from '@udp-core/icons';
import { VbenIcon } from '@udp-core/shadcn-ui';

import { useMenuContext } from '../hooks';

interface Props extends MenuItemProps {
  groupSpecial?: boolean;
  isActive: boolean;
  isGroup?: boolean;
  isMenuMore?: boolean;
  isTopLevelMenuSubmenu: boolean;
  level?: number;
}

defineOptions({ name: 'SubMenuContent' });

const props = withDefaults(defineProps<Props>(), {
  isGroup: false,
  isMenuMore: false,
  groupSpecial: false,
  level: 0,
});

const rootMenu = useMenuContext();
const { b, e, is } = useNamespace('sub-menu-content');
const nsMenu = useNamespace('menu');

const opened = computed(() => {
  return rootMenu?.openedMenus.includes(props.path);
});

const collapse = computed(() => {
  return rootMenu.props.collapse;
});
const collapsedInitial = computed(() => props.title?.trim().charAt(0) || '');

const isFirstLevel = computed(() => {
  return props.level === 1;
});

const getCollapseShowTitle = computed(() => {
  return (
    rootMenu.props.collapseShowTitle && isFirstLevel.value && collapse.value
  );
});

const mode = computed(() => {
  return rootMenu?.props.mode;
});

const showArrowIcon = computed(() => {
  return mode.value === 'horizontal' || !(isFirstLevel.value && collapse.value);
});

const hiddenTitle = computed(() => {
  return (
    mode.value === 'vertical' &&
    isFirstLevel.value &&
    collapse.value &&
    !getCollapseShowTitle.value
  );
});
const showCollapsedInitial = computed(() => {
  return (
    mode.value === 'vertical' &&
    isFirstLevel.value &&
    collapse.value &&
    !props.icon &&
    !!collapsedInitial.value &&
    !props.isMenuMore
  );
});
const isCollapsedFirstLevel = computed(() => {
  return mode.value === 'vertical' && isFirstLevel.value && collapse.value;
});

const activeColor = computed(() => {
  if (!props.isActive) return 'var(--menu-item-active-color)';
  if (isCollapsedFirstLevel.value) {
    return 'var(--menu-active-default-color, var(--menu-item-active-color))';
  }
  return props.level
    ? `var(--menu-active-color-level-${props.level}, var(--menu-active-default-color, var(--menu-item-active-color)))`
    : 'var(--menu-item-active-color)';
});

const activeBgColor = computed(() => {
  if (!props.isActive) return undefined;
  if (isCollapsedFirstLevel.value) {
    return 'var(--menu-active-default-bg, var(--menu-item-active-background-color))';
  }
  return props.level
    ? `var(--menu-active-bg-level-${props.level}, var(--menu-active-default-bg, var(--menu-item-active-background-color)))`
    : undefined;
});

const activeStyle = computed<CSSProperties | undefined>(() => {
  if (!props.isActive) return undefined;
  const style: CSSProperties = {
    color: activeColor.value,
    fill: activeColor.value,
  };
  if (activeBgColor.value) {
    style.backgroundColor = activeBgColor.value;
  }
  if (isCollapsedFirstLevel.value) {
    style.boxShadow = `inset 3px 0 0 ${activeColor.value}`;
  } else if (mode.value === 'horizontal') {
    style.boxShadow = `inset 0 -3px 0 ${activeColor.value}`;
  }
  return style;
});

const iconComp = computed(() => {
  return (mode.value === 'horizontal' && !isFirstLevel.value) ||
    (mode.value === 'vertical' && collapse.value)
    ? createIconifyIcon('eva:arrow-right-fill')
    : createIconifyIcon('eva:arrow-down-fill');
});

const iconArrowStyle = computed(() => {
  const iconStyle: CSSProperties = {
    color: 'var(--menu-item-icon-color)',
    fill: 'currentColor',
  };
  if (opened.value) {
    iconStyle.transform = `rotate(180deg)`;
  }
  if (props.isActive) {
    iconStyle.color = activeColor.value;
  }
  return iconStyle;
});

const getIconColor = () => {
  if (isCollapsedFirstLevel.value && props.isActive) return activeColor.value;
  if (isCollapsedFirstLevel.value) return 'var(--menu-collapsed-icon-color)';
  if (props.isActive) return activeColor.value;
  return 'var(--menu-item-icon-color)';
};
const collapsedIconStyle = computed(() => {
  return { color: getIconColor(), fill: 'currentColor' };
});
</script>
<template>
  <div
    :class="[
      b(),
      is('collapse-show-title', getCollapseShowTitle),
      is('more', isMenuMore),
      is('active', isActive),
    ]"
    :style="activeStyle"
  >
    <slot></slot>

    <VbenIcon
      v-if="!isMenuMore && icon"
      :class="nsMenu.e('icon')"
      :icon="icon"
      :style="collapsedIconStyle"
    />
    <span
      v-else-if="showCollapsedInitial"
      :class="nsMenu.e('fallback-icon')"
      :style="collapsedIconStyle"
    >
      {{ collapsedInitial }}
    </span>

    <div
      v-if="!hiddenTitle"
      :class="[
        e('title'),
        {
          'text-foreground text-sm font-bold': isGroup && groupSpecial,
        },
      ]"
      :style="{ color: isActive ? activeColor : 'var(--menu-item-color)' }"
    >
      <slot name="title"></slot>
    </div>

    <component
      :is="iconComp"
      v-if="!isMenuMore"
      v-show="showArrowIcon"
      :class="[e('icon-arrow')]"
      :style="iconArrowStyle"
      class="size-4"
    />
  </div>
</template>
