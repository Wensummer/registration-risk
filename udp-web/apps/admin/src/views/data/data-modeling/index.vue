<script lang="ts" setup>
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { DataModeling } from '#/api/data-modeling/types';

import { computed, onMounted, reactive, ref } from 'vue';

import {
  BusinessFilterBar,
  Dialog,
  Drawer,
  Icon,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';

import { ElMessage, ElMessageBox } from 'element-plus';

import { getDataConnectPage } from '#/api/data-connect';
import {
  deleteDataModeling,
  getDataModelingList,
  syncModel2Table,
} from '#/api/data-modeling';
import { MainContainer } from '#/components/main-container';

import CommonFields from './components/common-field/common-fields.vue';
import DataModelingForm from './components/data-modeling-form.vue';
import DataPreview from './components/data-preview.vue';

const linkOptions = ref([]);

// 查询
const searchParams = ref({});
const filterItems = computed<BusinessFilterItem[]>(() => [
  {
    prop: 'modelName',
    type: 'input',
    width: 260,
    placeholder: '请输入模型名、表名',
  },
  {
    prop: 'linkId',
    label: '数据连接',
    type: 'select',
    placeholder: '请选择数据连接',
    options: linkOptions.value as any,
  },
]);

// 列表信息
const columns = reactive<TableColumn[]>([
  { prop: 'modelName', label: '模型名', minWidth: 120 },
  { prop: 'tableName', label: '表名', minWidth: 120 },
  { prop: 'linkName', label: '数据连接', minWidth: 120 },
  { prop: 'description', label: '说明', minWidth: 200 },
]);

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
  api: {
    list: (params) => getDataModelingList(params),
    delete: (id: string) => deleteDataModeling(id),
  },
});

const iconActionBtns: IconActionItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    onClick: (row: DataModeling) => handleAction('edit', row),
  },
  {
    key: 'sync',
    label: '同步模型',
    icon: 'hx-line-built-in:refresh-line',
    onClick: (row: DataModeling) => openSyncDialog(row),
    disabled: (row: DataModeling) => row.linkDeleted !== 0,
  },
  {
    key: 'preview',
    label: '打开数据',
    icon: 'mdi:database-eye-outline',
    onClick: (row: DataModeling) => openDataPreviewDrawer(row),
    disabled: (row: DataModeling) => row.linkDeleted !== 0,
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: DataModeling) => deleteRow(row),
  },
];

function getDataLinkList() {
  getDataConnectPage({
    model: {},
    current: -1,
    size: 100,
  }).then((res) => {
    linkOptions.value =
      res.records?.map((item: any) => ({
        label: item.fullName,
        value: item.id,
      })) || [];
  });
}

/** 新增/编辑弹窗 */
const dataModelingFormRef = ref();
const drawerVisible = ref(false);
const editRow = ref<DataModeling>();
const drawerType = ref<'add' | 'edit' | 'view'>('add');
const drawerTitle = computed(() => {
  if (drawerType.value === 'add') {
    return '新增数据建模';
  } else if (drawerType.value === 'edit') {
    return '编辑数据建模';
  } else {
    return `${editRow.value?.tableName}的数据`;
  }
});

function handleAction(type: 'add' | 'edit' | 'view', row?: DataModeling) {
  drawerType.value = type;
  editRow.value = row || undefined;
  drawerVisible.value = true;
}

function handleDrawerClosed(needRefresh?: boolean) {
  editRow.value = undefined;
  drawerVisible.value = false;
  if (needRefresh) {
    refresh();
  }
}

/** 数据预览 */
const dataPreviewDrawerVisible = ref(false);
function openDataPreviewDrawer(row: DataModeling) {
  drawerType.value = 'view';
  editRow.value = row;
  dataPreviewDrawerVisible.value = true;
}

/** 导入 */

// 同步模型
const syncDialogVisible = ref(false);
const asyncModel = ref(1);
const openSyncDialog = (row: DataModeling) => {
  editRow.value = row;
  asyncModel.value = 1;
  syncDialogVisible.value = true;
};
const closeSyncDialog = () => {
  editRow.value = undefined;
  asyncModel.value = 1;
  syncDialogVisible.value = false;
};
async function syncModelToTable() {
  try {
    let title = `确定要模型同步到数据库表吗？`;
    if (asyncModel.value === 2) {
      title = `确定要数据库表同步到模型吗？`;
    }
    await ElMessageBox.confirm(title, '同步确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    await syncModel2Table({
      id: editRow.value?.id || '',
      mode: asyncModel.value,
    });
    ElMessage.success('同步成功');
    closeSyncDialog();
    refresh();
  } catch {
    console.log('同步失败');
  }
}

