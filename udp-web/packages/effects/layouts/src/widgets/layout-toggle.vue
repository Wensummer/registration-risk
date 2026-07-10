<script setup lang="ts">
import type { AuthPageLayoutType } from '@udp/types';

import type { VbenDropdownMenuItem } from '@udp-core/shadcn-ui';

import { computed } from 'vue';

import { InspectionPanel, PanelLeft, PanelRight } from '@udp/icons';
import { $t } from '@udp/locales';
import {
  preferences,
  updatePreferences,
  usePreferences,
} from '@udp/preferences';

import { VbenDropdownRadioMenu, VbenIconButton } from '@udp-core/shadcn-ui';

defineOptions({
  name: 'AuthenticationLayoutToggle',
});

const menus = computed((): VbenDropdownMenuItem[] => [
  {
    icon: PanelLeft,
    label: $t('authentication.layout.alignLeft'),
    value: 'panel-left',
  },
  {
    icon: InspectionPanel,
    label: $t('authentication.layout.center'),
    value: 'panel-center',
  },
  {
    icon: PanelRight,
    label: $t('authentication.layout.alignRight'),
    value: 'panel-right',
  },
]);

const { authPanelCenter, authPanelLeft, authPanelRight } = usePreferences();

function handleUpdate(value: string | undefined) {
  if (!value) return;
  updatePreferences({
    app: {
      authPageLayout: value as AuthPageLayoutType,
    },
  });
}
</script>

<template>
  <VbenDropdownRadioMenu
    :menus="menus"
    :model-value="preferences.app.authPageLayout"
    @update:model-value="handleUpdate"
  >
    <VbenIconButton class="hover:bg-primary/20">
      <PanelRight v-if="authPanelRight" class="text-primary size-4" />
      <PanelLeft v-if="authPanelLeft" class="text-primary size-4" />
      <InspectionPanel v-if="authPanelCenter" class="text-primary size-4" />
    </VbenIconButton>
  </VbenDropdownRadioMenu>
</template>
