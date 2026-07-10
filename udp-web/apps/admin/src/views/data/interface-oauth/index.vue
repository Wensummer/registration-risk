<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { ColumnConfigType } from '#/api';
import type { Account } from '#/api/account/types';
import type { DataInterface } from '#/api/data-interface/types';
import type { OAuth, OAuthBindAccountItem } from '#/api/interface-oauth/types';

import { computed, h, onBeforeMount, reactive, ref } from 'vue';

import {
  BusinessFilterBar,
  Dialog,
  Drawer,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';
import { useUserStore } from '@udp/stores';

import { ElMessage } from 'element-plus';

import { getTableColumns, saveTableColumns } from '#/api';
import {
  bindAccounts,
  bindInterfaces,
  deleteOAuthApplication,
  exportOAuthExcel,
  getBindAccountList,
  getBindInterfaceList,
  getOAuthApplicationPage,
} from '#/api/interface-oauth';
import { StatusTag } from '#/components/custom-tags';
import { MainContainer } from '#/components/main-container';
import { OrganAccountSelect } from '#/components/organ-account-select';
import { exportExcelFile } from '#/utils';

import InterfaceOauthLog from './components/interface-oauth-log.vue';
import InterfaceOauth from './components/interface-oauth.vue';
import InterfaceOauthForm from './interface-oauth-form.vue';

const userStore = useUserStore();

// 查询
const searchParams = ref({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'appName',
    type: 'input',
    width: 260,
    placeholder: '请填写应用ID或应用名称',
  },
  {
    prop: 'status',
    label: '状态',
    type: 'select',
    options: [
      { label: '启用', value: 1 },
      { label: '停用', value: 0 },
    ],
  },
];

// 列表信息
const columns = reactive<TableColumn[]>([
  { prop: 'appId', label: '应用ID', minWidth: 180 },
  { prop: 'appName', label: '应用名称', minWidth: 180 },
  // {
  //   prop: 'verifySignature',
  //   label: '验证签名',
  //   width: 90,
  //   render: ({ row }: { row: OAuth }) =>
  //     h(StatusTag, {
  //       value: row.verifySignature || 0,
  //       activeText: '已开启',
  //       inactiveText: '未开启',
  //     }),
  // },
  { prop: 'createTime', label: '创建时间', minWidth: 160 },
  {
    prop: 'status',
    label: '状态',
    minWidth: 90,
    render: ({ row }: { row: OAuth }) =>
      h(StatusTag, {
        value: row.status || 0,
        activeText: '已开启',
        inactiveText: '已停用',
      }),
  },
]);

const drawerVisible = ref(false);
const formRef = ref<typeof InterfaceOauthForm>();

const editRow = ref<null | OAuth>(null);
const drawerType = ref<'add' | 'edit' | 'view'>('add');
const drawerTitleMap: Record<string, string> = { add: '新增应用', edit: '编辑应用', view: '应用详情' };
const drawerTitle = computed(() => drawerTitleMap[drawerType.value]);

// 配置 API
const api = {
  list: (params: any) => getOAuthApplicationPage(params),
  delete: (id: string) => deleteOAuthApplication(id),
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

// 列设置查询
const columnConfig = ref<ColumnConfigType>();
const getColumnConfig = () => {
  getTableColumns('interface-oauth').then((res) => {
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
      type: 'interface-oauth',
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

// 处理导出功能
const tableRef = ref();
const handleExport = async () => {
  // 获取表格当前显示的列
  const normalizedColumns = tableRef.value?.normalizedColumns || [];

  // 构建导出参数
  const exportParams = {
    // 查询条件
    filter: searchParams.value,
    // 选择导出的字段列表，使用表格当前显示的列
    columns: normalizedColumns
      .filter((item: any) => !item.hidden)
      .map((item: any) => item.prop),
    // 文件名
    fileName: '接口认证数据.xlsx',
  };

  // 使用通用导出工具函数
  await exportExcelFile(exportOAuthExcel, exportParams);
};

// 新增/编辑打开弹窗
const handleAdd = (row?: OAuth) => {
  editRow.value = row || null;
  drawerType.value = row?.id ? 'edit' : 'add';
  drawerVisible.value = true;
};

// 详情打开弹窗
const handleView = (row: OAuth) => {
  editRow.value = row;
  drawerType.value = 'view';
  drawerVisible.value = true;
};

// 新增/编辑成功
const handleAddSuccess = async () => {
  const flag = await formRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

// 新增/编辑弹窗关闭
const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
  drawerType.value = 'add';
};

// 授权数据接口弹窗
const interfaceOauthRef = ref<typeof InterfaceOauth>();
const interfaceOauthVisible = ref(false);
const currentRowBindInterfaceList = ref<DataInterface[]>([]);
const handleInterfaceOauth = async (row: OAuth) => {
  editRow.value = row;
  currentRowBindInterfaceList.value = row.dataInterfaceIds?.length
    ? await getBindInterfaceList(row.dataInterfaceIds)
    : [];
  interfaceOauthVisible.value = true;
};

// 授权数据接口确认
const handleInterfaceOauthConfirm = async () => {
  try {
    const selections = interfaceOauthRef.value?.selections();
    await bindInterfaces({
      id: editRow.value?.id || '',
      dataInterfaceIds: selections.map((item: DataInterface) => item.id),
    });
    ElMessage.success('数据接口授权成功');
    handleAuthClose();
    refresh();
  } catch (error) {
    console.error('授权失败:', error);
  }
};

// 授权用户弹窗
const organAccountSelectRef = ref<typeof OrganAccountSelect>();
const currentRowBindAccountList = ref<OAuthBindAccountItem[]>([]);
const authAccountVisible = ref(false);
const handleauthAccount = async (row: OAuth) => {
  try {
    editRow.value = row;
    const bindAccountList = await getBindAccountList(row.id);
    currentRowBindAccountList.value =
      bindAccountList?.map((item) => ({
        ...item,
        id: item.accountId,
        type: 'account',
      })) || [];

    console.log(8_888_888_888, currentRowBindAccountList.value);
    authAccountVisible.value = true;
  } catch (error) {
    console.error('获取授权用户失败:', error);
  }
};

// 授权用户确认
const handleAuthAccountConfirm = async () => {
  try {
    const selections = organAccountSelectRef.value?.selections();
    await bindAccounts({
      dataInterfaceOauthId: editRow.value?.id || '',
      accountIds: selections.map((item: Account) => item.id),
    });
    ElMessage.success('账号授权成功');
    handleAuthClose();
    refresh();
  } catch (error) {
    console.error('授权失败:', error);
  }
};

const handleAuthClose = () => {
  authAccountVisible.value = false;
  interfaceOauthVisible.value = false;
  editRow.value = null;
  currentRowBindAccountList.value = [];
  currentRowBindInterfaceList.value = [];
};

// 应用日志弹窗
const interfaceOauthLogVisible = ref(false);
const handleInterfaceOauthLog = (row: OAuth) => {
  editRow.value = row;
  interfaceOauthLogVisible.value = true;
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
    onClick: (row: OAuth) => handleAdd(row),
  },
  {
    key: 'view',
    label: '详情',
    icon: 'mynaui:eye-solid',
    onClick: (row: OAuth) => handleView(row),
  },
  {
    key: 'log',
    label: '日志',
    icon: 'mdi:file-document-outline',
    disabled: (row: OAuth) => !row.dataInterfaceIds?.length,
    onClick: (row: OAuth) => handleInterfaceOauthLog(row),
  },
  {
    key: 'interface-auth',
    label: '授权接口',
    icon: 'mdi:connection',
    onClick: (row: OAuth) => handleInterfaceOauth(row),
  },
  {
    key: 'account-auth',
    label: '授权用户',
    icon: 'hx-line-built-in:user-3-line',
    onClick: (row: OAuth) => handleauthAccount(row),
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: OAuth) => deleteRow(row, true),
  },
];

onBeforeMount(() => {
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
        :loading="loading"
        :pagination="pagination"
        show-toolbar
        show-top-actions
        show-pagination
        show-action
        :show-layout="false"
        layout-type="table"
        action-width="180px"
        :save-column-config="saveColumnConfig"
        @refresh="refresh"
        @selection-change="handleSelectionChange"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
      >
        <template #top-actions>
          <div class="flex flex-wrap items-center gap-2">
            <IconButton type="primary" icon-type="add" @click="() => handleAdd()">
              新增应用
            </IconButton>
            <IconButton icon-type="export" @click="handleExport">
              导出
            </IconButton>
          </div>
        </template>

        <template #action="{ row }">
          <IconActionGroup :actions="iconActionBtns" :row="row" />
        </template>
      </Table>
    </div>
    <Drawer
      v-model="drawerVisible"
      :title="drawerTitle"
      :size="drawerType === 'view' ? '800px' : '600px'"
      :type="drawerType"
      :show-confirm-button="drawerType !== 'view'"
      :cancel-text="drawerType === 'view' ? '关闭' : '取消'"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <InterfaceOauthForm
        ref="formRef"
        :edit-data="editRow"
        :is-view="drawerType === 'view'"
      />
    </Drawer>
    <Dialog
      v-model="interfaceOauthVisible"
      title="授权数据接口"
      icon="mdi:interaction-double-tap"
      width="800px"
      @confirm="handleInterfaceOauthConfirm"
    >
      <InterfaceOauth
        ref="interfaceOauthRef"
        :select-list="currentRowBindInterfaceList"
      />
    </Dialog>
    <Dialog
      v-model="authAccountVisible"
      title="授权用户"
      icon="mdi:account-multiple"
      width="800px"
      @confirm="handleAuthAccountConfirm"
      @closed="handleAuthClose"
    >
      <OrganAccountSelect
        ref="organAccountSelectRef"
        :select-list="currentRowBindAccountList"
      />
    </Dialog>
    <Dialog
      v-model="interfaceOauthLogVisible"
      title="日志"
      type="page"
      :show-confirm-button="false"
      cancel-text="关闭"
      width="1000px"
    >
      <InterfaceOauthLog
        :auth-id="editRow?.id || ''"
        :data-interface-id="editRow?.dataInterfaceIds || []"
      />
    </Dialog>
  </MainContainer>
</template>

