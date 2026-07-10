<script setup lang="ts">
import { VbenAvatar } from '../avatar';

interface Props {
  /**
   * @zh_CN 是否收起文本
   */
  collapsed?: boolean;
  /**
   * @zh_CN Logo 跳转地址
   */
  href?: string;
  /**
   * @zh_CN Logo 图片大小
   */
  logoSize?: number;
  /**
   * @zh_CN Logo 图标
   */
  src?: string;
  /**
   * @zh_CN Logo 文本
   */
  text: string;
  /**
   * @zh_CN Logo 主题
   */
  theme?: string;
  /**
   * @zh_CN Logo 文本颜色
   */
  textColor?: string;
  /**
   * @zh_CN Logo 文本大小
   */
  textSize?: number;
  /**
   * @zh_CN Logo 文本字体
   */
  textFont?: string;
}

defineOptions({
  name: 'VbenLogo',
});

const props = withDefaults(defineProps<Props>(), {
  collapsed: false,
  href: 'javascript:void 0',
  logoSize: 32,
  src: '',
  theme: 'light',
  textColor: '#000000',
  textSize: 24,  // 与 base-form.vue 保持一致
  textFont: 'Microsoft YaHei',
});
</script>

<template>
  <div :class="theme" class="flex h-full items-center text-lg">
    <a
      :class="$attrs.class"
      :href="href"
      class="flex h-full items-center gap-2 overflow-hidden px-3 text-lg leading-normal transition-all duration-500"
    >
      <VbenAvatar
        v-if="src"
        :alt="text"
        :src="src"
        :size="logoSize"
        class="relative rounded-none bg-transparent !h-[46px] !w-[46px]"
      />
      <template v-if="!collapsed">
        <slot name="text">
          <span
            class="text-foreground truncate text-nowrap font-bold logo-text"
            :style="{
              color: props.textColor,
              fontSize: `${props.textSize}px`,
              fontFamily: `${props.textFont}, 'AlimamaShuHeiTi', var(--font-family), sans-serif`,
              letterSpacing: '2px',
            }"
          >
            {{ text }}
          </span>
        </slot>
      </template>
    </a>
  </div>
</template>
