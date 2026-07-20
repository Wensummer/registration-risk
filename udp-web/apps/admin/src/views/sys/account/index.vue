<script setup lang="ts">
import type {
  AccountExportParams,
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { ColumnConfigType } from '#/api';
import type { Account } from '#/api/account/types';

import { computed, h, nextTick, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import {
  BusinessFilterBar,
  Dialog,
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
  deleteAccount,
  disableAccount,
  enableAccount,
  exportAccountExcel,
  getAccountDetail,
  getAccountExtendList,
  getAccountList,
  resetPassword,
} from '#/api/account';
import { StatusTag, Tag } from '#/components/custom-tags';
import { MainContainer } from '#/components/main-container';

import AccountForm from './components/account-form.vue';
import AccountImport from './components/account-import.vue';
import AccountExtendManage from './components/account-extend-manage.vue';

// 获取路由参数
const route = useRoute();
const userStore = useUserStore();

// 查询
const searchParams = ref({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'loginCode',
    type: 'input',
    width: 260,
    placeholder: '请输入账号昵称或登录账号',
  },
  {
    prop: 'status',
    label: '账号状态',
    type: 'select',
    placeholder: '请选择账号状态',
    options: [
      { label: '已启用', value: 1 },
      { label: '未启用', value: 0 },
    ],
  },
  {
    prop: 'bindStatus',
    label: '绑定状态',
    type: 'select',
    placeholder: '请选择绑定状态',
    options: [
      { label: '已绑定', value: 1 },
      { label: '未绑定', value: 0 },
    ],
  },
];

// 扩展属性配置
const extendFields = ref<any[]>([]);
const tableRef = ref<InstanceType<typeof Table>>();

// 列表信息
const baseColumns: TableColumn[] = [
  { prop: 'nickname', label: '账号昵称', minWidth: 120 },
  {
    prop: 'loginCode',
    label: '登录账号',
    minWidth: 120,
    render: ({ row }) =>
      h(
        'span',
        {
          class: 'text-primary cursor-pointer',
          onClick: () => {
            handleView(row);
          },
        },
        row.loginCode,
      ),
  },
  { prop: 'departmentName', label: '主组织', minWidth: 200 },
  { prop: 'createTime', label: '创建时间', width: 160 },
  {
    prop: 'status',
    label: '账号状态',
    width: 90,
    render: ({ row }: { row: Account }) =>
      h(StatusTag, {
        value: row.status || 0,
      }),
  },
  {
    prop: 'userId',
    label: '绑定状态',
    minWidth: 90,
    render: ({ row }: { row: Account }) =>
      h(Tag, {
        value: row.userId ? 1 : 0,
        options: [
          { label: '已绑定', value: 1, type: 'primary' },
          { label: '未绑定', value: 0, type: 'info' },
        ],
      }),
  },
];

// 卡片配置
const cardOptions = ref({
  title: 'nickname',
  icon: 'mdi:account-key-outline',
  columns: [
    { prop: 'loginCode', label: '登录账号', className: 'w-full truncate' },
    {
      prop: 'userId',
      label: '绑定状态',
      render: ({ row }: { row: Account }) =>
        h(StatusTag, {
          value: row.userId ? 1 : 0,
          activeText: '已绑定',
          inactiveText: '未绑定',
        }),
    },
    {
      prop: 'departmentName',
      label: '所属组织',
      className: 'w-full truncate',
    },
  ],
  showActions: true,
  onItemClick: (row: any) => handleView(row as Account),
});

const iconActionBtns: IconActionItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    access: ['account.update'],
    onClick: (row: any) => handleEdit(row),
  },
  {
    key: 'enable',
    label: '启用',
    icon: 'hx-line-built-in:checkbox-circle-line',
    type: 'primary',
    show: (row: any) => row.status === 0,
    disabled: (row: any) => row.type !== 2,
    onClick: (row: any) => handleChangeStatus(row),
  },
  {
    key: 'disable',
    label: '停用',
    icon: 'hx-line-built-in:forbid-line',
    type: 'danger',
    show: (row: any) => row.status !== 0,
    disabled: (row: any) => row.type !== 2,
    onClick: (row: any) => handleChangeStatus(row),
  },
  {
    key: 'reset-password',
    label: '重置密码',
    icon: 'hx-line-built-in:refresh-line',
    onClick: (row: any) => handleResetPassword(row),
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    access: ['account.delete'],
    disabled: (row: any) => row.type !== 2,
    onClick: (row: any) => handleDelete(row),
  },
];

