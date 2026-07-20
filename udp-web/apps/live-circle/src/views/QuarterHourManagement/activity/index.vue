<script setup lang="ts">
import type { SearchItemConfig, TableColumn } from '@udp/component-ui';

import { h, onActivated, ref } from 'vue';
import { useRouter } from 'vue-router';

import { Search, Table, useTable } from '@udp/component-ui';
import { Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox, ElTag } from 'element-plus';

import {
  deleteActivity,
  getActivityPage,
  offlineActivity,
  publishActivity,
} from '#/api/activity';
import type { ActivityPageItem, ActivityStatus } from '#/api/activity/types';
import { MainContainer } from '#/components/main-container';

import {
  ACTIVITY_STATUS_MAP,
  ACTIVITY_STATUS_OPTIONS,
  formatTimeRange,
} from './data';

defineOptions({ name: 'ActivityManage' });

const router = useRouter();

// ==================== 搜索配置 ====================
const searchParams = ref({
  title: '',
  status: '' as '' | ActivityStatus,
});

const searchItems: SearchItemConfig[] = [
  {
    prop: 'title',
    label: '活动名称',
    type: 'input',
    placeholder: '请输入',
  },
  {
    prop: 'status',
    label: '发布状态',
    type: 'select',
    placeholder: '请选择',
    options: ACTIVITY_STATUS_OPTIONS,
  },
];

// ==================== 列表接口 ====================
const api = {
  list: (params: any) => {
    const { title, status } = params?.model ?? {};
    return getActivityPage({
      title: title?.trim() || null,
      status:
        status === '' || status == null
          ? null
          : (Number(status) as ActivityStatus),
      current: params.current,
      size: params.size,
    });
  },
};

const {
  loading,
  data,
  pagination,
  refresh,
  reset,
  search,
  handleSizeChange,
  handleCurrentPageChange,
} = useTable({ api });

// keep-alive 返回时刷新列表(首次进入由 useTable onMounted 加载,跳过避免重复)
let firstLoad = true;
onActivated(() => {
  if (firstLoad) {
    firstLoad = false;
    return;
  }
  refresh();
});

// ==================== 表格列配置 ====================
const columns: TableColumn[] = [
  {
    prop: 'title',
    label: '活动名称',
    minWidth: 180,
    showOverflowTooltip: true,
    formatter: (row: ActivityPageItem) => row.title || '-',
  },
  {
    prop: 'departmentName',
    label: '活动社区',
    minWidth: 120,
    showOverflowTooltip: true,
    formatter: (row: ActivityPageItem) => row.departmentName || '-',
  },
  {
    prop: 'startTime',
    label: '活动时间',
    minWidth: 320,
    formatter: (row: ActivityPageItem) =>
      formatTimeRange(row.startTime, row.endTime),
  },
  {
    prop: 'publishByName',
    label: '发布人',
    width: 120,
    formatter: (row: ActivityPageItem) => row.publishByName || '-',
  },
  {
    prop: 'status',
    label: '发布状态',
    width: 100,
    align: 'center',
    render: ({ row }) => {
      const conf = ACTIVITY_STATUS_MAP[(row as ActivityPageItem).status];
      const text =
        (row as ActivityPageItem).statusText || conf?.text || '-';
      return h(
        ElTag,
        { type: conf?.type, effect: 'light' },
        { default: () => text },
      );
    },
  },
];

// ==================== 跳转编辑页 ====================
const goEdit = (
  mode: 'create' | 'edit' | 'view',
  id?: number | string,
) => {
  router.push({
    path: '/QuarterHourManagement/activity/edit',
    query: { mode, ...(id != null ? { id: String(id) } : {}) },
  });
};

// ==================== 操作按钮 ====================
const actionBtns = [
  {
    text: '发布',
    type: 'primary' as const,
    link: true,
    show: (row: any) => row.status === 0,
    onClick: (row: any) => handlePublish(row),
  },
  {
    text: '编辑',
    type: 'primary' as const,
    link: true,
    show: (row: any) => row.status === 0,
    onClick: (row: any) => goEdit('edit', row.id),
  },
  {
    text: '删除',
    type: 'danger' as const,
    link: true,
    show: (row: any) => row.status === 0,
    onClick: (row: any) => handleDelete(row),
  },
  {
    text: '查看',
    type: 'primary' as const,
    link: true,
    show: (row: any) => row.status === 1,
    onClick: (row: any) => goEdit('view', row.id),
  },
  {
    text: '下架',
    type: 'warning' as const,
    link: true,
    show: (row: any) => row.status === 1,
    onClick: (row: any) => handleOffline(row),
  },
];

// ==================== 二次确认通用流程 ====================
const actionLoading = ref(false);

/** 弹二次确认 → 执行动作 → 成功提示并刷新。取消与业务错误分别静默处理。 */
const confirmAndRun = async (
  title: string,
  message: string,
  action: () => Promise<unknown>,
  successMsg: string,
) => {
  if (actionLoading.value) return;

  try {
    await ElMessageBox.confirm(message, title, {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
  } catch {
    return; // 用户点击取消
  }

  actionLoading.value = true;
  try {
    await action();
    ElMessage.success(successMsg);
    refresh();
  } catch {
    // 错误提示由请求拦截器统一处理
  } finally {
    actionLoading.value = false;
  }
};

const handlePublish = (row: ActivityPageItem) =>
  confirmAndRun(
    '是否发布?',
    '发布后将在对应社区的社区活动板块可见',
    () => publishActivity({ id: row.id }),
    '发布成功',
  );

const handleOffline = (row: ActivityPageItem) =>
  confirmAndRun(
    '是否下架?',
    '下架后无法在社区活动板块中可见',
    () => offlineActivity({ id: row.id }),
    '下架成功',
  );

const handleDelete = (row: ActivityPageItem) =>
  confirmAndRun(
    '是否确认删除?',
    '删除后将无法找回',
    () => deleteActivity({ id: row.id }),
    '删除成功',
  );
</script>

<template>
  <MainContainer>
    <!-- 搜索区域 -->
    <template #search>
      <Search
        v-model="searchParams"
        :items="searchItems"
        @search="search"
        @reset="reset"
      />
    </template>

    <!-- 表格区域 -->
    <Table
      :data="data"
      :columns="columns"
      :loading="loading"
      :pagination="pagination"
      show-toolbar
      show-top-actions
      show-pagination
      show-action
      action-width="180px"
      :column-action-btns="actionBtns"
      @refresh="refresh"
      @size-change="handleSizeChange"
      @current-page-change="handleCurrentPageChange"
    >
      <template #top-actions>
        <el-button type="primary" :icon="Plus" @click="goEdit('create')">
          新增
        </el-button>
      </template>
    </Table>
  </MainContainer>
</template>

<style scoped lang="scss"></style>
