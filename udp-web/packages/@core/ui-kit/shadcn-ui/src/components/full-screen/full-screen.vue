<script lang="ts" setup>
import { Fullscreen, Minimize2 } from '@udp-core/icons';

import { useFullscreen } from '@vueuse/core';

import { VbenIconButton } from '../button';

defineOptions({ name: 'FullScreen' });

const { isFullscreen, toggle } = useFullscreen();

// 重新检查全屏状态
isFullscreen.value = !!(
  document.fullscreenElement ||
  // @ts-ignore
  document.webkitFullscreenElement ||
  // @ts-ignore
  document.mozFullScreenElement ||
  // @ts-ignore
  document.msFullscreenElement
);
</script>
<template>
  <VbenIconButton
    class="fullscreen-button hover:bg-[color-mix(in_srgb,var(--top-menu-text-color),transparent_80%)]"
    @click="toggle"
  >
    <Minimize2
      v-if="isFullscreen"
      class="size-4 stroke-[2.4] text-[var(--top-menu-text-color)]"
      aria-hidden="true"
    />
    <Fullscreen
      v-else
      class="size-4 stroke-[2.4] text-[var(--top-menu-text-color)]"
      aria-hidden="true"
    />
  </VbenIconButton>
</template>

<style scoped>
.fullscreen-button {
  transition: transform 0.2s;

  &:hover {
    transform: scale(1.1);
  }
}
</style>
