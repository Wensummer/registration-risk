<script setup lang="ts">
import type { DataInterface } from '#/api/data-interface/types';

import { onMounted, ref } from 'vue';

import { Table } from '@udp/component-ui';

import { getBindInterfaceList } from '#/api/interface-oauth';

const props = defineProps<{
  interfaceIds: string[];
}>();

const data = ref<DataInterface[]>([]);
const columns = [
  { prop: 'name', label: '接口名称', type: 'expand' },
  { prop: 'code', label: '接口编码' },
  { prop: 'requestUrl', label: '接口地址', minWidth: 120 },
  { prop: 'method', label: '接口类型' },
];

const expandColumns = [
  { prop: 'field', label: '参数名称' },
  { prop: 'dataType', label: '参数类型' },
  { prop: 'defaultValue', label: '默认值' },
];

const loadData = async () => {
  // parameterJson
  const res = await getBindInterfaceList(props.interfaceIds);
  data.value = res?.map((item) => {
    item.parameterJson = JSON.parse(item.parameterJson || '[]');
    return item;
  });
};

onMounted(() => {
  if (props.interfaceIds.length > 0) {
    loadData();
  }
});
</script>

<template>
  <Table
    :data="data"
    :columns="columns"
    :show-layout="false"
    layout-type="table"
    :show-expand="true"
  >
    <template #expand="{ row }">
      <div class="w-full bg-[#f5f5f5] px-4 pb-2">
        <Table
          :data="row.parameterJson"
          :columns="expandColumns"
          :show-layout="false"
          :show-toolbar="false"
          :show-top-actions="false"
          layout-type="table"
          :header-cell-style="{
            backgroundColor: '#f5f5f5 !important',
          }"
        />
      </div>
    </template>
  </Table>
</template>

