<script setup lang="ts">
import type { SearchItemConfig, TableColumn } from '@udp/component-ui';

import type { ApplicationAuth } from '#/api/app-menu/config/types';
import type { App } from '#/api/app-menu/types';

import { h, reactive, ref } from 'vue';

import { Dialog, IconButton, Search, Table, useTable } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import {
  createAuthEntityBatch,
  deleteAuth,
  getAuthList,
  updateAuthAllowedFlag as updateAppAuthEntityAllowedFlag,
} from '#/api/app-menu/config';

import AuthForm from './auth-form.vue';

const props = defineProps<{
  application?: App;
}>();

const searchItems: SearchItemConfig[] = [
  {
    prop: 'entityName',
    label: '授权主体名称',
    type: 'input',
    placeholder: '请输入',
  },
];

// 列表信息
const columns = reactive<TableColumn[]>([
  { prop: 'entityName', label: '授权主体名称', minWidth: 120 },
  {
    prop: 'entityType',
    label: '授权主体类型',
    minWidth: 120,
    render: ({ row }) => {
      const typeMap: Record<string, string> = {
        '1': '账户',
        '2': '角色',
        '3': '组织',
      };
      return typeMap[row.entityType] || row.entityType;
    },
  },
  {
    prop: 'allowedFlag',
    label: '授权结果',
    minWidth: 120,
    render: ({ row }) =>
      h(ElSwitch, {
        modelValue: row.allowedFlag,
        inlinePrompt: true,
        activeText: '允许',
        activeValue: 0,
        inactiveText: '拒绝',
        inactiveValue: 1,
        onClick: () => {
          handleSwitchChange(row);
        },
      }),
  },
]);

// 配置 API
const api = {
  list: ({ current, size, model }: any) => {
    const newParams = {
      current,
      size,
      model: {
        ...model,
        appId: props.application?.id,
      },
    };
    return getAuthList(newParams);
  },
  delete: deleteAuth,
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

const drawerVisible = ref(false);
const step = ref(0);
const handleAdd = () => {
  drawerVisible.value = true;
  step.value = 0;
};

const handleClose = () => {
  drawerVisible.value = false;
  step.value = 0;
};

const handleNextStep = () => {
  step.value = 1;
};

const authFormRef = ref<InstanceType<typeof AuthForm>>();

// Switch 开关变更处理
const handleSwitchChange = async (row: ApplicationAuth) => {
  try {
    const value = row.allowedFlag === 0 ? 1 : 0
    await updateAppAuthEntityAllowedFlag({
      id: row.id!,
      allowedFlag: value,
    });
    ElMessage.success(value === 0 ? '已设置为允许' : '已设置为拒绝');
    row.allowedFlag = value;
  } catch {
    ElMessage.error('操作失败，请重试');
    refresh();
  }
};

// 确认创建授权主体
const handleConfirm = async () => {
  const formData = authFormRef.value?.getData();
  if (!formData || formData.subjects.length === 0) {
    ElMessage.warning('请选择授权主体');
    return;
  }

  await createAuthEntityBatch({
    appId: props.application?.id || '',
    entities: formData.subjects.map((item: any) => ({
      entityId: item.id,
      entityName: item.name,
      entityType: ({ account: '1', role: '2' } as Record<string, string>)[item.type] ?? '3',
      allowedFlag: Number(formData.action),
    })),
  });

  ElMessage.success('授权主体创建成功');
  handleClose();
  refresh();
};
</script>

<template>
  <div class="flex h-full w-full flex-col overflow-hidden">
    <Search :items="searchItems" @search="search" @reset="reset" />

    <Table
      ref="tableRef"
      height="100%"
      :data="data"
      :columns="columns"
      :loading="loading"
      :pagination="pagination"
      show-pagination
      show-action
      layout-type="table"
      action-width="90px"
      show-delete
      :on-delete="deleteRow"
      @refresh="refresh"
      @selection-change="handleSelectionChange"
      @size-change="handleSizeChange"
      @current-page-change="handleCurrentPageChange"
    >
      <template #top-actions>
        <IconButton type="primary" icon-type="add" @click="handleAdd">
          新增授权主体
        </IconButton>
      </template>
    </Table>
  </div>
  <Dialog
    v-model="drawerVisible"
    title="新增授权主体"
    type="add"
    width="808px"
    @closed="handleClose"
  >
    <AuthForm ref="authFormRef" :step="step" :application="application" />
    <template #footer>
      <el-button v-if="step === 0" @click="handleClose">取消</el-button>
      <el-button v-if="step === 0" type="primary" @click="handleNextStep">
        下一步
      </el-button>
      <el-button v-if="step === 1" @click="step = 0">上一步</el-button>
      <el-button v-if="step === 1" type="primary" @click="handleConfirm">
        确定
      </el-button>
    </template>
  </Dialog>
</template>

