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

import { deleteTreeDic, deleteTreeDicBatch, getTreeDicList } from '#/api/dic';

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
  { prop: 'treeDicCode', label: '字典编码', minWidth: 150 },
  { prop: 'treeDicName', label: '字典名称', minWidth: 150 },
  { prop: 'treeDicSort', label: '排序', width: 90 },
  { prop: 'treeDicDescription', label: '字典描述', minWidth: 220 },
];

// 配置 API
const api = {
  list: (params: any) => getTreeDicList(params),
  delete: (id: string) => deleteTreeDic(id),
  batchDelete: (ids: string[]) => deleteTreeDicBatch(ids),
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
const drawerVisible = ref(false);
const itemDrawerVisible = ref(false);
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

const handleConfigItem = (row: any) => {
  editRow.value = row;
  itemDrawerVisible.value = true;
};

const handleFilterSearch = (params: Record<string, any>) => {
  searchParams.value = params;
  search(params);
};

const handleFilterReset = () => {
  reset();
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
      layout-type="table"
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

