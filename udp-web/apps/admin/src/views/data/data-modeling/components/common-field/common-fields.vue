<script lang="ts" setup>
import type { ActionButton, TableColumn } from '@udp/component-ui';

import type { CommonField } from '#/api/data-modeling/types';

import { computed, reactive, ref } from 'vue';

import { Dialog, IconButton, Table, useTable } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import {
  createCommonField,
  deleteCommonField,
  getCommonFieldList,
  updateCommonField,
} from '#/api/data-modeling';

import CommonFieldForm from './common-field-form.vue';

// 列表信息
const columns = reactive<TableColumn[]>([
  { prop: 'columnName', label: '列名', minWidth: 120 },
  { prop: 'columnType', label: '类型', minWidth: 100 },
  {
    prop: 'columnLength',
    label: '长度',
    minWidth: 80,
    formatter: (row: CommonField) =>
      row.columnLength && row.columnLength !== 0 ? row.columnLength : '-',
  },
  {
    prop: 'isAllowNull',
    label: '允许空',
    minWidth: 80,
    formatter: (row: CommonField) => (row.isAllowNull ? '是' : '否'),
  },
  { prop: 'description', label: '说明', minWidth: 150 },
]);

// 使用 Hook
const { loading, data, refresh, deleteRow } = useTable({
  api: {
    list: () => getCommonFieldList(),
    delete: (id: string) => deleteCommonField(id),
  },
});

const commonFieldNameList = computed(() =>
  data.value
    .map((item) => item.columnName)
    .filter((item) => item !== editRow.value?.columnName),
);

// 操作按钮
const actionBtns = [
  {
    text: '编辑',
    type: 'primary',
    link: true,
    onClick: (row: any) => handleAction('edit', row as CommonField),
  },
  {
    text: '删除',
    type: 'danger',
    link: true,
    onClick: (row: any) => deleteRow(row),
  },
] as ActionButton[];

/** 新增/编辑弹窗 */
const commonFieldFormRef = ref();
const innerDrawerVisible = ref(false);
const editRow = ref<CommonField>();
const drawerType = ref<'add' | 'edit'>('add');
const drawerTitle = computed(() => {
  return drawerType.value === 'add' ? '新增常用字段' : '编辑常用字段';
});

function handleAction(type: 'add' | 'edit', row?: CommonField) {
  drawerType.value = type;
  editRow.value = row ? { ...row } : undefined;
  innerDrawerVisible.value = true;
}

async function handleDrawerConfirm() {
  try {
    const data = await commonFieldFormRef.value?.submit();
    if (!data) {
      return;
    }
    await (drawerType.value === 'add'
      ? createCommonField(data)
      : updateCommonField(data));
    refresh();
    handleDrawerClosed();
    ElMessage.success(`${drawerTitle.value}成功`);
  } catch {
  }
}

function handleDrawerClosed() {
  innerDrawerVisible.value = false;
  editRow.value = undefined;
}

defineExpose({
  refresh,
});
</script>

<template>
  <div class="common-fields-container h-full w-full">
    <Table
      :data="data"
      :columns="columns"
      :loading="loading"
      show-toolbar
      :show-pagination="false"
      show-action
      :show-layout="false"
      layout-type="table"
      action-width="160px"
      @refresh="refresh"
      :column-action-btns="actionBtns"
    >
      <template #top-actions>
        <IconButton type="primary" icon-type="add" @click="handleAction('add')">
          新增字段
        </IconButton>
      </template>
    </Table>

    <Dialog
      v-model="innerDrawerVisible"
      :title="drawerTitle"
      :type="drawerType"
      width="600px"
      :show-confirm-button="true"
      @confirm="handleDrawerConfirm"
      @closed="handleDrawerClosed"
    >
      <CommonFieldForm
        ref="commonFieldFormRef"
        :common-field-name-list="commonFieldNameList"
        :edit-data="editRow"
        :type="drawerType"
      />
    </Dialog>
  </div>
</template>

<style scoped>
.common-fields-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
}

.common-fields-container :deep(.el-table) {
  flex: 1;
  height: calc(100% - 60px);
}

.common-fields-container :deep(.el-table__body-wrapper) {
  height: calc(100% - 40px);
  overflow-y: auto;
}
</style>
