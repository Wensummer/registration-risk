<script setup lang="ts">
import { computed } from 'vue';
import { Icon } from '../../icon';
import { ICON_TYPE_MAP, type IconType } from '../../constant';
import { UdpButton } from '@udp/ui';

interface Props {
  // 图标类型，对应 ICON_TYPE_MAP 中的 key
  iconType?: IconType;
  // 自定义图标，支持 iconify 字符串，优先级高于 iconType
  icon?: string;
  // 图标是否在右侧
  iconPosition?: 'left' | 'right';
}

const props = withDefaults(defineProps<Props>(), {
  iconPosition: 'left',
});

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void;
}>();

const buttonIcon = computed(() => {
  if (props.icon) return props.icon;
  if (props.iconType) return ICON_TYPE_MAP[props.iconType] ?? '';
  return '';
});

const handleClick = (event: MouseEvent) => {
  emit('click', event);
};
</script>

<template>
  <!-- 图标在右侧：使用默认插槽手动排列 -->
  <UdpButton v-if="iconPosition === 'right' && $slots.default" v-bind="$attrs" @click="handleClick">
    <slot></slot>
    <slot name="icon">
      <Icon v-if="buttonIcon" :name="buttonIcon" class="ml-1" />
    </slot>
  </UdpButton>
  <!-- 图标在左侧：使用 #icon 插槽 -->
  <UdpButton v-else v-bind="$attrs" @click="handleClick">
    <template v-if="buttonIcon || $slots.icon" #icon>
      <slot name="icon">
        <Icon v-if="buttonIcon" :name="buttonIcon" />
      </slot>
    </template>
    <slot></slot>
  </UdpButton>
</template>
