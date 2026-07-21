<script lang="ts" setup>
import { computed } from 'vue';

import { nonMenuUrls } from '#/utils/wujieHelper';

const excludeList = computed(() => {
  const names = nonMenuUrls.map((url) => {
    const last = url.split('/').filter(Boolean).pop() || '';
    return last.charAt(0).toUpperCase() + last.slice(1);
  });
  if (!names.includes('NewOrder')) {
    names.push('NewOrder');
  }
  return names;
});
</script>

<template>
  <div class="wujie-layout">
    <router-view v-slot="{ Component, route }">
      <keep-alive :exclude="excludeList">
        <component :is="Component" v-if="Component" :key="route.fullPath" />
      </keep-alive>
    </router-view>
  </div>
</template>

<style scoped>
.wujie-layout {
  width: 100%;
  height: 100%;
  overflow: auto;
}
</style>
