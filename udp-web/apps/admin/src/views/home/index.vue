<script setup lang="ts">
import { usePreferences } from '@udp/preferences';
import { useSystemStore } from '@udp/stores';

const { isDark } = usePreferences();
const systemStore = useSystemStore();
</script>

<template>
  <div
    class="bg-background relative h-full w-full rounded-[var(--radius)] bg-cover bg-center p-5"
  >
    <img
      v-if="isDark"
      class="absolute left-0 top-0 h-full w-full object-cover object-right"
      src="../../assets/imgs/home-bg-dark.jpg"
      alt="首页背景图"
    />
    <img
      v-else
      class="absolute left-0 top-0 h-full w-full object-cover object-right"
      src="../../assets/imgs/home-bg.png"
      alt="首页背景图"
    />
    <div class="absolute bottom-1/2 pl-10">
      <!-- fjl modify 去掉默认文案 -->
      <div class="text-foreground mb-8 text-[60px] font-bold leading-[60px]">
        {{ systemStore.systemName }}
      </div>
      <div class="text-muted-foreground text-[20px] leading-[20px] tracking-[0.5em]">
        数据慧治 | 业务共治 | 服务惠民
      </div>
    </div>
  </div>
</template>
