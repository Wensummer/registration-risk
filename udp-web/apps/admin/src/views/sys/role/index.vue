<script setup lang="ts">
import type {
  BusinessFilterItem,
  BusinessPageTabItem,
  IconActionItem,
  MetricCardItem,
  TableColumn,
} from '@udp/component-ui';

import type { ColumnConfigType } from '#/api';
import type { Account } from '#/api/account/types';

import { computed, h, onBeforeMount, reactive, ref } from 'vue';

import {
  BusinessAlert,
  BusinessFilterBar,
  BusinessPageTabs,
  Dialog,
  Drawer,
  ExportButton,
  IconActionGroup,
  IconButton,
  MetricCardGrid,
  Table,
  useTable,
} from '@udp/component-ui';
import { useUserStore } from '@udp/stores';

import { ElMessage, ElMessageBox } from 'element-plus';

import { getTableColumns, saveTableColumns } from '#/api';
import {
  checkAccounts,
  createAccountRole,
  deleteBatchRole,
  deleteRole,
  exportRole,
  type ExportRoleParams,
  getRoleList,
  updateRoleStatus,
} from '#/api/role';
import { StatusTag } from '#/components/custom-tags';
import { MainContainer } from '#/components/main-container';
import { OrganAccountSelect } from '#/components/organ-account-select';

import RoleForm from './components/role-form.vue';
import RoleInfoCell from './components/role-info-cell.vue';
import RolePermission from './components/role-permission.vue';
import RoleTypeTag from './components/role-type-tag.vue';

const userStore = useUserStore();

const accountType = computed(() => userStore.accountInfo?.type);

type RoleExportButtonParams = ExportRoleParams & {
  columns: string[];
  fileName: string;
  filter: Record<string, any>;
};

// 表格引用
const tableRef = ref<InstanceType<typeof Table>>();
// 部门树相关
const selectedDepartmentId = ref<null | string>(null);

// 查询与状态分组
const searchParams = ref({});
const activeRoleTab = ref('all');
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'nameCode',
    type: 'input',
    width: 240,
    placeholder: '请输入角色名称、编码',
  },
  {
    prop: 'roleType',
    label: '角色类型',
    type: 'select',
    options: [
      { label: '普通角色', value: 0 },
      { label: '系统角色', value: 1 },
    ],
  },
  {
    prop: 'roleStatus',
    label: '角色状态',
    type: 'select',
    options: [
      { label: '已启用', value: 1 },
      { label: '未启用', value: 0 },
    ],
  },
];

const getTabFilter = () => {
  switch (activeRoleTab.value) {
    case 'disabled': {
      return { roleStatus: 0 };
    }
    case 'enabled': {
      return { roleStatus: 1 };
    }
    case 'normal': {
      return { roleType: 0 };
    }
    case 'system': {
      return { roleType: 1 };
    }
    default: {
      return {};
    }
  }
};

// 列表信息
const columns = reactive<TableColumn[]>([
  {
    prop: 'name',
    label: '角色信息',
    minWidth: 180,
    render: ({ row }: { row: any }) =>
      h(RoleInfoCell, {
        roleName: row.name,
      }),
  },
  { prop: 'roleCode', label: '角色编码', minWidth: 140 },
  {
    prop: 'roleType',
    label: '角色类型',
    width: 110,
    render: ({ row }: { row: any }) =>
      h(RoleTypeTag, {
        value: row.roleType,
      }),
  },
  {
    prop: 'departNames',
    label: '所属组织',
    minWidth: 160,
    render: ({ row }: { row: any }) => {
      if (!row.departNames || row.departNames.length === 0) {
        return h('span', {}, '-');
      }

      const firstDepartment = row.departNames[0];
      const count = row.departNames.length;

      return count === 1
        ? h('span', {}, firstDepartment)
        : h('span', {}, `${firstDepartment} 等${count}个组织`);
    },
  },
  {
    prop: 'accountNum',
    label: '角色成员',
    width: 100,
    render: ({ row }: { row: any }) =>
      h('span', { class: 'text-primary font-medium' }, row.accountNum || 0),
  },
  {
    prop: 'menuBindNum',
    label: '菜单绑定',
    width: 100,
    render: ({ row }: { row: any }) =>
      h('span', { class: 'text-primary font-medium' }, row.menuBindNum || 0),
  },
  { prop: 'createTime', label: '创建时间', minWidth: 150 },
  {
    prop: 'roleStatus',
    label: '角色状态',
    width: 110,
    render: ({ row }: { row: any }) =>
      h(StatusTag, {
        value: row.roleStatus || 0,
        activeValue: 1,
        inactiveValue: 0,
        activeText: '已启用',
        inactiveText: '未启用',
      }),
  },
]);

