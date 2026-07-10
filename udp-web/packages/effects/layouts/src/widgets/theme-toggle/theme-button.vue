<script lang="ts" setup>
import { computed, nextTick } from 'vue';

import { MoonStar, Sun } from '@udp/icons';

import { VbenIconButton } from '@udp-core/shadcn-ui';

defineOptions({
  name: 'ThemeToggleButton',
});

const isDark = defineModel<boolean>();

const theme = computed(() => {
  return isDark.value ? 'light' : 'dark';
});

function toggleTheme(event: MouseEvent) {
  const isAppearanceTransition =
    // @ts-expect-error
    document.startViewTransition &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!isAppearanceTransition || !event) {
    isDark.value = !isDark.value;
    return;
  }
  const x = event.clientX;
  const y = event.clientY;
  const endRadius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y),
  );
  // @ts-ignore startViewTransition
  const transition = document.startViewTransition(async () => {
    isDark.value = !isDark.value;
    await nextTick();
  });
  transition.ready.then(() => {
    const clipPath = [
      `circle(0px at ${x}px ${y}px)`,
      `circle(${endRadius}px at ${x}px ${y}px)`,
    ];
    document.documentElement.animate(
      {
        clipPath: isDark.value ? [...clipPath].reverse() : clipPath,
      },
      {
        duration: 450,
        easing: 'ease-in',
        pseudoElement: isDark.value
          ? '::view-transition-old(root)'
          : '::view-transition-new(root)',
      },
    );
  });
}
</script>

<template>
  <VbenIconButton
    :aria-label="theme"
    aria-live="polite"
    class="theme-toggle hover:bg-[color-mix(in_srgb,var(--top-menu-text-color),transparent_80%)]"
    @click.stop="toggleTheme"
  >
    <Sun
      v-if="isDark"
      class="size-4 stroke-[2.4] text-[var(--top-menu-text-color)]"
      aria-hidden="true"
    />
    <MoonStar
      v-else
      class="size-4 stroke-[2.4] text-[var(--top-menu-text-color)]"
      aria-hidden="true"
    />
  </VbenIconButton>
</template>

<style scoped>
.theme-toggle {
  transition: transform 0.2s;

  &:hover {
    transform: scale(1.1);
  }
}
</style>
