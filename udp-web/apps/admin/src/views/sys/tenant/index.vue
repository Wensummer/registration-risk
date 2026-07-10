<script setup lang="ts">
import type {
  BusinessFilterItem,
  BusinessPageTabItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { ColumnConfigType } from '#/api';

import { computed, h, onBeforeMount, reactive, ref } from 'vue';

import {
  BusinessFilterBar,
  BusinessPageTabs,
  Drawer,
  ExportButton,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';
import { useUserStore } from '@udp/stores';

import { ElMessage, ElMessageBox } from 'element-plus';

import { getTableColumns, saveTableColumns } from '#/api';
import {
  countTenantUser,
  deleteTenant,
  disableTenant,
  enableTenant,
  exportTenant,
  getTenantPage,
} from '#/api/tenant';
import type { ExportTenantParams } from '#/api/tenant/types';
import { StatusTag } from '#/components/custom-tags';
import { MainContainer } from '#/components/main-container';

import TenantForm from './components/tenant-form.vue';

const userStore = useUserStore();

// 表格引用
const tableRef = ref<InstanceType<typeof Table>>();

// 查询与状态分组
const searchParams = ref({});
const activeTenantTab = ref('all');
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'tenantName',
    type: 'input',
    width: 260,
    placeholder: '请输入名称、编码',
  },
  {
    prop: 'status',
    label: '租户状态',
    type: 'select',
    options: [
      { label: '已启用', value: 1 },
      { label: '未启用', value: 0 },
    ],
  },
];

const getTabFilter = () => {
  switch (activeTenantTab.value) {
    case 'disabled': {
      return { status: 0 };
    }
    case 'enabled': {
      return { status: 1 };
    }
    default: {
      return {};
    }
  }
};

// 列表信息
const columns = reactive<TableColumn[]>([
  { prop: 'tenantName', label: '租户名称', minWidth: 100 },
  { prop: 'code', label: '租户编码', minWidth: 100 },
  { prop: 'adminsName', label: '租户所有者', minWidth: 100 },
  {
    prop: 'permissionName',
    label: '租户权限',
    minWidth: 220,
  },
  { prop: 'createTime', label: '创建时间', minWidth: 150 },
  {
    prop: 'status',
    label: '租户状态',
    render: ({ row }: any) =>
      h(StatusTag, {
        value: Number(row.status || 0),
        activeText: '已启用',
        inactiveText: '未启用',
      }),
    width: 100,
  },
]);

// 卡片配置
const cardOptions = ref({
  title: 'tenantName',
  columns: [
    { prop: 'code', label: '租户编号', className: 'w-full' },
    {
      prop: 'status',
      label: '状态',
      className: 'w-full',
      render: ({ row }: any) => {
        return h('span', {}, Number(row.status) === 1 ? '已启用' : '未启用');
      },
    },
    { prop: 'adminsName', label: '租户所有者', className: 'w-full' },
  ],
  showActions: true,
  isEdit: true,
  isDelete: true,
  onEdit: (row: any, index: number) => handleEdit(row, index),
  onDelete: (row: any) => handleDelete(row),
});

// 配置 API
const api = {
  list: (params: any) => getTenantPage(params),
  delete: (id: string) => deleteTenant(id),
};

// 使用 Hook
const {
  loading,
  data,
  pagination,
  refresh,
  reset: tableReset,
  search,
  deleteRow,
  handleSizeChange,
  handleCurrentPageChange,
  handleSelectionChange,
} = useTable({
  api,
});

const tenantTabItems = computed<BusinessPageTabItem[]>(() => {
  const rows = data.value || [];
  return [
    { label: '全部租户', value: 'all', count: pagination.total },
    {
      label: '已启用',
      value: 'enabled',
      count: rows.filter((item) => Number(item.status) === 1).length,
    },
    {
      label: '未启用',
      value: 'disabled',
      count: rows.filter((item) => Number(item.status) === 0).length,
    },
  ];
});

const handleFilterSearch = (params: Record<string, any>) => {
  search({
    ...params,
    ...getTabFilter(),
  });
};

const handleFilterReset = () => {
  activeTenantTab.value = 'all';
  reset();
};

const handleTenantTabChange = () => {
  search({
    ...searchParams.value,
    ...getTabFilter(),
  });
};

