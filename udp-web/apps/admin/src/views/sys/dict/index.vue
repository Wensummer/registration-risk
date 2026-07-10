<script setup lang="ts">
import type { BusinessPageTabItem } from '@udp/component-ui';

import { computed, ref } from 'vue';

import { BusinessPageTabs } from '@udp/component-ui';

import { MainContainer } from '#/components/main-container';

import Custom from './custom/index.vue';
import List from './list/index.vue';
import Sql from './sql/index.vue';
import Tree from './tree/index.vue';

const activeName = ref('list');

const dictTypeList = ref([
  {
    label: '基础字典',
    value: 'list',
    component: List,
  },
  {
    label: '树形字典',
    value: 'tree',
    component: Tree,
  },
  {
    label: '自定义字典',
    value: 'custom',
    component: Custom,
  },
  {
    label: 'SQL字典',
    value: 'sql',
    component: Sql,
  },
]);

const dictTabItems = computed<BusinessPageTabItem[]>(() =>
  dictTypeList.value.map((item) => ({
    label: item.label,
    value: item.value,
  })),
);

const currentComponent = computed(
  () =>
    dictTypeList.value.find((item) => item.value === activeName.value)?.component ||
    List,
);
</script>

<template>
  <MainContainer>
    <div class="flex h-full w-full flex-col overflow-hidden bg-background">
      <BusinessPageTabs v-model="activeName" :items="dictTabItems" />
      <div class="min-h-0 flex-1 overflow-hidden">
        <component :is="currentComponent" />
      </div>
    </div>
  </MainContainer>
</template>

