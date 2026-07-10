<script setup lang="ts">
import type { TableColumn, SearchItemConfig} from '@udp/component-ui'

import { Search, Table, useTable, Icon, IconButton, Drawer } from "@udp/component-ui";
import { reactive, ref } from "vue";
import { getAppAuthRolePage, updateAppAuthRole, syncAppAuthRole, deleteAppAuthRole } from "#/api/app-menu/config";
import LinkRole from './link-role.vue';
import {ElMessage, ElMessageBox} from "element-plus";

const props = defineProps<{
  applicationId: string;
}>();

const searchItems: SearchItemConfig[] = [
  {
    prop: 'roleName',
    label: '角色名称',
    type: 'input',
    placeholder: '请输入角色名称',
  },
];

// 列表信息
const columns = reactive<TableColumn[]>([
  { prop: 'roleName', label: '角色名称', minWidth: 120 },
]);

// 配置 API
const api = {
  list: ({ current, size, model }: any) => {
    const newParams = {
      current,
      size,
      model: {
        ...model,
        appId: props.applicationId ?? '',
      },
    };
    return getAppAuthRolePage(newParams);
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
    `是否确认取消关联选中角色数据？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    },
  );
  await deleteAppAuthRole(ids);
  ElMessage.success('取消关联成功');
  refresh();
}

/*** 角色同步 *********************/
const syncRoleData = async () => {
  await ElMessageBox.confirm(`是否确认同步所有角色数据？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  });
  await syncAppAuthRole(props.applicationId);
  ElMessage.success('角色同步成功');
  refresh();
}

/*** 关联角色 *************/
const drawerVisible = ref(false);
const linkRoleRef = ref()

const handleAdd = () => {
  drawerVisible.value = true;
}

const handleClose = () => {
  drawerVisible.value = false;
}

const handleConfirm = () => {
  const selectionRows = linkRoleRef.value?.selections();
  // 转换数据格式：RoleDO { id, name } -> AppAuthRole { roleId, roleName }
  const appAuthRoleList = selectionRows?.map(role => ({
    roleId: role.id,
    roleName: role.name
  })) || [];
  updateAppAuthRole({
    appId: props.applicationId,
    appAuthRoleList: appAuthRoleList
  }).then(res => {
    ElMessage.success('角色关联成功')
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
          关联角色
        </IconButton>
        <IconButton icon="hx-line-built-in:indeterminate-circle-line" @click="handleUnlink(null)">
          取消关联
        </IconButton>
        <IconButton
          type="primary"
          icon-type="refresh"
          @click="syncRoleData"
        >
          角色同步
        </IconButton>
      </template>
      <template #action="{ row }">
        <el-button type="primary" link @click="handleUnlink(row)">取消关联</el-button>
      </template>
    </Table>
  </div>
  <Drawer
    v-model="drawerVisible"
    title="关联角色"
    icon="hx-line-built-in:links-line"
    size="637px"
    @closed="handleClose"
    @confirm="handleConfirm"
  >
    <LinkRole ref="linkRoleRef" :application-id="applicationId"  />
  </Drawer>
</template>
