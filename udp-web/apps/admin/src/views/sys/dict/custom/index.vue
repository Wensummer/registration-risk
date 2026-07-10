<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
} from '@udp/component-ui';

import { ref } from 'vue';

import {
  BusinessFilterBar,
  Drawer,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';

import {
  deleteCustomizeDic,
  deleteCustomizeDicBatch,
  getCustomizeDicList,
} from '#/api/dic';

import DicForm from './dic-form.vue';
import ItemIdex from './item-index.vue';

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
  { prop: 'cusDicCode', label: '字典编码' },
  { prop: 'cusDicName', label: '字典名称' },
  { prop: 'cusDicClass', label: '类名' },
  { prop: 'cusDicMethod', label: '方法' },
  { prop: 'cusDicDescription', label: '字典描述' },
];

// 配置 API
const api = {
  list: (params: any) => getCustomizeDicList(params),
  delete: (id: string) => deleteCustomizeDic(id),
  batchDelete: (ids: string[]) => deleteCustomizeDicBatch(ids),
};
const dataLayout = 'table';

const handleFilterSearch = (params: Record<string, any>) => {
  search(params);
};

const handleFilterReset = () => {
  reset();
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

const drawerVisible = ref(false);
const dicFormRef = ref<typeof DicForm>();
const itemDrawerVisible = ref(false);
const editRow = ref<any>(null);
const addFlag = ref(true);

const handleAdd = () => {
  drawerVisible.value = true;
  addFlag.value = true;
};

const handleConfigItem = (row: any) => {
  editRow.value = row;
  itemDrawerVisible.value = true;
};

const handleEdit = (row: any) => {
  editRow.value = row;
  drawerVisible.value = true;
  addFlag.value = false;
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

const iconActionBtns: IconActionItem[] = [
  {
    key: 'items',
    label: '字典项配置',
    icon: 'mdi:format-list-bulleted-square',
    onClick: (row: any) => handleConfigItem(row),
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
      :layout-type="dataLayout"
      action-width="200px"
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
      v-model="itemDrawerVisible"
      :hide-footer="true"
      title="字典项列表"
      icon="mdi:drive-document"
      size="808px"
      @closed="handleDrawerClosed"
    >
      <ItemIdex ref="dicFormRef" :dict-data="editRow" />
    </Drawer>
  </div>
</template>

