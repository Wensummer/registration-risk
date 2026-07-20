<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { FileConfig } from '#/api/file-config';

import { ref } from 'vue';

import {
  BusinessFilterBar,
  Drawer,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';

import { ElMessage, ElMessageBox } from 'element-plus';

import {
  deleteFileConfig,
  enableFileConfig,
  getFileConfigPage,
  updateFileConfigStatus,
} from '#/api/file-config';
import { MainContainer } from '#/components/main-container';

import FileConfigForm from './file-config-form.vue';

// 查询条件配置
const searchParams = ref({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'configName',
    type: 'input',
    width: 220,
    placeholder: '请输入配置名',
  },
  {
    prop: 'storageType',
    label: '存储器',
    type: 'select',
    placeholder: '请选择存储器类型',
    options: [
      { label: '本地磁盘', value: 'local' },
      { label: 'SFTP 服务器', value: 'sftp' },
      { label: 'MinIO 对象存储', value: 'minio' },
    ],
  },
  {
    prop: 'createTimeRange',
    label: '创建时间',
    type: 'daterange',
    width: 360,
    props: {
      type: 'datetimerange',
      format: 'YYYY-MM-DD HH:mm:ss',
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
    },
    placeholder: '请选择时间范围',
  },
];

// 表格列配置
const columns: TableColumn[] = [
  { prop: 'configName', label: '配置名', minWidth: 150 },
  { prop: 'storageType', label: '存储器', minWidth: 150 },
  { prop: 'configRemark', label: '备注', minWidth: 150 },
  {
    prop: 'isPrimary',
    label: '主配置',
    minWidth: 150,
    formatter: (row: FileConfig) => (row.isPrimary === 1 ? '是' : '否'),
  },
  {
    prop: 'status',
    label: '激活状态',
    minWidth: 100,
    slot: 'status',
  },
  { prop: 'createTime', label: '创建时间', minWidth: 180 },
  { prop: 'updateTime', label: '最后更新时间', minWidth: 180 },
];

// 存储器类型映射
const storageTypeMap: Record<string, string> = {
  local: '本地磁盘',
  sftp: 'SFTP 服务器',
  minio: 'MinIO 对象存储',
};

// 配置 API
const api = {
  list: (params: any) => {
    // 拆分日期区间为后端字段
    const { createTimeRange, ...rest } = params.model || {};
    const requestParams = {
      ...params,
      model: {
        ...rest,
        ...(createTimeRange?.[0]
          ? { createTimeStart: createTimeRange[0] }
          : {}),
        ...(createTimeRange?.[1] ? { createTimeEnd: createTimeRange[1] } : {}),
      },
    };
    return getFileConfigPage(requestParams);
  },
  delete: (id: string) => deleteFileConfig(id),
};

const dataLayout = 'table';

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
} = useTable({
  api,
  dataTransform: (res) => {
    // 格式化响应数据
    return {
      list:
        res.records?.map((item: any) => ({
          ...item,
          storageType: storageTypeMap[item.storageType] || item.storageType,
        })) || [],
      total: res.total || 0,
    };
  },
});

const drawerVisible = ref(false);
const addFlag = ref(true);
const fileConfigFormRef = ref<InstanceType<typeof FileConfigForm>>();
const editRow = ref<FileConfig | null>(null);

const handleAdd = () => {
  drawerVisible.value = true;
  addFlag.value = true;
};

const handleEdit = (row: FileConfig) => {
  editRow.value = row;
  drawerVisible.value = true;
  addFlag.value = false;
};

const handleAddSuccess = async () => {
  const flag = await fileConfigFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};

// 切换激活状态
const handleToggleStatus = async (row: FileConfig, newStatus: number) => {
  const statusText = newStatus === 1 ? '激活' : '取消激活';
  try {
    await ElMessageBox.confirm(
      `确定要${statusText}「${row.configName}」吗？`,
      '提示',
      { type: 'warning' },
    );
    await updateFileConfigStatus(row.id, newStatus);
    ElMessage.success(`${statusText}成功`);
    refresh();
  } catch {
    // 用户取消或请求失败
  }
};

// 设为主配置
const handleSetPrimary = async (row: FileConfig) => {
  try {
    await ElMessageBox.confirm(
      `确定将「${row.configName}」设为主配置吗？设为后原主配置将被取消。`,
      '提示',
      { type: 'warning' },
    );
    await enableFileConfig(row.id);
    ElMessage.success('设置成功');
    refresh();
  } catch {
    // 用户取消或请求失败
  }
};

// 删除（主配置不允许删除）
const handleDeleteRow = (row: FileConfig) => {
  if (row.isPrimary === 1) {
    ElMessage.warning('主配置不允许删除');
    return;
  }
  deleteRow(row);
};

const actionBtns: IconActionItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    onClick: (row: any) => handleEdit(row as FileConfig),
  },
  {
    key: 'primary',
    label: '设为主配置',
    icon: 'ri:star-line',
    show: (row: any) => row.isPrimary !== 1 && row.status === 1,
    onClick: (row: any) => handleSetPrimary(row as FileConfig),
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    disabled: (row: any) => row.isPrimary === 1,
    onClick: (row: any) => handleDeleteRow(row as FileConfig),
  },
];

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
        show-top-actions
        show-pagination
        show-action
        :show-layout="false"
        :show-setting="false"
        :layout-type="dataLayout"
        action-width="124px"
        @refresh="refresh"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
      >
        <template #top-actions>
          <div class="flex flex-wrap items-center gap-2">
            <IconButton type="primary" icon-type="add" @click="handleAdd">
              新增配置
            </IconButton>
          </div>
        </template>
        <template #status="{ row }">
          <el-switch
            :model-value="row.status ?? 0"
            :disabled="row.isPrimary === 1"
            inline-prompt
            :active-value="1"
            :inactive-value="0"
            active-text="开"
            inactive-text="关"
            @change="(val: number) => handleToggleStatus(row, val)"
          />
        </template>
        <template #action="{ row }">
          <IconActionGroup :actions="actionBtns" :row="row" />
        </template>
      </Table>
    </div>

    <Drawer
      v-model="drawerVisible"
      :title="addFlag ? '新增文件配置' : '编辑文件配置'"
      :type="addFlag ? 'add' : 'edit'"
      size="808px"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <template #footer>
        <div class="flex w-full items-center justify-between">
          <el-button
            type="primary"
            @click="fileConfigFormRef?.handleTestConnection()"
          >
            测试连接
          </el-button>
          <div class="flex gap-3">
            <el-button @click="drawerVisible = false">取消</el-button>
            <el-button type="primary" @click="handleAddSuccess">确定</el-button>
          </div>
        </div>
      </template>
      <FileConfigForm ref="fileConfigFormRef" :edit-data="editRow" />
    </Drawer>
  </MainContainer>
</template>

