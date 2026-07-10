<script lang="ts" setup>
import { Settings } from '@udp/icons';

import { VbenIconButton } from '@udp-core/shadcn-ui';

import Preferences from './preferences.vue';

const emit = defineEmits<{
  clearPreferencesAndLogout: [];
  savePreferencesAndClose: [callback: () => void];
}>();

function clearPreferencesAndLogout() {
  emit('clearPreferencesAndLogout');
}
function savePreferencesAndClose(callback: () => void) {
  emit('savePreferencesAndClose', callback);
}
</script>
<template>
  <Preferences
    @clear-preferences-and-logout="clearPreferencesAndLogout"
    @save-preferences-and-close="savePreferencesAndClose"
  >
    <span class="inline-flex" data-tour-target="preferences-button">
      <VbenIconButton
        class="settings-button hover:bg-[color-mix(in_srgb,var(--top-menu-text-color),transparent_80%)]"
      >
        <Settings
          class="size-4 stroke-[2.4] text-[var(--top-menu-text-color)]"
        />
      </VbenIconButton>
    </span>
  </Preferences>
</template>

<style scoped>
.settings-button {
  transition: transform 0.2s;

  &:hover {
    transform: scale(1.1);
  }
}
</style>
