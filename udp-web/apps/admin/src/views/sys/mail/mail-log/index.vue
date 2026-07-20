<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { MailLog, MailLogQueryParams } from '#/api/mail/types';

import { h, reactive, ref } from 'vue';

import {
  BusinessFilterBar,
  Drawer,
  IconActionGroup,
  Table,
  useTable,
} from '@udp/component-ui';

import { ElMessage, ElTag } from 'element-plus';

import { getMailLogList, getMailLog } from '#/api/mail';
import { MainContainer } from '#/components/main-container';

import MailLogDetail from './components/mail-log-detail.vue';

// 查询
const searchParams = ref<MailLogQueryParams>({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'toEmail',
    type: 'input',
    width: 240,
    placeholder: '请输入收件人邮箱',
  },
  {
    prop: 'sendStatus',
    label: '发送状态',
    type: 'select',
    placeholder: '请选择发送状态',
    options: [
      { label: '待发送', value: 0 },
      { label: '发送成功', value: 1 },
      { label: '发送失败', value: 2 },
    ],
  },
  {
    prop: 'sendTimeRange',
    label: '发送时间',
    type: 'daterange',
    width: 360,
    props: {
      type: 'datetimerange',
      format: 'YYYY-MM-DD HH:mm:ss',
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
    },
  },
];

// 列表信息
const columns = reactive<TableColumn[]>([
  { prop: 'toEmail', label: '收件人邮箱', minWidth: 180 },
  { prop: 'subject', label: '邮件主题', minWidth: 200 },
  { prop: 'accountName', label: '账号名称', minWidth: 120 },
  { prop: 'templateName', label: '模板名称', minWidth: 120 },
  {
    prop: 'sendStatus',
    label: '发送状态',
    width: 120,
    render: ({ row }: { row: MailLog }) => {
      const statusMap: Record<number, { text: string; type: string }> = {
        0: { text: '待发送', type: 'info' },
        1: { text: '发送成功', type: 'success' },
        2: { text: '发送失败', type: 'danger' },
      };
      const status = statusMap[row.sendStatus] || statusMap[0];
      return h(ElTag as any, { type: status?.type as any }, () => status?.text);
    },
  },
  { prop: 'sendTime', label: '发送时间', width: 160 },
  { prop: 'errorMessage', label: '错误信息', minWidth: 200 },
  { prop: 'createTime', label: '创建时间', width: 160 },
]);

const api = {
  list: (params: any) => {
    if (params.model?.sendTimeRange) {
      const [start, end] = params.model.sendTimeRange;
      params.model.sendTimeStart = start;
      params.model.sendTimeEnd = end;
      delete params.model.sendTimeRange;
    }
    return getMailLogList(params);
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
} = useTable({
  api,
});

const drawerVisible = ref(false);
const detailRow = ref<any>(null);
const detailLoading = ref(false);

const handleView = async (row: any) => {
  drawerVisible.value = true;
  detailLoading.value = true;
  try {
    // 通过API获取完整详情，确保包含所有关联信息
    detailRow.value = await getMailLog(String(row.id));
  } catch (error: any) {
    ElMessage.error(error.message || '获取日志详情失败');
    // 如果API失败，使用列表数据作为降级方案
    detailRow.value = row;
  } finally {
    detailLoading.value = false;
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  detailRow.value = null;
};

const handleFilterSearch = (params: Record<string, any>) => {
  search(params);
};

const handleFilterReset = () => {
  reset();
};

const actionBtns: IconActionItem[] = [
  {
    key: 'detail',
    label: '查看详情',
    icon: 'mynaui:eye-solid',
    onClick: (row: any) => handleView(row),
  },
];

const cardOptions = ref({
  title: 'subject',
  icon: 'material-symbols:mail-outline-rounded',
  columns: [
    { prop: 'toEmail', label: '收件人邮箱', className: 'w-full truncate' },
    { prop: 'accountName', label: '账号名称', className: 'w-full truncate' },
    { prop: 'templateName', label: '模板名称', className: 'w-full truncate' },
    {
      prop: 'sendStatus',
      label: '发送状态',
      className: 'w-full truncate',
      render: ({ row }: { row: MailLog }) => {
        const statusMap: Record<number, { text: string; type: string }> = {
          0: { text: '待发送', type: 'info' },
          1: { text: '发送成功', type: 'success' },
          2: { text: '发送失败', type: 'danger' },
        };
        const status = statusMap[row.sendStatus] || statusMap[0];
        return h(
          ElTag as any,
          { type: status?.type as any },
          () => status?.text,
        );
      },
    },
    { prop: 'sendTime', label: '发送时间', className: 'w-full truncate' },
  ],
  showActions: true,
  onItemClick: (row: any) => handleView(row),
});
</script>

<template>
  <MainContainer>
    <div class="bg-background flex h-full w-full flex-col overflow-hidden">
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
        :card-options="cardOptions"
        :loading="loading"
        :pagination="pagination"
        show-toolbar
        show-pagination
        show-action
        :show-layout="true"
        layout-type="table"
        action-width="70px"
        @refresh="refresh"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
      >
        <template #action="{ row }">
          <IconActionGroup :actions="actionBtns" :row="row" />
        </template>
        <template #card-actions="{ row }">
          <IconActionGroup :actions="actionBtns" :row="row" />
        </template>
      </Table>
    </div>
    <Drawer
      v-model="drawerVisible"
      title="邮件日志详情"
      type="view"
      size="900px"
      cancel-text="关闭"
      :show-confirm-button="false"
      :loading="detailLoading"
      @closed="handleDrawerClosed"
    >
      <MailLogDetail v-if="detailRow" :log-data="detailRow" />
    </Drawer>
  </MainContainer>
</template>