/** 常用字段抽屉 */
const commonFieldsDrawerVisible = ref(false);
const commonFieldsRef = ref();

function handleCommonFields() {
  commonFieldsDrawerVisible.value = true;
}

const handleFilterSearch = (params: Record<string, any>) => {
  search(params);
};

const handleFilterReset = () => {
  reset();
};

// 表格行样式
function tableRowClassName({ row }: { row: DataModeling }) {
  return row.linkDeleted !== 0 ? 'disabled-row' : '';
}

onMounted(() => {
  getDataLinkList();
});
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
        show-top-actions
        show-pagination
        show-action
        :show-layout="false"
        layout-type="table"
        action-width="140px"
        :row-class-name="tableRowClassName"
        @refresh="refresh"
        @selection-change="handleSelectionChange"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
      >
        <template #top-actions>
          <div class="flex flex-wrap items-center gap-2">
            <IconButton
              v-access:code="['account.add']"
              type="primary"
              icon-type="add"
              @click="handleAction('add')"
            >
              新增数据建模
            </IconButton>
            <IconButton icon-type="list" @click="handleCommonFields">
              常用字段
            </IconButton>
          </div>
        </template>
        <template #action="{ row }">
          <IconActionGroup :actions="iconActionBtns" :row="row" />
        </template>
      </Table>
    </div>

    <!-- 新增/编辑 -->
    <Drawer
      v-model="drawerVisible"
      :title="drawerTitle"
      :type="drawerType"
      size="1200px"
      hide-footer
      :show-confirm-button="drawerType !== 'view'"
      :cancel-text="drawerType === 'view' ? '关闭' : '取消'"
      @closed="handleDrawerClosed"
    >
      <DataModelingForm
        ref="dataModelingFormRef"
        :edit-data="editRow"
        :type="drawerType"
        @close="handleDrawerClosed"
      />
    </Drawer>

    <!-- 常用字段抽屉 -->
    <Drawer
      v-model="commonFieldsDrawerVisible"
      title="常用字段管理"
      size="900px"
      :show-confirm-button="false"
      cancel-text="关闭"
    >
      <CommonFields ref="commonFieldsRef" />
    </Drawer>

    <!-- 数据预览 -->
    <Drawer
      v-model="dataPreviewDrawerVisible"
      :title="drawerTitle"
      :type="drawerType"
      size="1300px"
      :show-confirm-button="false"
      cancel-text="关闭"
    >
      <DataPreview :edit-data="editRow" />
    </Drawer>

    <!-- 同步 -->
    <Dialog
      title="同步模型"
      v-model="syncDialogVisible"
      width="500px"
      icon="mdi:database-sync"
      @confirm="syncModelToTable"
      @cancel="closeSyncDialog"
    >
      <div class="flex w-full items-center gap-4 py-4">
        <span>请选择同步方向：</span>
        <el-radio-group v-model="asyncModel">
          <el-radio-button label="模型同步到表" :value="1" />
          <el-radio-button label="表同步到模型" :value="2" />
        </el-radio-group>
      </div>
      <div
        class="mt-2 flex w-full items-center rounded-sm border border-orange-200 bg-orange-50 p-2"
      >
        模型：
        <span class="max-w-[160px] truncate text-orange-500">{{
          editRow?.modelName
        }}</span>
        <Icon
          v-show="asyncModel === 1"
          class="mx-3"
          name="mdi:arrow-right-bold"
          size="20"
        />
        <Icon
          v-show="asyncModel === 2"
          class="mx-3"
          name="mdi:arrow-left-bold"
          size="20"
        />
        表：
        <span class="max-w-[160px] text-orange-500">{{
          editRow?.tableName
        }}</span>
      </div>
    </Dialog>
  </MainContainer>
</template>

<style scoped lang="scss">
:deep(.disabled-row) {
  color: #b3b3b3 !important;
  cursor: not-allowed;
  background-color: #f5f5f5 !important;

  td {
    color: #b3b3b3 !important;
    background-color: #f5f5f5 !important;
  }
}
</style>
