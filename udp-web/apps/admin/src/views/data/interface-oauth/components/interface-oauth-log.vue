<script setup lang="ts">
import type { SearchItemConfig } from '@udp/component-ui';

import { Search, Table, useTable } from '@udp/component-ui';

import { getDataInterfaceLogPage } from '#/api/data-interface';

const props = defineProps<{
  authId: string;
  dataInterfaceId: string[];
}>();

const searchItems: SearchItemConfig[] = [
  {
    prop: 'timeRange',
    label: '请求时间',
    type: 'daterange',
    gridCols: 2, // 占用2列，让日期选择器有足够的宽度
    props: {
      type: 'datetimerange',
      format: 'YYYY-MM-DD HH:mm:ss',
    },
  },
];

const columns = [
  { prop: 'dataInterfaceName', label: '接口名称', minWidth: 130 },
  { prop: 'dataInterfaceCode', label: '接口编码', minWidth: 100 },
  { prop: 'requestUrl', label: '请求地址', minWidth: 120 },
  { prop: 'requestTime', label: '请求时间', minWidth: 155 },
  { prop: 'ipAddress', label: '请求IP', minWidth: 90 },
  { prop: 'requestMethod', label: '请求类型', minWidth: 90 },
  { prop: 'requestDuration', label: '耗时(毫秒)', minWidth: 100 },
  { prop: 'platForm', label: '请求设备', minWidth: 130 },
];

const {
  loading,
  data,
  pagination,
  search,
  reset,
  handleSizeChange,
  handleCurrentPageChange,
} = useTable({
  api: {
    list: (params: any) => {
      params.model = {
        oauthId: props.authId,
        dataInterfaceId: props.dataInterfaceId,
        start: params.model.timeRange?.[0] || '',
        end: params.model.timeRange?.[1] || '',
      };
      return getDataInterfaceLogPage(params);
    },
  },
});
</script>
<template>
  <div class="w-full">
    <Search :items="searchItems" @search="search" @reset="reset" />
    <Table
      :data="data"
      :columns="columns"
      :loading="loading"
      :pagination="pagination"
      height="500px"
      :show-toolbar="false"
      show-pagination
      :show-top-actions="false"
      :show-action="false"
      :show-layout="false"
      layout-type="table"
      action-width="160px"
      @size-change="handleSizeChange"
      @current-page-change="handleCurrentPageChange"
    />
  </div>
</template>
