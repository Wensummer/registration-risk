<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
} from '@udp/component-ui';

import { ref } from 'vue';

import {
  BusinessFilterBar,
  Dialog,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';

import { deleteDicItem, deleteDicItemBatch, getDicItemList } from '#/api/dic';

import ItemForm from './item-form.vue';

const props = defineProps<{
  dictData?: any;
}>();

// 查询
const searchParams = ref({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'itemCode',
    type: 'input',
    width: 240,
    placeholder: '输入字典项编码',
  },
];

// 列表信息
const columns = [
  { prop: 'itemCode', label: '字典项编码' },
  { prop: 'itemValue', label: '字典值' },
  { prop: 'itemSort', label: '排序' },
];

// 配置 API
const api = {
  list: ({ current, size, model }: any) => {
    // 构造分页参数
    const pageParam = {
      model: {
        dicId: props.dictData?.id,
        itemCode: model.itemCode || undefined,
      },
      current: current || 1,
      size: size || 10,
    };
    return getDicItemList(pageParam);
  },
  delete: (id: string) => deleteDicItem(id),
  batchDelete: (ids: string[]) => deleteDicItemBatch(ids),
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
const itemFormRef = ref<typeof ItemForm>();
const addFlag = ref(true);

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
  const flag = await itemFormRef.value?.handleSubmit();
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
      class="w-full flex-1"
      :data="data"
      :columns="columns"
      :loading="loading"
      :pagination="pagination"
      show-toolbar
      show-top-actions
      show-pagination
      show-action
      :show-layout="false"
      layout-type="table"
      action-width="120px"
      @refresh="refresh"
      @selection-change="handleSelectionChange"
      @size-change="handleSizeChange"
      @current-page-change="handleCurrentPageChange"
      :on-edit="handleEdit"
      :on-delete="deleteRow"
    >
      <template #top-actions>
        <div class="flex flex-wrap items-center gap-2">
          <IconButton type="primary" icon-type="add" @click="handleAdd">
            新增字典项
          </IconButton>
        </div>
      </template>

      <template #action="{ row }">
        <IconActionGroup :actions="iconActionBtns" :row="row" />
      </template>
    </Table>
    <Dialog
      v-model="drawerVisible"
      :title="addFlag ? '新增字典项' : '编辑字典项'"
      :type="addFlag ? 'add' : 'edit'"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <ItemForm ref="itemFormRef" :edit-data="editRow" :dic-id="dictData?.id" />
    </Dialog>
  </div>
</template>

