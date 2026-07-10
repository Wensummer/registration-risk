<script setup lang="ts">
import type { Component } from 'vue';

import { computed, ref, watch } from 'vue';

import { IconDefault, IconifyIcon } from '@udp-core/icons';
import {
  isFunction,
  isHttpUrl,
  isObject,
  isString,
} from '@udp-core/shared/utils';

const props = defineProps<{
  // 没有是否显示默认图标
  fallback?: boolean;
  icon?: Component | Function | string;
  // 是否在菜单中，用于显示占位符 fjl modify
  inMenu?: boolean;
}>();

const svgContent = ref<string>('');
const isLoadingSvg = ref(false);

const isSvgUrl = computed(() => {
  if (!isString(props.icon)) return false;
  const iconStr = props.icon as string;
  return isHttpUrl(iconStr) && iconStr.toLowerCase().endsWith('.svg');
});

const isRemoteIcon = computed(() => {
  if (!isString(props.icon)) return false;
  return (isHttpUrl(props.icon) || (props.icon as string).startsWith('blob:')) && !isSvgUrl.value;
});

const isComponent = computed(() => {
  const { icon } = props;
  return !isString(icon) && (isObject(icon) || isFunction(icon));
});

const processedSvg = computed(() => {
  if (!svgContent.value) return '';
  let svg = svgContent.value;

  // 保留的颜色列表（白色、黑色等）
  const preservedColors = ['white', '#fff', '#ffffff', '#FFF', '#FFFFFF', 'black', '#000', '#000000'];

  // 智能替换颜色：保留特殊颜色，其他替换为 currentColor
  const replaceColor = (match: string, quote: string, color: string) => {
    // 如果是 none 或在保留列表中，保持原样
    if (color === 'none' || preservedColors.includes(color.toLowerCase())) {
      return match;
    }
    // 否则替换为 currentColor
    return `fill=${quote}currentColor${quote}`;
  };

  const replaceStroke = (match: string, quote: string, color: string) => {
    // 如果是 none 或在保留列表中，保持原样
    if (color === 'none' || preservedColors.includes(color.toLowerCase())) {
      return match;
    }
    // 否则替换为 currentColor
    return `stroke=${quote}currentColor${quote}`;
  };

  // 替换 fill 属性
  svg = svg.replace(/fill=(["'])([^"']*)\1/gi, (match, quote, color) => replaceColor(match, quote, color));

  // 替换 stroke 属性
  svg = svg.replace(/stroke=(["'])([^"']*)\1/gi, (match, quote, color) => replaceStroke(match, quote, color));

  // 设置 SVG 尺寸，保持比例
  if (svg.includes('<svg')) {
    // 保留原始的 viewBox，移除固定的 width 和 height
    svg = svg.replace(/\s+width="[^"]*"/g, '');
    svg = svg.replace(/\s+height="[^"]*"/g, '');
  }

  return svg;
});

const svgStyle = computed(() => {
  return {
    display: 'inline-flex',
    alignItems: 'center',
    height: '100%',
    verticalAlign: 'middle',
  };
});

// 加载 SVG 内容
const loadSvg = async (url: string) => {
  try {
    isLoadingSvg.value = true;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load SVG: ${response.statusText}`);
    }
    const text = await response.text();
    svgContent.value = text;
  } catch (error) {
    console.error('Error loading SVG:', error);
    svgContent.value = '';
  } finally {
    isLoadingSvg.value = false;
  }
};

// 监听 icon 变化，加载 SVG
watch(
  () => props.icon,
  (newIcon) => {
    if (isSvgUrl.value && isString(newIcon) && newIcon) {
      loadSvg(newIcon as string);
    } else {
      svgContent.value = '';
    }
  },
  { immediate: true },
);
</script>

<template>
  <component :is="icon as Component" v-if="isComponent" v-bind="$attrs" />
  <span
    v-else-if="isSvgUrl && processedSvg"
    :style="svgStyle"
    v-bind="$attrs"
    v-html="processedSvg"
  />
  <img v-else-if="isRemoteIcon" :src="icon as string" v-bind="$attrs" />
  <IconifyIcon v-else-if="icon" v-bind="$attrs" :icon="icon as string" />
  <IconDefault v-else-if="fallback" v-bind="$attrs" />
  <span v-else-if="inMenu" class="child_menu"></span>
</template>

<style scoped lang="scss">
.child_menu {
  display: inline-block;
  width: 6px;
  height: 6px;
  transform: rotate(45deg) !important;
  background: #999;
}
</style>