// 卡片配置
const cardOptions = ref({
  title: 'name',
  icon: 'carbon:user-role',
  columns: [
    {
      prop: 'roleStatus',
      label: '状态',
      className: 'w-full',
      render: ({ row }: { row: any }) => {
        return h('span', {}, row.roleStatus === 1 ? '已启用' : '未启用');
      },
    },
    { prop: 'roleCode', label: '角色编码', className: 'w-full' },
    {
      prop: 'accountNum',
      label: '角色成员',
      className: 'w-full',
      render: ({ row }: { row: any }) => {
        return h('span', {}, row.accountNum || 0);
      },
    },
    {
      prop: 'menuBindNum',
      label: '菜单绑定',
      className: 'w-[calc(100%-100px)]',
      render: ({ row }: { row: any }) => {
        return h('span', {}, row.menuBindNum || 0);
      },
    },
  ],
  badge: {
    prop: 'roleType',
    label: '角色类型',
    render: ({ row }: { row: any }) => {
      return h(
        'div',
        {
          class:
            +row.roleType === 1
              ? 'w-full h-full text-orange-500 text-sm bg-orange-100 rounded-es-[calc(var(--radius)+6px)] rounded-se-[calc(var(--radius)+6px)] px-4 py-2'
              : 'w-full h-full text-gray-500 text-sm bg-gray-100 rounded-es-[calc(var(--radius)+6px)] rounded-se-[calc(var(--radius)+6px)] px-4 py-2',
        },
        row.roleType === 1 ? '系统角色' : '普通角色',
      );
    },
  },
  showActions: true,
  isEdit: true,
  isDelete: true,
  onEdit: (row: any, index: number) => handleEdit(row, index),
  onDelete: (row: any, showConfirm: boolean) => deleteRow(row, showConfirm),
});

// 配置 API
const api = {
  list: (params: any) => {
    // 构造分页参数
    const { current, size, model } = params;
    const pageParam = {
      model: {
        ...model,
        departId: selectedDepartmentId.value || params.departId || undefined,
      },
      current,
      size,
    };
    return getRoleList(pageParam);
  },
  delete: (id: string) => deleteRole({ id }),
  batchDelete: (roleIds: string[]) => deleteBatchRole({ roleIds }),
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
  batchDelete,
  handleSizeChange,
  handleCurrentPageChange,
  handleSelectionChange,
} = useTable({
  api,
});

// 选中的角色行
const selectedRoleIds = ref<any[]>([]);
const hasSelectedRoles = computed(() => selectedRoleIds.value.length > 0);

const roleTabItems = computed<BusinessPageTabItem[]>(() => {
  const rows = data.value || [];
  return [
    { label: '全部角色', value: 'all', count: pagination.total },
    {
      label: '已启用',
      value: 'enabled',
      count: rows.filter((item) => item.roleStatus === 1).length,
    },
    {
      label: '已停用',
      value: 'disabled',
      count: rows.filter((item) => item.roleStatus === 0).length,
    },
    {
      label: '系统角色',
      value: 'system',
      count: rows.filter((item) => Number(item.roleType) === 1).length,
    },
    {
      label: '普通角色',
      value: 'normal',
      count: rows.filter((item) => Number(item.roleType) === 0).length,
    },
  ];
});

