<script setup lang="ts">
import { $t } from '@udp/locales';
import { TABLE_ROW_HEIGHT_PRESETS } from '@udp/preferences';

import SelectItem from '../select-item.vue';
import SwitchItem from '../switch-item.vue';

defineOptions({
  name: 'PreferenceGeneralConfig',
});

const appDynamicTitle = defineModel<boolean>('appDynamicTitle');
const appEnableCheckUpdates = defineModel<boolean>('appEnableCheckUpdates');
const appTableRowHeight = defineModel<string>('appTableRowHeight');
</script>

<template>
  <SwitchItem v-model="appDynamicTitle">
    {{ $t('preferences.dynamicTitle') }}
  </SwitchItem>
  <SwitchItem v-model="appEnableCheckUpdates">
    {{ $t('preferences.checkUpdates') }}
  </SwitchItem>
  <SelectItem v-model="appTableRowHeight" :items="TABLE_ROW_HEIGHT_PRESETS">
    {{ $t('preferences.tableRowHeight') }}
  </SelectItem>
</template>
