<script setup lang="ts">
import type { TableColumn, SearchItemConfig} from '@udp/component-ui'

import { Search, Table, useTable } from "@udp/component-ui";
import { onBeforeMount, reactive, ref } from "vue";
import { getAccountList } from "#/api/account";
import { getAllAppAuthAccount } from "#/api/app-menu/config";

const props = defineProps<{
  applicationId: string;
}>();

const searchItems: SearchItemConfig[] = [
  {
    prop: 'loginCode',
    label: '账号信息',
    type: 'input',
    placeholder: '请输入登录账号或账号昵称',
  },
];

// 列表信息
const columns = reactive<TableColumn[]>([
  { prop: 'loginCode', label: '登录账号', minWidth: 120 },
  { prop: 'nickname', label: '账号昵称', minWidth: 120 },
]);

const tableRef = ref();

// 配置 API
const api = {
  list: ({ current, size, model }: any) => {
    const newParams = {
      current,
      size,
      model: {
        ...model,
      },
    };
    return getAccountList(newParams);
  }
};

// 使用 Hook
const {
  loading,
  data,
  pagination,
  refresh,
  reset,
  search,
  handleSizeChange,
  handleCurrentPageChange,
  handleSelectionChange,
} = useTable({
  api,
});

const selectedList = ref<string[]>([]);

const selectable = (row) => !selectedList.value.includes(row.id)

const getSelected = () => {
  getAllAppAuthAccount(props.applicationId).then(res => {
    selectedList.value = res.map(item => item.accountId);
  })
}

onBeforeMount(() => {
  getSelected();
})

defineExpose({
  selections: () => tableRef.value?.selectedRows
})
</script>

<template>
  <div class="w-full h-full flex flex-col overflow-hidden">
    <Search
      :items="searchItems"
      is-single-filter
      @search="search"
      @reset="reset"
    />

    <Table
      ref="tableRef"
      height="100%"
      :data="data"
      :columns="columns"
      :loading="loading"
      :pagination="pagination"
      selection
      :selectable="selectable"
      show-pagination
      :show-action="false"
      :show-top-actions="false"
      layout-type="table"
      @refresh="refresh"
      @selection-change="handleSelectionChange"
      @size-change="handleSizeChange"
      @current-page-change="handleCurrentPageChange"
    />
  </div>
</template>