const metricItems = computed<MetricCardItem[]>(() => {
  const rows = data.value || [];
  const enabledCount = rows.filter((item) => item.roleStatus === 1).length;
  const disabledCount = rows.filter((item) => item.roleStatus === 0).length;
  const systemCount = rows.filter((item) => Number(item.roleType) === 1).length;
  const normalCount = rows.filter((item) => Number(item.roleType) === 0).length;
  const noPermissionCount = rows.filter(
    (item) => Number(item.menuBindNum || 0) === 0,
  ).length;

  return [
    {
      title: '角色总数',
      value: pagination.total,
      description: '全部分页结果',
      label: `${rows.length} 条/当前页`,
      tone: 'blue',
      icon: 'carbon:user-role',
    },
    {
      title: '已启用',
      value: enabledCount,
      description: '当前页统计',
      tone: 'green',
      icon: 'hx-line-built-in:checkbox-circle-line',
    },
    {
      title: '已停用',
      value: disabledCount,
      description: '当前页统计',
      tone: 'orange',
      icon: 'hx-line-built-in:forbid-line',
    },
    {
      title: '系统角色',
      value: systemCount,
      description: `普通角色 ${normalCount}`,
      tone: 'purple',
      icon: 'hx-line-built-in:shield-user-line',
    },
    {
      title: '未配置权限',
      value: noPermissionCount,
      description: '当前页菜单绑定为 0',
      tone: noPermissionCount > 0 ? 'red' : 'green',
      icon: 'icon-park-outline:permissions',
    },
  ];
});

const roleAlerts = computed(() => {
  const rows = data.value || [];
  const disabledBoundCount = rows.filter(
    (item) => item.roleStatus === 0 && Number(item.accountNum || 0) > 0,
  ).length;
  const noPermissionCount = rows.filter(
    (item) => Number(item.menuBindNum || 0) === 0,
  ).length;
  const alerts: Array<{
    description: string;
    title: string;
    type: 'danger' | 'warning';
  }> = [];

  if (disabledBoundCount > 0) {
    alerts.push({
      type: 'danger',
      title: '角色风险：',
      description: `当前页有 ${disabledBoundCount} 个停用角色仍绑定成员，请检查成员授权。`,
    });
  }

  if (noPermissionCount > 0) {
    alerts.push({
      type: 'warning',
      title: '配置提醒：',
      description: `当前页有 ${noPermissionCount} 个角色未绑定菜单权限，建议补充权限范围。`,
    });
  }

  return alerts;
});

const handleFilterSearch = (params: Record<string, any>) => {
  search({
    ...params,
    ...getTabFilter(),
  });
};

const handleFilterReset = () => {
  activeRoleTab.value = 'all';
  reset();
};

const handleRoleTabChange = () => {
  search({
    ...searchParams.value,
    ...getTabFilter(),
  });
};

