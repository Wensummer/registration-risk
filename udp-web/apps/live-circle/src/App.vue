<script lang="ts" setup>
import { useElementPlusDesignTokens } from '@udp/hooks';

import { ElConfigProvider } from 'element-plus';

import { elementLocale } from '#/locales';

defineOptions({ name: 'App' });

useElementPlusDesignTokens();
</script>

<template>
  <ElConfigProvider
    :locale="elementLocale"
    :value-on-clear="() => null"
    :empty-values="['', undefined, null]"
  >
    <RouterView />
  </ElConfigProvider>
</template>
