<script setup lang="ts">
import type { TableColumn, SearchItemConfig} from '@udp/component-ui'

import { Search, Table, useTable, Icon, IconButton, Drawer } from "@udp/component-ui";
import { reactive, ref } from "vue";
import { getAppAuthAccountPage, updateAppAuthAccount, syncAppAuthAccount, deleteAppAuthAccount } from "#/api/app-menu/config";
import LinkAccount from './link-account.vue';
import {ElMessage, ElMessageBox} from "element-plus";

const props = defineProps<{
  applicationId: string;
}>();

const searchItems: SearchItemConfig[] = [
  {
    prop: 'loginCode',
    label: '登录账号',
    type: 'input',
    placeholder: '请输入',
  },
  {
    prop: 'nickname',
    label: '账号昵称',
    type: 'input',
    placeholder: '请输入',
  },
];

// 列表信息
const columns = reactive<TableColumn[]>([
  { prop: 'loginCode', label: '登录账号', minWidth: 120 },
  { prop: 'nickname', label: '账号昵称', minWidth: 120 },
]);

// 配置 API
const api = {
  list: ({ current, size, model }: any) => {
    const newParams = {
      current,
      size,
      model: {
        ...model,
        appId: props.applicationId??'',
      },
    };
    return getAppAuthAccountPage(newParams);
  }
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

const tableRef = ref();

/*** 取消关联 *********************/
const handleUnlink = async (row?) => {
  let ids: string[] = []
  if (row) {
    ids = [row.id]
  } else {
    const selectedRows = tableRef.value?.selectedRows;
    if (!selectedRows?.length) {
      ElMessage.warning('请先选择数据')
      return;
    }
    ids = selectedRows.map((item) => item.id)
  }
  await ElMessageBox.confirm(
    `是否确认取消关联选中账号数据？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    },
  );
  await deleteAppAuthAccount(ids);
  ElMessage.success('取消关联成功');
  refresh();
}

/*** 账号同步 *********************/
const syncAccoundData = async () => {
  await ElMessageBox.confirm(
    `是否确认同步所有账号数据？`,
    '提示',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    },
  );
  await syncAppAuthAccount(props.applicationId);
  ElMessage.success('账号同步成功');
  refresh();
}

/*** 关联账号 *************/
const drawerVisible = ref(false);
const linkAccountRef = ref()

const handleAdd = () => {
  drawerVisible.value = true;
}

const handleClose = () => {
  drawerVisible.value = false;
}

const handleConfirm = () => {
  const selectionRows = linkAccountRef.value?.selections();
  updateAppAuthAccount({
    appId: props.applicationId,
    appAuthAccountList: selectionRows.map(item => ({
      accountId: item.id,
      loginCode: item.loginCode,
      nickname: item.nickname,
    }))
  }).then(res => {
    ElMessage.success('账号关联成功')
    handleClose()
    refresh()
  })
}
</script>

<template>
  <div class="w-full h-full flex flex-col overflow-hidden">
    <Search
      :items="searchItems"
      @search="search"
      @reset="reset"
    />

    <Table
      ref="tableRef"
      height="100%"
      :data="data"
      :columns="columns"
      :loading="loading"
      :pagination="pagination"
      selection
      show-pagination
      show-action
      layout-type="table"
      action-width="90px"
      @refresh="refresh"
      @selection-change="handleSelectionChange"
      @size-change="handleSizeChange"
      @current-page-change="handleCurrentPageChange"
    >
      <template #top-actions>
        <IconButton
          type="primary"
          icon-type="add"
          @click="handleAdd"
        >
          关联账号
        </IconButton>
        <IconButton icon="hx-line-built-in:indeterminate-circle-line" @click="handleUnlink(null)">
          取消关联
        </IconButton>
        <IconButton
          type="primary"
          icon-type="refresh"
          @click="syncAccoundData"
        >
          账号同步
        </IconButton>
      </template>
      <template #action="{ row }">
        <el-button type="primary" link @click="handleUnlink(row)">取消关联</el-button>
      </template>
    </Table>
  </div>
  <Drawer
    v-model="drawerVisible"
    title="关联账号"
    icon="hx-line-built-in:links-line"
    size="637px"
    @closed="handleClose"
    @confirm="handleConfirm"
  >
    <LinkAccount ref="linkAccountRef" :application-id="applicationId"  />
  </Drawer>
</template>
