<script setup lang="ts">
import type { BusinessPageTabItem } from '@udp/component-ui';

import { computed, ref } from 'vue';

import { BusinessPageTabs } from '@udp/component-ui';

import { MainContainer } from '#/components/main-container';

import Base from './base-config/base-form.vue';
  // fjl modify
import Common from './common-config/common-form.vue';
import Desensitization from './desensitization-config/desensitization-form.vue';
import Login from './login-config/login-form.vue';
import MobileConfig from './mobile-config/index.vue';
import Pwd from './pwd-config/pwd-form.vue';
import SupserAdminConfig from './superadmin-config/index.vue';

const activeName = ref('base');

const dictTypeList = ref([
  {
    label: '基础配置',
    value: 'base',
    component: Base,
  },
  {
    label: '登录配置',
    value: 'login',
    component: Login,
  },
  {
    label: '密码强弱配置',
    value: 'pwd',
    component: Pwd,
  },
  {
    label: '脱敏配置',
    value: 'desensitization',
    component: Desensitization,
  },
  {
    label: '超级管理员配置',
    value: 'superadmin',
    component: SupserAdminConfig,
  },
  {
    label: '移动端配置',
    value: 'mobile',
    component: MobileConfig,
  },
  // fjl modify
  {
    label: '通用配置',
    value: 'common',
    component: Common,
  },
]);

const loadingMap = ref<Record<string, boolean>>({});
const loadingTimers = new Map<string, ReturnType<typeof setTimeout>>();
const currentLoading = computed(() => loadingMap.value);
const tabItems = computed<BusinessPageTabItem[]>(() =>
  dictTypeList.value.map((item) => ({
    label: item.label,
    value: item.value,
  })),
);
const currentComponent = computed(
  () =>
    dictTypeList.value.find((item) => item.value === activeName.value)?.component ||
    Base,
);

const updateLoading = (key: string, val: boolean) => {
  const existingTimer = loadingTimers.get(key);
  if (existingTimer) {
    clearTimeout(existingTimer);
    loadingTimers.delete(key);
  }

  if (val) {
    loadingMap.value = {
      ...loadingMap.value,
      [key]: true,
    };
    return;
  }

  const timer = setTimeout(() => {
    loadingMap.value = {
      ...loadingMap.value,
      [key]: false,
    };
    loadingTimers.delete(key);
  }, 300);

  loadingTimers.set(key, timer);
};
</script>

<template>
  <MainContainer>
    <div class="flex h-full w-full flex-col overflow-hidden bg-background">
      <BusinessPageTabs v-model="activeName" :items="tabItems" />
      <div class="min-h-0 flex-1 overflow-y-auto p-4">
        <div v-loading="currentLoading[activeName]" class="h-full">
          <component
            :is="currentComponent"
            @loading-change="(val: boolean) => updateLoading(activeName, val)"
          />
        </div>
      </div>
    </div>
  </MainContainer>
</template>

<style scoped lang="scss">
:deep(.udp-tabs__header.is-top) {
  width: 100%;

  .udp-tabs__nav-scroll {
    width: 100%;
    padding: 16px 20px 00;
  }
}
</style>
