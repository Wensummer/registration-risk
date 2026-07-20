<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { ColumnConfigType } from '#/api';
import type {
  ColumnConfigItem,
  DataConnectRow,
  DataConnectSearchParams,
} from '#/api/data-connect/types';

import { computed, h, onBeforeMount, reactive, ref } from 'vue';

import {
  BusinessFilterBar,
  Drawer,
  Icon,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';
import { useUserStore } from '@udp/stores';

import { getTableColumns, saveTableColumns } from '#/api';
import {
  deleteDataConnect,
  exportDataContect,
  getDataConnectPage,
} from '#/api/data-connect';
import { MainContainer } from '#/components/main-container';
import { exportExcelFile } from '#/utils';
import DataConnectForm from '#/views/data/data-connect/data-connect-form.vue';

import {
  COLUMN_CONFIG_TYPE,
  DB_TYPE_ICON_MAP,
  DB_TYPE_OPTIONS,
} from './constants';

/**
 * 带渲染函数的表格列配置
 */
interface DataConnectTableColumn extends TableColumn {
  render?: (params: { row: DataConnectRow }) => unknown;
}

/**
 * 导出参数类型
 */
interface ExportParams {
  model: {
    selectedFields?: string[];
    [key: string]: unknown;
  };
  current: number;
  fileName: string;
}

const userStore = useUserStore();

// 表格引用
const tableRef = ref<InstanceType<typeof Table>>();

// 查询参数
const searchParams = ref<DataConnectSearchParams>({});

// 筛选项配置
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'fullName',
    type: 'input',
    width: 260,
    placeholder: '请输入连接名称、主机地址、创建人',
  },
  {
    prop: 'dbType',
    label: '连接驱动',
    type: 'select',
    options: [...DB_TYPE_OPTIONS],
  },
];

// 表格列配置
const columns = reactive<DataConnectTableColumn[]>([
  { prop: 'fullName', label: '连接名称' },
  {
    prop: 'dbType',
    label: '连接驱动',
    render: ({ row }: { row: DataConnectRow }) =>
      h('div', { class: 'flex items-center gap-2' }, [
        h(Icon, {
          name: DB_TYPE_ICON_MAP[row.dbType] || 'mdi:database',
          size: 16,
          class: 'text-primary',
        }),
        h('span', {}, row.dbType),
      ]),
  },
  { prop: 'host', label: '主机地址' },
  { prop: 'port', label: '端口' },
  { prop: 'nickName', label: '创建人' },
  { prop: 'createTime', label: '创建时间' },
  { prop: 'updateTime', label: '最后修改时间' },
]);

// API 配置
const api = {
  list: (params: any) => {
    const { current, size, model } = params;
    const pageParam = {
      model: {
        ...model,
      },
      current,
      size,
    };
    return getDataConnectPage(pageParam);
  },
  delete: (id: string) => deleteDataConnect({ id }),
};

// 使用表格 Hook
const {
  loading,
  data,
  pagination,
  refresh,
  reset,
  search,
  deleteRow,
  batchDelete,
  handleSizeChange,
  handleCurrentPageChange,
  handleSelectionChange,
} = useTable({
  api,
});

const handleFilterSearch = (params: Record<string, any>) => {
  search(params);
};

const handleFilterReset = () => {
  reset();
};

// 列配置相关
const columnConfig = ref<ColumnConfigType>();

/**
 * 获取列配置
 */
const getColumnConfig = () => {
  getTableColumns(COLUMN_CONFIG_TYPE).then((res) => {
    columnConfig.value = res;
    if (res.accountGridArr && res.accountGridArr.length > 0) {
      columns.forEach((item, index) => {
        const column = res.accountGridArr?.find((c) => c.prop === item.prop);
        item.hidden = column?.hidden || false;
        item.sort = column?.sort || index + 1;
      });
      columns.sort((a, b) => (a.sort || 1) - (b.sort || 1));
    }
  });
};

/**
 * 保存列配置
 */