const handleBatchStatus = async (roleStatus: number) => {
  if (!hasSelectedRoles.value) {
    ElMessage.warning('请选择要操作的角色');
    return;
  }

  try {
    const action = roleStatus === 1 ? '启用' : '停用';
    await ElMessageBox.confirm(`确定要批量${action}选中角色吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    await Promise.all(
      selectedRoleIds.value.map((row) =>
        updateRoleStatus({
          id: row.id,
          roleStatus,
        }),
      ),
    );
    ElMessage.success(`批量${action}成功`);
    selectedRoleIds.value = [];
    tableRef.value?.clearSelection();
    refresh();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量更新角色状态失败:', error);
    }
  }
};

const iconActionBtns: IconActionItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    access: ['role.update'],
    disabled: (row: any) =>
      row.roleType !== 0 && accountType.value !== 1 && accountType.value !== 0,
    onClick: (row: any) => handleEdit(row),
  },
  {
    key: 'member',
    label: '角色成员',
    icon: 'hx-line-built-in:user-3-line',
    disabled: (row: any) => row.roleStatus === 0,
    onClick: (row: any) => openRoleMemberDialog(row),
  },
  {
    key: 'permission',
    label: '角色权限',
    icon: 'icon-park-outline:permissions',
    disabled: (row: any) => row.roleStatus === 0,
    onClick: (row: any) => openRolePermissionDrawer(row),
  },
  {
    key: 'toggle',
    label: '启用/停用',
    icon: 'hx-line-built-in:refresh-line',
    onClick: (row: any) => handleDisable(row),
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    access: ['role.delete'],
    disabled: (row: any) =>
      row.roleType !== 0 && accountType.value !== 1 && accountType.value !== 0,
    onClick: (row: any) => deleteRow(row, true),
  },
];

// 列设置查询
const columnConfig = ref<ColumnConfigType>();
const getColumnConfig = () => {
  getTableColumns('role').then((res) => {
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
      type: 'role',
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

// 处理表格选择变更
const handleTableSelectionChange = (selection: any[]) => {
  selectedRoleIds.value = selection;
  handleSelectionChange(selection);
};

const drawerVisible = ref(false);
const exampleFormRef = ref<typeof RoleForm>();
const handleAdd = () => {
  drawerVisible.value = true;
};

const editRow = ref<any>(null);
const handleEdit = (row: any, index?: number) => {
  console.log('handleEdit', row, index);
  editRow.value = row;
  drawerVisible.value = true;
};

const handleAddSuccess = async () => {
  const flag = await exampleFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};

// 角色成员相关
const roleMemberVisible = ref(false);
const currentRoleId = ref('');
const selectedMembers = ref<Account[]>([]);
const organAccountSelectRef = ref();

// 打开角色成员弹窗
const openRoleMemberDialog = async (row: any) => {
  try {
    const res = await checkAccounts({ roleId: row.id });
    selectedMembers.value = res?.accountRoleModels || [];
    currentRoleId.value = row.id;
    roleMemberVisible.value = true;
  } catch (error) {
    console.error('Failed to open role member dialog:', error);
  }
};

const handleRoleMemberConfirm = async () => {
  try {
    const selections = organAccountSelectRef.value.selections();
    await createAccountRole({
      roleId: currentRoleId.value,
      userIds: selections?.map((item: Account) => item.id) || [],
    });

    ElMessage.success('角色成员设置成功');

    currentRoleId.value = '';
    selectedMembers.value = [];
    roleMemberVisible.value = false;
  } catch (error) {
    console.error('Failed to save role members:', error);
  }
};

// 角色权限相关
const rolePermissionVisible = ref(false);

const currentRoleInfo = ref<any>(null);

const isEdit = computed(() => !!editRow.value?.id);

// 打开角色权限抽屉
const openRolePermissionDrawer = (row: any) => {
  currentRoleInfo.value = row;
  rolePermissionVisible.value = true;
};

// 启用停用角色
const handleDisable = async (row: any) => {
  try {
    const action = row.roleStatus === 1 ? '停用' : '启用';
    await ElMessageBox.confirm(
      `确定要${action}这条数据吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      },
    );
    const updateStatus = {
      id: row.id,
      roleStatus: action === '启用' ? 1 : 0,
    };
    await updateRoleStatus(updateStatus);
    ElMessage.success(`${action}成功`);
    refresh();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('操作失败:', error);
    }
  }
};

