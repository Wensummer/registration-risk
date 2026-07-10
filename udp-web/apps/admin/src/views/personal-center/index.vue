<script setup lang="ts">
import type { Component } from 'vue';

import type { Account } from '#/api/account/types';

import { computed, defineAsyncComponent, ref, watch } from 'vue';

import { useUserStore } from '@udp/stores';

import { getAccountDetail } from '#/api/account';

import AvatarName from './components/avatar-name.vue';
import BasicInfo from './components/basic-info.vue';
import Tabs from './components/tabs.vue';

const tabComponentMap: Record<string, Component> = {
  'personal-form': BasicInfo,
  'update-password': defineAsyncComponent(
    () => import('./components/update-password.vue'),
  ),
  'my-department': defineAsyncComponent(
    () => import('./components/department-form.vue'),
  ),
  'sys-permission': defineAsyncComponent(
    () => import('./components/sys-permission.vue'),
  ),
  'login-log': defineAsyncComponent(() => import('./components/login-log.vue')),
};

const tabs = [
  {
    label: '基本资料',
    value: 'personal-form',
    icon: 'ep:user',
    description: '账号或系统中记录的基本信息',
  },
  {
    label: '修改密码',
    value: 'update-password',
    icon: 'ep:lock',
    description: '更新账号登录密码',
  },
  {
    label: '组织/岗位',
    value: 'my-department',
    icon: 'ion:briefcase-outline',
    description: '系统中的职位与岗位',
  },
  {
    label: '系统权限',
    value: 'sys-permission',
    icon: 'ant-design:safety-outlined',
    description: '对系统功能、数据的操作许可',
  },
  {
    label: '登录日志',
    value: 'login-log',
    icon: 'ep:document-copy',
    description: '记录账号登录时间，IP等信息',
  },
];

const activeTab = ref('personal-form');

const currentComponent = computed(() => {
  return tabComponentMap[activeTab.value];
});

const userStore = useUserStore();

const accountStoreInfo = computed(() => userStore.accountInfo);

const accountInfo = ref<Account>();

const getAccountInfo = async (id: string) => {
  accountInfo.value = await getAccountDetail(id);
};

watch(
  accountStoreInfo,
  () => {
    accountStoreInfo.value?.id && getAccountInfo(accountStoreInfo.value.id);
  },
  { immediate: true },
);
</script>

<template>
  <div class="h-full w-full overflow-hidden pb-4">
    <div
      class="mx-auto flex h-full w-[85%] min-w-[1180px] flex-col overflow-hidden"
    >
      <div class="mb-4 w-full">
        <div class="text-foreground text-2xl font-bold">个人中心</div>
        <div class="text-muted-foreground text-sm">
          管理您的个人信息和账号设置
        </div>
      </div>
      <AvatarName />
      <div class="mt-4 flex w-full flex-1 items-center overflow-hidden">
        <div class="bg-background h-full basis-[296px] rounded-[var(--radius)]">
          <Tabs v-model="activeTab" :tabs="tabs" />
        </div>
        <div class="ml-4 h-full flex-1 overflow-y-auto">
          <component :is="currentComponent" :account-info="accountInfo" />
        </div>
      </div>
    </div>
  </div>
</template>
