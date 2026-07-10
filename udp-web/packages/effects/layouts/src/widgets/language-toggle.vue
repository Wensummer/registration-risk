<script setup lang="ts">
import type { SupportedLanguagesType } from '@udp/locales';

import { SUPPORT_LANGUAGES } from '@udp/constants';
import { Languages } from '@udp/icons';
import { loadLocaleMessages } from '@udp/locales';
import { preferences, updatePreferences } from '@udp/preferences';

import { VbenDropdownRadioMenu, VbenIconButton } from '@udp-core/shadcn-ui';

defineOptions({
  name: 'LanguageToggle',
});

async function handleUpdate(value: string | undefined) {
  if (!value) return;
  const locale = value as SupportedLanguagesType;
  updatePreferences({
    app: {
      locale,
    },
  });
  await loadLocaleMessages(locale);
}
</script>

<template>
  <div>
    <VbenDropdownRadioMenu
      :menus="SUPPORT_LANGUAGES"
      :model-value="preferences.app.locale"
      @update:model-value="handleUpdate"
    >
      <VbenIconButton class="hover:bg-primary/20">
        <Languages class="text-primary size-4" />
      </VbenIconButton>
    </VbenDropdownRadioMenu>
  </div>
</template>