// 计算导出参数
const exportParams = computed<RoleExportButtonParams>(() => {
  // 获取表格当前显示的列
  const normalizedColumns = tableRef.value?.normalizedColumns || [];
  const selectedFields = normalizedColumns
    .filter((item: any) => !item.hidden)
    .map((item: any) => item.prop);

  return {
    model: {
      ...searchParams.value,
      ...getTabFilter(),
      selectedFields,
    },
    current: -1,
    // 文件名
    fileName: '角色管理.xlsx',
    filter: searchParams.value,
    columns: selectedFields,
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
        v-model="activeRoleTab"
        :items="roleTabItems"
        @change="handleRoleTabChange"
      />
      <BusinessFilterBar
        v-model="searchParams"
        :items="filterItems"
        :loading="loading"
        @search="handleFilterSearch"
        @reset="handleFilterReset"
      />
      <div class="space-y-4 border-b px-4 py-4">
        <MetricCardGrid :items="metricItems" />
        <div v-if="roleAlerts.length > 0" class="space-y-3">
          <BusinessAlert
            v-for="alert in roleAlerts"
            :key="`${alert.type}-${alert.description}`"
            :description="alert.description"
            :title="alert.title"
            :type="alert.type"
          />
        </div>
      </div>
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
        action-width="180px"
        :save-column-config="saveColumnConfig"
        @refresh="refresh"
        @selection-change="handleTableSelectionChange"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
        :on-edit="handleEdit"
        :on-delete="deleteRow"
        :on-batch-delete="batchDelete"
      >
        <template #top-actions>
          <div class="flex flex-wrap items-center gap-2">
            <IconButton
              v-access:code="['role.add']"
              type="primary"
              icon-type="add"
              @click="handleAdd"
            >
              新增角色
            </IconButton>
            <ExportButton
              :export-api="exportRole"
              :params="exportParams"
              text="导出"
              loading-type="progress"
              :show-progress="true"
              :min-loading-time="1200"
              success-message="角色数据导出成功"
              error-message="角色数据导出失败，请重试"
            />
          </div>
        </template>

        <template #action="{ row }">
          <IconActionGroup :actions="iconActionBtns" :row="row" />
        </template>

        <!-- 卡片操作 -->
        <template #card-actions="{ row, isHover }">
          <div class="flex w-full items-center justify-between">
            <div class="flex items-center">
              <IconButton
                :type="isHover ? 'primary' : 'default'"
                link
                @click="handleEdit(row)"
                icon-type="edit"
                :disabled="accountType !== 1 && accountType !== 0"
              >
                编辑
              </IconButton>
              <IconButton
                :type="isHover ? 'danger' : 'default'"
                link
                @click="deleteRow(row)"
                icon-type="delete"
              >
                删除
              </IconButton>
              <IconButton
                :type="isHover ? 'primary' : 'default'"
                link
                @click="openRoleMemberDialog(row)"
                icon="hx-line-built-in:user-3-line"
                :disabled="row.roleStatus === 0"
              >
                成员
              </IconButton>
              <IconButton
                :type="isHover ? 'primary' : 'default'"
                link
                @click="openRolePermissionDrawer(row)"
                :disabled="row.roleStatus === 0"
                icon="icon-park-outline:permissions"
              >
                权限
              </IconButton>
            </div>
            <el-switch
              :model-value="row.roleStatus"
              inline-prompt
              :active-value="1"
              :inactive-value="0"
              active-text="开"
              inactive-text="关"
              @change="handleDisable(row)"
            />
          </div>
        </template>
      </Table>
    </div>
    <Drawer
      v-model="drawerVisible"
      :title="isEdit ? '编辑角色' : '新增角色'"
      :type="isEdit ? 'edit' : 'add'"
      size="808px"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <RoleForm ref="exampleFormRef" :edit-data="editRow" />
    </Drawer>

    <!-- 角色权限抽屉 -->
    <Drawer
      v-model="rolePermissionVisible"
      title="角色权限"
      icon="icon-park-solid:permissions"
      size="1200px"
      hide-footer
    >
      <RolePermission :group-info="currentRoleInfo" />
    </Drawer>

    <Dialog
      v-model="roleMemberVisible"
      title="角色成员"
      icon="mdi:user-group"
      width="800px"
      @confirm="handleRoleMemberConfirm"
    >
      <OrganAccountSelect
        ref="organAccountSelectRef"
        :select-list="selectedMembers"
      />
    </Dialog>
  </MainContainer>
</template>

