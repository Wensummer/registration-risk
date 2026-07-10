<script lang="ts" setup>
import { ElConfigProvider } from 'element-plus';

import { elementLocale } from '#/locales';

defineOptions({ name: 'App' });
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