const saveColumnConfig = async (newColumns: ColumnConfigItem[]) => {
  try {
    const res = await saveTableColumns({
      id: columnConfig.value?.id,
      accountId: userStore.accountInfo!.id,
      type: COLUMN_CONFIG_TYPE,
      accountGridArr: newColumns,
    });
    columnConfig.value = {
      ...columnConfig.value!,
      id: res.id,
    };
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * 处理表格选择变更
 */
const handleTableSelectionChange = (selection: DataConnectRow[]) => {
  handleSelectionChange(selection);
};

// 抽屉相关
const drawerVisible = ref(false);
const exampleFormRef = ref<typeof DataConnectForm>();
const editRow = ref<DataConnectRow | null>(null);

/**
 * 新增连接
 */
const handleAdd = () => {
  drawerVisible.value = true;
};

/**
 * 编辑连接
 */
const handleEdit = (row: DataConnectRow) => {
  editRow.value = row;
  drawerVisible.value = true;
};

/**
 * 判断是否为编辑模式
 */
const isEdit = computed(() => !!editRow.value?.id);

/**
 * 处理新增/编辑成功
 */
const handleAddSuccess = async () => {
  const flag = await exampleFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

/**
 * 处理抽屉关闭
 */
const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};

const iconActionBtns: IconActionItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    onClick: (row: DataConnectRow) => handleEdit(row),
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: DataConnectRow) => deleteRow(row),
  },
];

const cardOptions = ref({
  title: 'fullName',
  icon: 'mdi:database-outline',
  columns: [
    {
      prop: 'dbType',
      label: '连接驱动',
      className: 'w-full truncate',
      render: ({ row }: { row: DataConnectRow }) =>
        h('div', { class: 'flex items-center gap-2' }, [
          h(Icon, {
            name: DB_TYPE_ICON_MAP[row.dbType] || 'mdi:database',
            size: 16,
            class: 'text-primary',
          }),
          h('span', {}, row.dbType),
        ]),
    },
    { prop: 'host', label: '主机地址', className: 'w-full truncate' },
    { prop: 'port', label: '端口', className: 'w-full truncate' },
    { prop: 'createTime', label: '创建时间', className: 'w-full truncate' },
  ],
  showActions: true,
});

/**
 * 导出数据连接
 */
const handleExport = async () => {
  // 获取表格当前显示的列
  const normalizedColumns = tableRef.value?.normalizedColumns || [];

  // 构建导出参数
  const exportParams: ExportParams = {
    model: {
      ...searchParams.value,
      selectedFields: normalizedColumns
        .filter((item: any) => !item.hidden)
        .map((item: any) => item.prop),
    },
    current: -1,
    fileName: '数据连接.xlsx',
  };

  // 使用通用导出工具函数
  await exportExcelFile(exportDataContect, exportParams);
};

// 生命周期
onBeforeMount(() => {
  getColumnConfig();
});
</script>

<template>
  <MainContainer>
    <div class="bg-background flex h-full w-full flex-col overflow-hidden">
      <BusinessFilterBar
        v-model="searchParams"
        :items="filterItems"
        :loading="loading"
        @search="handleFilterSearch"
        @reset="handleFilterReset"
      />
      <Table
        ref="tableRef"
        :data="data"
        :columns="columns"
        :card-options="cardOptions"
        :loading="loading"
        :pagination="pagination"
        show-toolbar
        show-top-actions
        show-pagination
        show-action
        :show-layout="true"
        layout-type="table"
        action-width="110px"
        :on-batch-delete="batchDelete"
        :save-column-config="saveColumnConfig"
        @refresh="refresh"
        @selection-change="
          (selection) =>
            handleTableSelectionChange(selection as DataConnectRow[])
        "
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
      >
        <template #top-actions>
          <div class="flex flex-wrap items-center gap-2">
            <IconButton type="primary" icon-type="add" @click="handleAdd">
              新增连接
            </IconButton>
            <IconButton icon-type="export" @click="handleExport">
              导出
            </IconButton>
          </div>
        </template>
        <template #action="{ row }">
          <IconActionGroup :actions="iconActionBtns" :row="row" />
        </template>
        <template #card-actions="{ row }">
          <IconActionGroup :actions="iconActionBtns" :row="row" />
        </template>
      </Table>
    </div>
    <Drawer
      v-model="drawerVisible"
      :title="isEdit ? '编辑连接' : '新增连接'"
      :type="isEdit ? 'edit' : 'add'"
      size="808px"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <DataConnectForm
        ref="exampleFormRef"
        :edit-data="(editRow as any) || undefined"
      />
    </Drawer>
  </MainContainer>
</template>
