<script setup lang="ts">
import type { BusinessFilterItem } from '@udp/component-ui';

import { h, ref } from 'vue';

import { BusinessFilterBar, Table, useTable } from '@udp/component-ui';

import { logDelete, logPage } from '#/api/quartz';
import { MainContainer } from '#/components/main-container';

const props = defineProps<{
  taskData?: any;
}>();

// 查询
const searchParams = ref({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'jobStatus',
    label: '执行状态',
    type: 'select',
    options: [
      { label: '正常', value: '1' },
      { label: '失败', value: '0' },
    ],
  },
  {
    prop: 'executionTimeList',
    label: '执行时间',
    type: 'daterange',
    width: 360,
     props: {
      type: 'datetimerange',
      format: 'YYYY-MM-DD HH:mm:ss',
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
    },
  },


];

// 列表信息
const columns = [
  { prop: 'jobName', label: '任务名称' },
  {
    prop: 'jobGroup',
    label: '任务组名',
    render: ({ row }: any) => {
      return h('el-tag', row.jobGroup === '2' ? '系统' : '默认');
    },
  },
  { prop: 'invokeTarget', label: '调用目标字符串' },
  { prop: 'jobMessage', label: '日志信息' },
  {
    prop: 'jobStatus',
    label: '状态',
    render: ({ row }: any) => {
      return h(
        'el-tag',
        {
          type: +row.jobStatus === 1 ? 'success' : 'info',
        },
        +row.jobStatus === 1 ? '正常' : '失败',
      );
    },
  },
  { prop: 'executionTime', label: '执行时间' },
];

// 配置 API
const api = {
  // list: (params: any) => getBaseList(params),
  list: (params: any) => {
    params.model.jobId = props.taskData?.id;
    return logPage(params);
  },
  delete: (jobLogId: string) => {
    console.log(jobLogId,6666)
    const param = { jobLogId };
    return logDelete(param);
  },
};

const dataLayout = 'table';

// 使用 Hook
const {
  loading,
  data,
  pagination,
  refresh,
  reset,
  search,
  deleteRow,
  handleSizeChange,
  handleCurrentPageChange,
  handleSelectionChange,
} = useTable({
  api,
  rowKey: 'jobLogId'
  // initParams: { "model": {
  //   },},
});

const handleFilterSearch = (params: Record<string, any>) => {
  search(params);
};

const handleFilterReset = () => {
  reset();
};
</script>
<template>
  <MainContainer>
    <div class="flex h-full w-full flex-col overflow-hidden bg-background">
      <BusinessFilterBar
        v-model="searchParams"
        :items="filterItems"
        :loading="loading"
        @search="handleFilterSearch"
        @reset="handleFilterReset"
      />
      <Table
        :data="data"
        :columns="columns"
        :loading="loading"
        :pagination="pagination"
        show-toolbar
        show-pagination
        show-action
        :show-layout="false"
        :layout-type="dataLayout"
        action-width="120px"
        @refresh="refresh"
        @selection-change="handleSelectionChange"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
        :on-delete="deleteRow"
      />
    </div>
  </MainContainer>
</template>

