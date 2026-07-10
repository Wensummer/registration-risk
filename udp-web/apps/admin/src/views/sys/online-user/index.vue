<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { ColumnConfigType } from '#/api';
import type { OnlineUser } from '#/api/online-user/types';

import { onBeforeMount, reactive, ref } from 'vue';

import {
  BusinessFilterBar,
  IconActionGroup,
  Table,
  useTable,
} from '@udp/component-ui';
import { useUserStore } from '@udp/stores';

import { ElMessage, ElMessageBox } from 'element-plus';

import { getTableColumns, saveTableColumns } from '#/api';
import { forceLogout, getOnlineUserList } from '#/api/online-user';
import { MainContainer } from '#/components/main-container';

const userStore = useUserStore();

// 查询
const searchParams = ref({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'accountName',
    type: 'input',
    width: 260,
    placeholder: '请输入用户账号',
  },
];

// 操作按钮
const actionBtns: IconActionItem[] = [
  {
    key: 'session-exit',
    label: '强退设备',
    icon: 'mdi:cellphone-remove',
    type: 'danger',
    onClick: (row: any) => handleForceLogoutSession(row as OnlineUser),
  },
  {
    key: 'user-exit',
    label: '强退账号',
    icon: 'mdi:account-cancel-outline',
    type: 'danger',
    onClick: (row: any) => handleForceLogoutUser(row as OnlineUser),
  },
];

// 列配置
const columns = reactive<TableColumn[]>([
  {
    prop: 'accountName',
    label: '用户账号',
    minWidth: 150,
  },
  { prop: 'loginIp', label: 'IP地址', minWidth: 140 },
  { prop: 'loginTime', label: '登录时间', minWidth: 180 },
  { prop: 'browserInfo', label: '浏览器', minWidth: 150 },
  { prop: 'osInfo', label: '操作系统', minWidth: 150 }
]);

// API配置
const api = {
  list: (params: any) => {
    return getOnlineUserList(params);
  },
};

// 使用 Hook
const {
  loading,
  data,
  pagination,
  refresh,
  reset,
  search,
  handleSizeChange,
  handleCurrentPageChange,
  handleSelectionChange,
} = useTable({
  api,
});

// 列设置查询
const columnConfig = ref<ColumnConfigType>();
const getColumnConfig = () => {
  getTableColumns('onlineUser').then((res) => {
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
      type: 'onlineUser',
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

// 处理强制登出会话
const handleForceLogoutSession = async (row: OnlineUser) => {
  try {
    await ElMessageBox.confirm('确定要强制退出该用户的设备吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });

    // 调用API
    await forceLogout({ id: row.id, actionFlag: 'session_exit' });
    ElMessage.success('已成功强制退出该设备');
    refresh(); // 刷新列表
  } catch (error) {
    // 用户取消操作
    if (error !== 'cancel') {
      console.error('强制登出失败:', error);
    }
  }
};

// 处理强制登出用户（所有会话）
const handleForceLogoutUser = async (row: OnlineUser) => {
  try {
    await ElMessageBox.confirm(
      `确定要强制退出账号 ${row.accountName} 吗？`,
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      },
    );

    // 调用API
    await forceLogout({ id: row.id, actionFlag: 'user_exit' });
    ElMessage.success('已成功强制退出该账号');
    refresh(); // 刷新列表
  } catch (error) {
    // 用户取消操作
    if (error !== 'cancel') {
      console.error('强制登出失败:', error);
    }
  }
};

onBeforeMount(() => {
  getColumnConfig();
});

const handleFilterSearch = (params: Record<string, any>) => {
  search(params);
};

const handleFilterReset = () => {
  reset();
};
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
        show-pagination
        show-action
        layout-type="table"
        :show-layout="false"
        action-width="84px"
        :save-column-config="saveColumnConfig"
        @refresh="refresh"
        @selection-change="handleSelectionChange"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
      >
        <template #action="{ row }">
          <IconActionGroup :actions="actionBtns" :row="row" />
        </template>
      </Table>
    </div>
  </MainContainer>
</template>