// 列设置查询
const columnConfig = ref<ColumnConfigType>();
const getColumnConfig = () => {
  getTableColumns('tenant').then((res) => {
    columnConfig.value = res;
    if (res.accountGridArr && res.accountGridArr.length > 0) {
      columns.forEach((item, index) => {
        const column = res.accountGridArr?.find((c) => c.prop === item.prop);
        item.hidden = column?.hidden || false;
        item.sort = column?.sort || (index + 1);
      });
      columns.sort((a, b) => (a.sort || 1) - (b.sort || 1));
    }
  });
};
const saveColumnConfig = async (
  newColumns: {
    hidden: boolean;
    prop: string;
    sort: number;
  }[],
) => {
  try {
    const res = await saveTableColumns({
      id: columnConfig.value?.id,
      accountId: userStore.accountInfo!.id,
      type: 'tenant',
      accountGridArr: newColumns,
    });
    columnConfig.value = {
      ...columnConfig.value,
      id: res.id,
    };
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};

// 自定义重置函数
const reset = () => {
  // 清空搜索参数
  searchParams.value = {};
  // 调用表格重置
  tableReset();
};

const drawerVisible = ref(false);
const tenantFormRef = ref<typeof TenantForm>();

const handleAdd = () => {
  drawerVisible.value = true;
};

const editRow = ref<any>(null);
const isEdit = computed(() => !!editRow.value?.id);

const handleEdit = (row: any, index?: number) => {
  console.log('handleEdit', row, index);
  editRow.value = row;
  drawerVisible.value = true;
};

// 处理启用/禁用状态切换
const handleToggleStatus = async (row: any) => {
  const currentStatus = Number(row.status);
  const newStatus = currentStatus === 1 ? 0 : 1;
  const statusText = newStatus === 1 ? '启用' : '停用';

  try {
    await ElMessageBox.confirm(`确定要${statusText}这条数据吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });

    // 调用后端API接口
    await (newStatus === 1 ? enableTenant(row.id) : disableTenant(row.id));

    ElMessage.success(`${statusText}成功`);

    // 刷新数据
    refresh();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('状态切换失败:', error);
    }
  }
};

const handleAddSuccess = async () => {
  const flag = await tenantFormRef.value?.handleSubmit();
  if (flag) {
    drawerVisible.value = false; // 直接关闭窗口
    refresh(); // 刷新列表
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};
const handleDelete = async (row: any) => {
  try {
    // 获取租户用户数量
    await countTenantUser(row.id);
    await ElMessageBox.confirm(
      '确定要删除这条数据吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      },
    );
    await deleteRow(row, true);
    refresh();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error);
    }
  }
};

const iconActionBtns: IconActionItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    access: ['tenant.update'],
    onClick: (row: any) => handleEdit(row),
  },
  {
    key: 'disable',
    label: '停用',
    icon: 'hx-line-built-in:forbid-line',
    type: 'danger',
    show: (row: any) => Number(row.status) === 1,
    onClick: (row: any) => handleToggleStatus(row),
  },
  {
    key: 'enable',
    label: '启用',
    icon: 'hx-line-built-in:checkbox-circle-line',
    type: 'primary',
    show: (row: any) => Number(row.status) !== 1,
    onClick: (row: any) => handleToggleStatus(row),
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    access: ['tenant.delete'],
    onClick: (row: any) => handleDelete(row),
  },
];

// 计算导出参数
const exportParams = computed<ExportTenantParams>(() => {
  // 获取表格当前显示的列
  const normalizedColumns = tableRef.value?.normalizedColumns || [];

  return {
    // 查询条件（必选）
    queryCondition: {
      ...(searchParams.value || {}),
      ...getTabFilter(),
    },
    // 选择导出的字段列表，使用表格当前显示的列（必选）
    selectedFields: normalizedColumns
      .filter((item: any) => !item.hidden)
      .map((item: any) => item.prop),
    // 文件名（必选）
    fileName: '租户数据.xlsx',
  };
});

onBeforeMount(() => {
  getColumnConfig();
});
</script>

<template>
  <MainContainer>
    <div class="flex h-full w-full flex-col overflow-hidden bg-background">
      <BusinessPageTabs
        v-model="activeTenantTab"
        :items="tenantTabItems"
        @change="handleTenantTabChange"
      />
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
        layout-type="table"
        action-width="160px"
        action-fixed="right"
        :save-column-config="saveColumnConfig"
        @refresh="refresh"
        @selection-change="handleSelectionChange"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
      >
        <template #top-actions>
          <div class="flex flex-wrap items-center gap-2">
            <IconButton
              v-access:code="['tenant.add']"
              type="primary"
              icon-type="add"
              @click="handleAdd"
            >
              新增租户
            </IconButton>
            <ExportButton
              :export-api="exportTenant"
              :params="exportParams"
              text="导出"
              loading-type="progress"
              :show-progress="true"
              :min-loading-time="1200"
              success-message="租户数据导出成功"
              error-message="租户数据导出失败，请重试"
            />
          </div>
        </template>

        <template #action="{ row }">
          <IconActionGroup :actions="iconActionBtns" :row="row" />
        </template>

        <!-- 卡片操作 -->
        <template #card-actions="{ row, $index, isHover }">
          <div class="flex w-full items-center justify-between">
            <div class="flex items-center">
              <IconButton
                :type="isHover ? 'primary' : 'default'"
                link
                @click="handleEdit(row, $index)"
                icon-type="edit"
              >
                编辑
              </IconButton>
              <IconButton
                :type="isHover ? 'danger' : 'default'"
                link
                @click="handleDelete(row)"
                icon-type="delete"
              >
                删除
              </IconButton>
            </div>
            <el-switch
              :model-value="Number(row.status)"
              inline-prompt
              :active-value="1"
              :inactive-value="0"
              active-text="开"
              inactive-text="关"
              @change="handleToggleStatus(row)"
            />
          </div>
        </template>
      </Table>
    </div>
    <Drawer
      v-model="drawerVisible"
      :title="isEdit ? '编辑租户' : '新增租户'"
      :type="isEdit ? 'edit' : 'add'"
      size="600px"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <TenantForm ref="tenantFormRef" :edit-data="editRow" />
    </Drawer>
  </MainContainer>
</template>

