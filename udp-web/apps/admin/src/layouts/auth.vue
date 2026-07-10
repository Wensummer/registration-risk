<script lang="ts" setup>
import { computed } from 'vue';

import { AuthPageLayout } from '@udp/layouts';
import { preferences } from '@udp/preferences';

import { $t } from '#/locales';

const appName = computed(() => preferences.app.name);
const logo = computed(() => preferences.logo.source);
</script>

<template>
  <AuthPageLayout
    :app-name="appName"
    :logo="logo"
    :page-description="$t('authentication.pageDesc')"
    :page-title="$t('authentication.pageTitle')"
    :copyright="false"
  >
  </AuthPageLayout>
</template>
