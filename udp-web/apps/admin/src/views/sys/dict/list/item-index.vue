<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
} from '@udp/component-ui';

import { computed, ref } from 'vue';

import {
  BusinessFilterBar,
  Dialog,
  ExportButton,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';

import { deleteDicItem, deleteDicItemBatch, getDicItemList, exportItemExcel } from '#/api/dic';

import ItemForm from './item-form.vue';
import ItemImport from "./components/item-import.vue";
import dayjs from "dayjs";

const props = defineProps<{
  dictData?: any;
}>();

// 查询
const searchParams = ref({itemCode: ''});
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
  { prop: 'itemCode', label: '字典项编码', minWidth: 100 },
  { prop: 'itemValue', label: '字典值', minWidth: 100 },
  { prop: 'itemSort', label: '排序', width: 90 },
  { prop: 'itemDescription', label: '字典项描述', minWidth: 150 },
];

// 配置 API
const api = {
  list: ({ model, current, size }: any) => {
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
const addFlag = ref(true);
const itemFormRef = ref<typeof ItemForm>();

const handleAdd = () => {
  drawerVisible.value = true;
  addFlag.value = true;
};

const editRow = ref<any>(null);
const handleEdit = (row: any) => {
  editRow.value = row;
  addFlag.value = false;
  drawerVisible.value = true;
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

const importVisible = ref(false)
const itemImportRef = ref()
const handleImportConfirm = async () => {
  // 获取上传的文件
  const flag = await itemImportRef.value?.uploadFile();
  if (flag) {
    importVisible.value = false; // 关闭导入窗口
    refresh(); // 刷新列表
  }
};

const tableRef = ref();
// 计算导出参数
const exportParams = computed(() => {
  // 获取表格当前显示的列
  const normalizedColumns = tableRef.value?.normalizedColumns || [];

  return {
    fileName: `${props.dictData?.dicCode}_${props.dictData?.dicName}_字典项_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`,
    filter: searchParams.value?.itemCode?? '', // 加入当前筛选条件
    columns: normalizedColumns
      .filter((item: any) => !item.hidden)
      .map((item: any) => item.prop),
    dicId: props.dictData?.id,
  };
});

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
      ref="tableRef"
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
          <IconButton icon-type="import" @click="importVisible = true">
            导入
          </IconButton>
          <ExportButton
            :export-api="exportItemExcel"
            :params="exportParams"
            text="导出"
            loading-type="progress"
            :show-progress="true"
            :min-loading-time="1200"
            success-message="字典项数据导出成功"
            error-message="字典项数据导出失败，请重试"
          />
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
    <Dialog
      v-model="importVisible"
      title="导入字典项"
      type="import"
      @confirm="handleImportConfirm"
      @cancel="importVisible = false"
    >
      <ItemImport ref="itemImportRef" :dic-id="dictData?.id" />
    </Dialog>
  </div>
</template>

