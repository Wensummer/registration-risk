<script setup lang="ts">
import type { Recordable } from '@udp/types';

import type { AuthenticationProps } from './types';

import { Icon } from '@udp/component-ui';
import { $t } from '@udp/locales';

import Title from './auth-title.vue';

interface Props extends AuthenticationProps {
  tenantList: any[];
}

defineOptions({
  name: 'AuthenticationLogin',
});

withDefaults(defineProps<Props>(), {
  loading: false,
  subTitle: '',
  title: '',
  tenantList: () => [],
});

const emit = defineEmits<{
  goBack: [];
  submit: [Recordable<any>];
}>();

function handleSubmit(params: Recordable<any>) {
  emit('submit', params);
}

function goBack() {
  emit('goBack');
}
</script>

<template>
  <div>
    <div
      class="flex cursor-pointer select-none items-center gap-2 transition-all duration-300 ease-in-out hover:scale-105 hover:text-[var(--el-color-primary)]"
    >
      <Icon
        name="ep:arrow-left"
        class="text-2xl transition-transform duration-300 hover:translate-x-[-2px]"
        @click="goBack"
      />
      <span class="text-sm">{{ $t('authentication.goBack') }}</span>
    </div>
    <slot name="title">
      <Title>
        <slot name="title">
          {{ title || `${$t('authentication.selectTenant')} 👋🏻` }}
        </slot>
        <template #desc>
          <span class="text-muted-foreground">
            <slot name="subTitle">
              {{ subTitle || $t('authentication.selectTenantSubtitle') }}
            </slot>
          </span>
        </template>
      </Title>
    </slot>

    <slot name="list">
      <div class="flex flex-col gap-4">
        <div
          class="bg-#efefef group flex w-full cursor-pointer items-center gap-4 rounded-xl border px-6 py-3 shadow-inner transition-all duration-300 ease-in-out hover:scale-[1.02] hover:border-[var(--el-color-primary-light-7)] hover:bg-white hover:shadow-lg"
          v-for="item in tenantList"
          :key="item.tenantId"
          @click="handleSubmit(item)"
        >
          <div
            class="flex h-[40px] w-[40px] items-center justify-center rounded-xl bg-[var(--el-color-primary-light-9)] text-[var(--el-color-primary)]"
          >
            {{ item.tenantName.slice(0, 1) }}
          </div>
          <div
            class="flex-1 text-left group-hover:text-[var(--el-color-primary)]"
          >
            {{ item.tenantName }}
          </div>
          <Icon name="ep:arrow-right" class="text-2xl" />
        </div>
      </div>
    </slot>
  </div>
</template>
