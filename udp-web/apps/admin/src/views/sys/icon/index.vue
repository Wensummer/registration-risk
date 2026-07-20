<script setup lang="ts">
import type { HxIconLib } from '#/api/icon/types'

import { ref } from 'vue';
import IconLibraryList from './icon-library/index.vue';
import IconManager from './icon-manager/index.vue';

const currentView = ref<'library' | 'manager'>('library');
const selectedLibrary = ref<HxIconLib | null>(null);

const handleManageIcons = (library: HxIconLib) => {
  selectedLibrary.value = library;
  currentView.value = 'manager';
};

const handleBack = () => {
  currentView.value = 'library';
  selectedLibrary.value = null;
};
</script>

<template>
  <div class="h-full w-full overflow-hidden bg-background">
    <transition name="fade-slide" mode="out-in">
      <IconLibraryList
        v-if="currentView === 'library'"
        @manage-icons="handleManageIcons"
      />
      <IconManager
        v-else-if="currentView === 'manager' && selectedLibrary"
        :library="selectedLibrary"
        @back="handleBack"
      />
    </transition>
  </div>
</template>

<style scoped lang="scss">
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