// 配置 API
const api = {
  list: (params: any) => getAccountList(params),
  delete: (id: string) => deleteAccount([id]),
};

// 使用 Hook
const {
  loading,
  data,
  pagination,
  refresh,
  reset,
  search,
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

// 列设置查询
const columnConfig = ref<ColumnConfigType>();

// 动态生成列配置（与用户管理保持一致）
const columns = computed<TableColumn[]>(() => {
  const dynamicColumns = [...baseColumns];

  // 添加扩展属性列（只显示isShow为1的）
  extendFields.value
    .filter((field) => field.isShow === 1)
    .forEach((field) => {
      dynamicColumns.push({
        prop: `extend_${field.id}`,
        label: field.fieldName,
        minWidth: 120,
        slot: `extend_${field.id}`,
      });
    });

  if (
    columnConfig.value?.accountGridArr &&
    columnConfig.value?.accountGridArr.length > 0
  ) {
    dynamicColumns.forEach((item, index) => {
      const column = columnConfig.value?.accountGridArr?.find(
        (c) => c.prop === item.prop,
      );
      item.hidden = column?.hidden || false;
      item.sort = column?.sort || (index + 1);
    });
    dynamicColumns.sort((a, b) => (a.sort || 1) - (b.sort || 1));
  }

  return dynamicColumns;
});

// 当列变化时，重新布局表格
watch(
  () => columns.value,
  () => {
    nextTick(() => {
      tableRef.value?.doLayout();
    });
  },
  { immediate: true },
);

const getColumnConfig = () => {
  getTableColumns('account').then((res) => {
    columnConfig.value = res;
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
      type: 'account',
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

const drawerVisible = ref(false);
const accountFormRef = ref<typeof AccountForm>();
const drawerType = ref<'add' | 'edit' | 'view'>('add');
const drawerTitleMap: Record<string, string> = { add: '新增账号', edit: '编辑账号', view: '查看账号' };
const drawerTitle = computed(() => drawerTitleMap[drawerType.value]);

const handleAdd = () => {
  drawerType.value = 'add';
  drawerVisible.value = true;
};

const editRow = ref<any>(null);
const handleEdit = (row: any) => {
  drawerType.value = 'edit';
  editRow.value = row;
  drawerVisible.value = true;
};

const handleView = (row: any) => {
  drawerType.value = 'view';
  editRow.value = row;
  drawerVisible.value = true;
};

const handleAddSuccess = async () => {
  const flag = await accountFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};

// 处理路由参数，根据参数查找并打开对应账号的编辑抽屉
const handleRouteParams = async () => {
  // 检查是否有userId参数
  const userId = route.query.userId;
  const accountId = route.query.accountId;

  // 如果有accountId参数，直接通过API获取账号详情
  if (accountId) {
    try {
      const accountDetail = await getAccountDetail(accountId.toString());
      if (accountDetail && accountDetail.id) {
        editRow.value = accountDetail;
        drawerType.value = 'edit';
        drawerVisible.value = true;
        return; // 成功获取账号详情并打开抽屉，直接返回
      }
    } catch {
      // 获取失败时继续尝试从列表查找
    }
  }

  // 如果有参数但通过API获取失败，尝试从列表中查找
  if (userId || accountId) {
    // 定义查找账号的函数
    const findAndOpenAccount = async () => {
      // 先刷新列表，确保数据最新
      await refresh();

      let targetAccount = null;

      // 根据不同参数查找账号
      if (userId) {
        targetAccount = data.value.find(
          (item: any) =>
            item.userId && item.userId.toString() === userId.toString(),
        );
      } else if (accountId) {
        targetAccount = data.value.find(
          (item: any) => item.id && item.id.toString() === accountId.toString(),
        );
      }

      // 如果找到账号，打开编辑抽屉
      if (targetAccount) {
        editRow.value = targetAccount;
        drawerVisible.value = true;
        return true; // 查找成功
      }

      return false; // 查找失败
    };

    // 首次尝试查找
    const found = await findAndOpenAccount();

    // 如果首次查找失败，再尝试一次（可能是因为数据加载延迟）
    if (!found) {
      setTimeout(async () => {
        await findAndOpenAccount();
      }, 500);
    }
  }
};

const handleChangeStatus = async (row: Account) => {
  const actionText = row.status === 0 ? '启用' : '禁用';
  ElMessageBox.confirm(
    `确定要${actionText}这条数据吗？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    },
  ).then(async (action) => {
    if (action === 'confirm') {
      await (row.status === 0 ? enableAccount(row.id) : disableAccount(row.id));
      refresh();
    }
  });
};

const handleResetPassword = async (row: Account) => {
  ElMessageBox.confirm(`确定要重置该账号的密码吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async (action) => {
    if (action === 'confirm') {
      await resetPassword(row.id);
      ElMessage.success('重置密码成功');
      refresh();
    }
  });
};

const handleDelete = async (row: Account) => {
  if (row.status !== 0) {
    ElMessage.warning('所选账号处于启用状态，需先停用账号再进行删除操作');
    return;
  }

  ElMessageBox.confirm('确定要删除这条数据吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async (action) => {
    if (action === 'confirm') {
      await deleteAccount([row.id]);
      ElMessage.success('删除账号成功');
      refresh();
    }
  });
};

// 解析CHECKBOX类型的扩展属性值
const resolveCheckboxValue = (extendValue: any, options: any[]): string => {
  try {
    const valueArray = JSON.parse(extendValue.fieldValue || '[]');
    if (Array.isArray(valueArray) && valueArray.length > 0) {
      const labels = valueArray.map(
        (value) => options.find((opt: any) => opt.value === value)?.label || value,
      );
      return labels.join(', ');
    }
    return extendValue.fieldValue;
  } catch {
    return extendValue.fieldValue;
  }
};

// 解析带选项的扩展属性值
const resolveOptionValue = (extendValue: any): string | undefined => {
  if (!extendValue.fieldOption) return undefined;
  try {
    const options = JSON.parse(extendValue.fieldOption);
    if (options.length <= 0) return undefined;
    if (extendValue.fieldType === 'CHECKBOX') {
      return resolveCheckboxValue(extendValue, options);
    }
    return options.find((item: any) => item.value === extendValue.fieldValue)?.label;
  } catch {
    return undefined;
  }
};

// 获取扩展属性值
const getExtendValue = (row: any, id: string) => {
  if (!row.extendValues || !Array.isArray(row.extendValues)) {
    return '';
  }
  const extendValue = row.extendValues.find(
    (item: any) => String(item.fieldsId) === String(id),
  );
  if (!extendValue) return '';
  return resolveOptionValue(extendValue) ?? extendValue.fieldValue;
};

// 加载扩展属性配置
const loadExtendFields = async () => {
  try {
    const res = await getAccountExtendList();
    extendFields.value = res || [];
  } catch (error) {
    console.error('加载扩展属性配置失败:', error);
  }
};

// 刷新扩展属性数据
const refreshExtendData = async () => {
  await loadExtendFields();
  refresh();
};

// 计算导出参数
const exportParams = computed<AccountExportParams>(() => {
  // 获取表格当前显示的列
  const normalizedColumns = tableRef.value?.normalizedColumns || [];

  return {
    // 查询条件
    filter: searchParams.value,
    // 选择导出的字段列表，使用表格当前显示的列
    columns: normalizedColumns
      .filter((item: any) => !item.hidden)
      .map((item: any) => item.prop),
    // 文件名
    fileName: '账号数据.xlsx',
  };
});

/** 导入 */
const importVisible = ref(false);
const accountImportRef = ref();
const handleImportConfirm = async () => {
  const flag = await accountImportRef.value?.uploadFile();
  if (flag) {
    importVisible.value = false; // 关闭导入窗口
    refresh(); // 刷新列表
  }
};

/** 扩展属性管理 */
const extendVisible = ref(false);

// 处理路由参数，如果有userId参数，查找对应的账号并打开编辑抽屉
onMounted(async () => {
  await loadExtendFields();
  await handleRouteParams();
  getColumnConfig();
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
        action-width="160px"
        @refresh="refresh"
        @selection-change="handleSelectionChange"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
        :save-column-config="saveColumnConfig"
        :on-batch-delete="batchDelete"
      >
        <template #top-actions>
          <div class="flex flex-wrap items-center gap-2">
            <IconButton
              v-access:code="['account.add']"
              type="primary"
              icon-type="add"
              @click="handleAdd"
            >
              新增账号
            </IconButton>
            <IconButton
              v-access:code="['account.add']"
              icon-type="import"
              @click="importVisible = true"
            >
              导入
            </IconButton>
            <ExportButton
              :export-api="exportAccountExcel"
              :params="exportParams"
              text="导出"
              loading-type="progress"
              :show-progress="true"
              :min-loading-time="1200"
              success-message="账号数据导出成功"
              error-message="账号数据导出失败，请重试"
            />
            <IconButton
              icon-type="setting"
              @click="extendVisible = true"
            >
              扩展属性管理
            </IconButton>
          </div>
        </template>

        <template #action="{ row }">
          <IconActionGroup :actions="iconActionBtns" :row="row" />
        </template>

        <!-- 动态扩展属性模板 -->
        <template
          v-for="field in extendFields.filter((f) => f.isShow === 1)"
          :key="field.id"
          #[`extend_${field.id}`]="{ row }"
        >
          <span>{{ getExtendValue(row, field.id) || '' }}</span>
        </template>

        <!-- 卡片操作 -->
        <template #card-actions="{ row, isHover }">
          <div class="flex w-full items-center justify-between">
            <div class="flex items-center">
              <IconButton
                v-access:code="['account.update']"
                :type="isHover ? 'primary' : 'default'"
                link
                @click.stop="handleEdit(row)"
                icon-type="edit"
              >
                编辑
              </IconButton>
              <IconButton
                :type="isHover ? 'primary' : 'default'"
                link
                @click.stop="handleResetPassword(row as Account)"
                icon-type="refresh"
              >
                重置密码
              </IconButton>
              <IconButton
                v-access:code="['account.delete']"
                :type="isHover ? 'danger' : 'default'"
                link
                :disabled="row.type !== 2"
                icon-type="delete"
                @click.stop="handleDelete(row as Account)"
              >
                删除
              </IconButton>
            </div>
            <el-switch
              :model-value="row.status"
              inline-prompt
              :active-value="1"
              :inactive-value="0"
              active-text="开"
              inactive-text="关"
              :disabled="row.type !== 2"
              @click.stop
              @change="handleChangeStatus(row as Account)"
            />
          </div>
        </template>
      </Table>
    </div>
    <Drawer
      v-model="drawerVisible"
      :title="drawerTitle"
      :type="drawerType"
      size="808px"
      :show-confirm-button="drawerType !== 'view'"
      :cancel-text="drawerType === 'view' ? '关闭' : '取消'"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <AccountForm
        ref="accountFormRef"
        :edit-data="editRow"
        :expand-fields="extendFields"
        :type="drawerType"
      />
    </Drawer>

    <!-- 导入 -->
    <Dialog
      v-model="importVisible"
      title="导入账号"
      type="import"
      @confirm="handleImportConfirm"
      @cancel="importVisible = false"
    >
      <AccountImport ref="accountImportRef" />
    </Dialog>

    <!-- 扩展属性管理 -->
    <Drawer
      v-model="extendVisible"
      title="扩展属性管理"
      icon="mdi:drive-document"
      size="600px"
      :show-confirm-button="false"
    >
      <AccountExtendManage @refresh="refreshExtendData" />
    </Drawer>
  </MainContainer>
</template>

