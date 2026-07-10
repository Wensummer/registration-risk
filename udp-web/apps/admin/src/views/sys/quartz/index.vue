<script setup lang="ts">
import type {
  BaseExportParams,
  BusinessFilterItem,
  IconActionItem,
} from '@udp/component-ui';

import { computed, h, ref } from 'vue';

import {
  BusinessFilterBar,
  Drawer,
  ExportButton,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import {
  deleteBatch,
  deleteSingle,
  exportJobExcel,
  page,
  start,
  stop,
} from '#/api/quartz';
import { MainContainer } from '#/components/main-container';

import JobForm from './job-form.vue';
import ItemIdex from './joblog-index.vue';

// 查询
const searchParams = ref({
  jobName: '',
});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'jobName',
    type: 'input',
    width: 240,
    placeholder: '输入任务名称',
  },
];

// 列表信息
const columns = [
  { prop: 'jobName', label: '任务名称' },
  {
    prop: 'jobGroup',
    label: '任务组名',
    render: ({ row }: any) => {
      return h('el-tag', row.jobGroup === '2' ? '系统' : '默认');
    },
  },
  { prop: 'invokeTarget', label: '调用目标字符串' },
  { prop: 'cronExpression', label: 'cron执行表达式' },
  {
    prop: 'jobStatus',
    label: '任务状态',
    render: ({ row }: any) => {
      return h(
        'el-tag',
        {
          type: +row.jobStatus === 0 ? 'success' : 'info',
        },
        +row.jobStatus === 0 ? '正常' : '暂停',
      );
    },
  },
];

// 配置 API
const api = {
  list: (params: any) => page(params),
  delete: (id: string) => {
    const param = { id };
    return deleteSingle(param);
  },
  batchDelete: (ids: string[]) => {
    const param = { ids };
    return deleteBatch(param);
  },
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
  batchDelete,
  handleSizeChange,
  handleCurrentPageChange,
  handleSelectionChange,
} = useTable({
  api,
});

const drawerVisible = ref(false);
const jobFormRef = ref<typeof JobForm>();
const itemDrawerVisible = ref(false);
const addFlag = ref(true);

const handleAdd = () => {
  drawerVisible.value = true;
  addFlag.value = true;
};

const editRow = ref<any>(null);
const handleEdit = (row: any) => {
  editRow.value = row;
  drawerVisible.value = true;
  addFlag.value = false;
};

const stopTask = async (row: any) => {
  try {
    const res = stop(row);
    if (await res) {
      ElMessage.success('操作成功!');
      refresh();
      return true;
    } else {
      ElMessage.error('操作失败');
      return false;
    }
  } catch (error) {
    console.error('提交失败:', error);
    ElMessage.error('提交失败，请重试');
    return false;
  }
};

const startTask = async (row: any) => {
  try {
    const res = start(row);
    if (await res) {
      ElMessage.success('操作成功!');
      refresh();
      return true;
    } else {
      ElMessage.error('操作失败');
      return false;
    }
  } catch (error) {
    console.error('提交失败:', error);
    ElMessage.error('提交失败，请重试');
    return false;
  }
};

const handleConfigItem = (row: any) => {
  editRow.value = row;
  itemDrawerVisible.value = true;
};

const handleAddSuccess = async () => {
  const flag = await jobFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};
const tableRef = ref<InstanceType<typeof Table>>();

// 计算导出参数
const exportParams = computed<BaseExportParams>(() => {
  const normalizedColumns = tableRef.value?.normalizedColumns || [];

  return {
    // 查询条件
    queryCondition: searchParams.value,
    // 选择导出的字段列表，使用表格当前显示的列
    selectedFields: normalizedColumns
      .filter((item: any) => !item.hidden)
      .map((item: any) => item.prop),
    // 文件名
    fileName: '定时任务数据.xlsx',
    // 基础字段（保持兼容性）
    columns: normalizedColumns
      .filter((item: any) => !item.hidden)
      .map((item: any) => item.prop),
    filter: searchParams.value,
  };
});

const actionBtns: IconActionItem[] = [
  {
    key: 'log',
    label: '调度日志',
    icon: 'mdi:file-document-search-outline',
    onClick: (row: any) => handleConfigItem(row),
  },
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    onClick: (row: any) => handleEdit(row),
  },
  {
    key: 'toggle',
    label: '启停切换',
    icon: 'mdi:play-pause',
    show: (row: any) => row.jobStatus === '0' || row.jobStatus === '1',
    onClick: (row: any) => {
      if (row.jobStatus === '0') {
        stopTask(row);
      } else {
        startTask(row);
      }
    },
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: any) => deleteRow(row),
  },
];

const handleFilterSearch = (params: Record<string, any>) => {
  searchParams.value = {
    ...searchParams.value,
    ...params,
  };
  search(params);
};

const handleFilterReset = () => {
  searchParams.value = { jobName: '' };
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
        :show-setting="false"
        :layout-type="dataLayout"
        action-width="124px"
        @refresh="refresh"
        @selection-change="handleSelectionChange"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
      >
        <template #top-actions>
          <div class="flex flex-wrap items-center gap-2">
            <IconButton type="primary" icon-type="add" @click="handleAdd">
              新增任务
            </IconButton>
            <ExportButton
              :export-api="exportJobExcel"
              :params="exportParams"
              text="导出"
              loading-type="progress"
              :show-progress="true"
              :min-loading-time="1200"
              success-message="定时任务数据导出成功"
              error-message="定时任务数据导出失败，请重试"
            />
          </div>
        </template>

        <template #action="{ row }">
          <IconActionGroup :actions="actionBtns" :row="row" />
        </template>
      </Table>
    </div>
    <Drawer
      v-model="drawerVisible"
      :title="addFlag ? '新增任务' : '编辑任务'"
      :type="addFlag ? 'add' : 'edit'"
      size="808px"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <JobForm ref="jobFormRef" :edit-data="editRow" />
    </Drawer>

    <Drawer
      v-model="itemDrawerVisible"
      :hide-footer="true"
      title="调度日志列表"
      icon="mdi:drive-document"
      size="1200px"
    >
      <ItemIdex ref="jobFormRef" :task-data="editRow" />
    </Drawer>
  </MainContainer>
</template>

