<script setup lang="ts">
import type { MenuRecordRaw } from '@udp-core/typings';

import type { NormalMenuProps } from './normal-menu';

import { computed } from 'vue';

import { useNamespace } from '@udp-core/composables';
import { VbenIcon } from '@udp-core/shadcn-ui';

interface Props extends NormalMenuProps {}

defineOptions({
  name: 'NormalMenu',
});

const props = withDefaults(defineProps<Props>(), {
  activePath: '',
  collapse: false,
  menus: () => [],
  theme: 'dark',
});

const emit = defineEmits<{
  enter: [MenuRecordRaw];
  select: [MenuRecordRaw];
}>();

const { b, e, is } = useNamespace('normal-menu');

function menuIcon(menu: MenuRecordRaw) {
  return props.activePath === menu.path
    ? menu.activeIcon || menu.icon
    : menu.icon;
}

function getCollapsedInitial(menu: MenuRecordRaw) {
  return menu.name?.trim().charAt(0) || '';
}

const collapsedIconStyle = computed(() => {
  return () => ({
    color: 'var(--menu-collapsed-icon-color)',
    fill: 'currentColor',
  });
});
</script>

<template>
  <ul
    :class="[
      theme,
      b(),
      is('collapse', collapse),
      is(theme, true),
      is('rounded', rounded),
    ]"
    class="relative"
  >
    <template v-for="menu in menus" :key="menu.path">
      <component
        is="li"
        :class="[e('item'), is('active', activePath === menu.path)]"
        @click="() => emit('select', menu)"
        @mouseenter="() => emit('enter', menu)"
      >
        <VbenIcon
          v-if="menu.icon"
          :class="e('icon')"
          :icon="menuIcon(menu)"
          :style="collapsedIconStyle(menu)"
          fallback
        />
        <span
          v-else
          :class="e('fallback-icon')"
          :style="collapsedIconStyle(menu)"
        >
          {{ getCollapsedInitial(menu) }}
        </span>

        <span :class="e('name')">{{ menu.name }}</span>
      </component>
    </template>
  </ul>
</template>
<style lang="scss" scoped>
$namespace: vben;

.#{$namespace}-normal-menu {
  --menu-item-margin-y: 4px;
  --menu-item-margin-x: 0px;
  --menu-item-padding-y: 9px;
  --menu-item-padding-x: 0px;
  --menu-item-radius: 0px;
  --menu-item-active-background-color: hsl(var(--primary) / 8%);
  --menu-item-active-color: hsl(var(--primary));

  height: calc(100% - 4px);

  &.is-rounded {
    --menu-item-radius: 6px;
    --menu-item-margin-x: 8px;
  }

  &.is-dark {
    --menu-item-active-background-color: hsl(var(--accent));
    --menu-item-active-color: hsl(var(--accent-foreground));
    .#{$namespace}-normal-menu__item {
      @apply text-foreground/80;

      &:not(.is-active):hover {
        @apply text-foreground;
      }

      &.is-active {
        .#{$namespace}-normal-menu__name {
          @apply text-foreground;
        }
      }
    }
  }

  &.is-collapse {
    .#{$namespace}-normal-menu__name {
      width: 0;
      height: 0;
      margin-top: 0;
      overflow: hidden;
      opacity: 0;
    }

    .#{$namespace}-normal-menu__icon {
      font-size: 20px;
    }
  }

  &__icon,
  &__fallback-icon {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 8px;
    transition:
      color 0.2s ease,
      background 0.2s ease,
      transform 0.2s ease;
  }

  &__icon {
    max-height: 20px;
    font-size: 20px;
    transition: all 0.25s ease;
  }

  &__fallback-icon {
    font-size: 14px;
    font-weight: 600;
    line-height: 14px;
  }

  &__item {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: var(--menu-item-padding-y) var(--menu-item-padding-x);
    margin: var(--menu-item-margin-y) var(--menu-item-margin-x);
    color: var(--menu-item-color, hsl(var(--foreground) / 90%));
    cursor: pointer;
    border-radius: var(--menu-item-radius);
    transition:
      background 0.15s ease,
      padding 0.15s ease,
      border-color 0.15s ease;

    &.is-active {
      background: var(--menu-item-active-background-color) !important;
      border-radius: var(--menu-item-radius);
      box-shadow: inset 3px 0 0 var(--menu-item-active-color);

      &::before {
        position: absolute;
        top: 8px;
        left: 0;
        width: 3px;
        height: calc(100% - 16px);
        content: '';
        background: var(--menu-item-active-color);
        border-radius: 0 2px 2px 0;
      }

      .#{$namespace}-normal-menu__name,
      .#{$namespace}-normal-menu__icon,
      .#{$namespace}-normal-menu__fallback-icon {
        color: var(--menu-item-active-color) !important;
      }
    }

    &:not(.is-active):hover {
      color: var(--menu-item-hover-color);
      background: var(--menu-item-hover-background-color);

      .#{$namespace}-normal-menu__icon,
      .#{$namespace}-normal-menu__fallback-icon {
        color: var(--menu-item-hover-color) !important;
        background: var(--menu-item-hover-background-color);
      }
    }

    &:hover {
      .#{$namespace}-normal-menu__icon,
      .#{$namespace}-normal-menu__fallback-icon {
        transform: scale(1.2);
      }
    }
  }

  &__name {
    margin-top: 4px;
    margin-bottom: 0;
    font-size: 12px;
    font-weight: 400;
    line-height: 1.25;
    text-align: center;
    transition: all 0.25s ease;
  }
}
</style>
