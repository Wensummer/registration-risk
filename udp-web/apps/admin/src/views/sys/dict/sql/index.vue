<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
} from '@udp/component-ui';

import type { sqlListParams } from '#/api/dic';

import { ref } from 'vue';

import {
  BusinessFilterBar,
  Drawer,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';

import { deleteSqlDic, deleteSqlDicBatch, getSqlDicList } from '#/api/dic';

import DicForm from './dic-form.vue';
import PreviewForm from './previewResult.vue';

// 查询
const searchParams = ref({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'searchCondition',
    type: 'input',
    width: 240,
    placeholder: '输入字典编码、名称',
  },
];

// 列表信息
const columns = [
  { prop: 'sqlDicCode', label: '字典编码' },
  { prop: 'sqlDicName', label: '字典名称' },
  { prop: 'sqlDicDescription', label: '字典备注' },
  { prop: 'sqlDicItemCodeColumn', label: '字典项编码列名' },
  { prop: 'sqlItemValueColumn', label: '字典项值列名' },
];

// 配置 API
const api = {
  list: (params: sqlListParams) => getSqlDicList(params),
  delete: (id: string) => deleteSqlDic(id),
  batchDelete: (ids: string[]) => deleteSqlDicBatch(ids),
};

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
});
const addFlag = ref(true);
const previewDrawerVisible = ref(false);
const drawerVisible = ref(false);
const dicFormRef = ref<typeof DicForm>();

const handleAdd = () => {
  drawerVisible.value = true;
  addFlag.value = true;
};

const editRow = ref<any>(null);

const handleEdit = (row: any) => {
  editRow.value = row;
  drawerVisible.value = true;
  addFlag.value = false;
};

const preview = (row: any) => {
  editRow.value = row;
  previewDrawerVisible.value = true;
};

const handleAddSuccess = async () => {
  const flag = await dicFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};

const handleFilterSearch = (params: Record<string, any>) => {
  search(params);
};

const handleFilterReset = () => {
  reset();
};

const iconActionBtns: IconActionItem[] = [
  {
    key: 'preview',
    label: '执行预览',
    icon: 'mdi:play-circle-outline',
    onClick: (row: any) => preview(row),
  },
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    onClick: (row: any) => handleEdit(row),
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: any) => deleteRow(row),
  },
];
</script>
<template>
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
      show-top-actions
      show-pagination
      show-action
      :show-layout="false"
      :show-setting="false"
      layout-type="table"
      action-width="180px"
      @refresh="refresh"
      @selection-change="handleSelectionChange"
      @size-change="handleSizeChange"
      @current-page-change="handleCurrentPageChange"
    >
      <template #top-actions>
        <div class="flex flex-wrap items-center gap-2">
          <IconButton type="primary" icon-type="add" @click="handleAdd">
            新增字典
          </IconButton>
        </div>
      </template>

      <template #action="{ row }">
        <IconActionGroup :actions="iconActionBtns" :row="row" />
      </template>
    </Table>
    <Drawer
      v-model="drawerVisible"
      :title="addFlag ? '新增字典' : '编辑字典'"
      :type="addFlag ? 'add' : 'edit'"
      size="808px"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <DicForm ref="dicFormRef" :edit-data="editRow" />
    </Drawer>

    <Drawer
      :hide-footer="true"
      v-model="previewDrawerVisible"
      title="执行预览"
      icon="mdi:drive-document"
      size="808px"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <PreviewForm :edit-data="editRow" />
    </Drawer>
  </div>
</template>

