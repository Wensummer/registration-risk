<script lang="ts" setup>
import { useElementPlusDesignTokens } from '@udp/hooks';

import { ElConfigProvider } from 'element-plus';

import FloatingDifyAssistant from '#/components/assistant/FloatingDifyAssistant.vue';
import BusinessTopNav from '#/components/business-nav/BusinessTopNav.vue';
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
    <BusinessTopNav />
    <RouterView />
    <FloatingDifyAssistant />
  </ElConfigProvider>
</template>
