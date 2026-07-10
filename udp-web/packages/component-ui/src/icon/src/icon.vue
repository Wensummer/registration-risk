<script setup lang="ts">
import { computed } from 'vue';

import { Icon } from '@iconify/vue';

interface Props {
  // 自定义类名（支持字符串、对象、数组等Vue class绑定格式）
  class?:
    | Array<Record<string, boolean> | string>
    | Record<string, boolean>
    | string;
  // 是否可点击
  clickable?: boolean;
  // 图标颜色（支持CSS颜色值，当使用Tailwind class时可不传）
  color?: string;
  // 图标悬停颜色（支持CSS颜色值，当使用Tailwind class时可不传）
  hoverColor?: string;
  // 图标名称
  name: string;
  // 图标大小，默认16px
  size?: number | string;
}

const props = withDefaults(defineProps<Props>(), {
  size: 16,
  color: 'currentColor',
  hoverColor: '',
  clickable: false,
  class: '',
});

// 点击事件
const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void;
}>();

const handleClick = (event: MouseEvent) => {
  if (props.clickable) {
    event.stopPropagation();
    event.preventDefault();
    emit('click', event);
  }
};

// 动态计算样式
const iconStyle = computed(() => ({
  cursor: props.clickable ? 'pointer' : 'default',
  color:
    props.color && props.color !== 'currentColor' ? props.color : undefined,
}));

// 组合类名
const iconClass = computed(() => {
  const baseClasses = ['iconify'];

  // 添加可点击样式类
  if (props.clickable) {
    baseClasses.push('clickable-icon');
  }

  // 处理自定义类名
  if (props.class) {
    // 如果是字符串，合并为数组
    if (typeof props.class === 'string') {
      return [...baseClasses, ...props.class.split(' ').filter(Boolean)];
    }
    // 如果是对象或数组，返回数组格式让Vue处理
    return [baseClasses.join(' '), props.class];
  }

  return baseClasses.join(' ');
});
</script>

<template>
  <Icon
    :class="iconClass"
    :icon="name"
    :width="size"
    :height="size"
    :style="iconStyle"
    @click="handleClick"
  />
</template>

<style scoped>
.iconify {
  transition: color 0.2s ease-in-out;
}

.clickable-icon:hover {
  color: v-bind(hovercolor) !important;
}

/* 当使用Tailwind颜色类时，优先级更高 */
.iconify:where(.text-*) {
  color: inherit !important;
}
</style>
