<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { SmsLog, SmsLogQueryParams } from '#/api/sms/types';

import { computed, h, onMounted, reactive, ref } from 'vue';

import {
  BusinessFilterBar,
  Drawer,
  IconActionGroup,
  Table,
  useTable,
} from '@udp/component-ui';

import { getSmsChannelList, getSmsLogList } from '#/api/sms';
import { StatusTag, Tag } from '#/components/custom-tags';
import { MainContainer } from '#/components/main-container';

import SmsLogDetail from './components/sms-log-detail.vue';

const searchParams = ref<SmsLogQueryParams>({});
const channelOptions = ref<any[]>([]);
const filterItems = computed<BusinessFilterItem[]>(() => [
  {
    prop: 'mobile',
    type: 'input',
    width: 180,
    placeholder: '请输入手机号',
  },
  {
    prop: 'channelId',
    label: '短信渠道',
    type: 'select',
    placeholder: '请选择短信渠道',
    options: channelOptions.value as any,
  },
  {
    prop: 'isSend',
    label: '发送状态',
    type: 'select',
    placeholder: '请选择发送状态',
    options: [
      { label: '已发送', value: true },
      { label: '未发送', value: false },
    ],
  },
  // {
  //   prop: 'sendTimeRange',
  //   label: '发送时间',
  //   type: 'daterange',
  //   placeholder: ['开始日期', '结束日期'],
  //   props: {
  //     type: 'datetimerange',
  //     format: 'YYYY-MM-DD HH:mm:ss',
  //     valueFormat: 'YYYY-MM-DD HH:mm:ss',
  //   },
  // },
  {
    prop: 'sendTimeRange',
    label: '发送时间',
    type: 'daterange',
    width: 360,
    props: {
      type: 'datetimerange',
      format: 'YYYY-MM-DD HH:mm:ss',
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
      teleported: true,
      placement: 'bottom-end',
      popperOptions: {
        strategy: 'fixed',
        modifiers: [
          {
            name: 'preventOverflow',
            options: {
              boundary: 'viewport',
              padding: 8,
            },
          },
          {
            name: 'flip',
            options: {
              fallbackPlacements: ['bottom-end', 'top-end', 'bottom-start', 'top-start'],
            },
          },
        ],
      },
    },
  },
]);

const columns = reactive<TableColumn[]>([
  { prop: 'mobile', label: '手机号', width: 120 },
  {
    prop: 'channelName',
    label: '短信渠道',
    minWidth: 120,
    render: ({ row }: { row: SmsLog }) =>
      h(Tag, {
        value: row.channelName || '-',
        effect: 'plain',
      }),
  },
  {
    prop: 'templateName',
    label: '模板名称',
    minWidth: 120,
    render: ({ row }: { row: SmsLog }) => row.templateName || '-',
  },
  {
    prop: 'sendContent',
    label: '短信内容',
    minWidth: 200,
    showOverflowTooltip: true,
  },
  {
    prop: 'isSend',
    label: '发送状态',
    width: 90,
    render: ({ row }: { row: SmsLog }) =>
      h(StatusTag, {
        value: row.isSend ? 1 : 0,
        activeText: '已发送',
        inactiveText: '未发送',
      }),
  },
  { prop: 'sendTime', label: '发送时间', width: 160 },
]);

const cardOptions = ref({
  title: 'mobile',
  icon: 'material-symbols:sms-failed-rounded',
  columns: [
    {
      prop: 'channelName',
      label: '短信渠道',
      className: 'w-full truncate',
      render: ({ row }: { row: SmsLog }) =>
        h(Tag, {
          value: row.channelName || '-',
          effect: 'plain',
        }),
    },
    {
      prop: 'isSend',
      label: '发送状态',
      className: 'w-full truncate',
      render: ({ row }: { row: SmsLog }) =>
        h(StatusTag, {
          value: row.isSend ? 1 : 0,
          activeText: '已发送',
          inactiveText: '未发送',
        }),
    },
    {
      prop: 'receiveStatus',
      label: '接收状态',
      className: 'w-full truncate',
      render: ({ row }: { row: SmsLog }) =>
        h(StatusTag, {
          value: row.receiveStatus || 0,
          activeText: '成功',
          inactiveText: '失败',
        }),
    },
    {
      prop: 'sendTime',
      label: '发送时间',
      className: 'w-full truncate',
    },
  ],
  showActions: false,
  onItemClick: (row: any) => handleView(row as SmsLog),
});

const actionBtns: IconActionItem[] = [
  {
    key: 'detail',
    label: '详情',
    icon: 'mynaui:eye-solid',
    onClick: (row: SmsLog) => handleView(row),
  },
];

const api = {
  list: (params: any) => {
    if (params.model?.sendTimeRange) {
      const [start, end] = params.model.sendTimeRange;
      params.model.sendTimeStart = start;
      params.model.sendTimeEnd = end;
      delete params.model.sendTimeRange;
    }
    return getSmsLogList(params);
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
  handleSelectionChange,
} = useTable({
  api,
});

const drawerVisible = ref(false);
const smsLogDetailRef = ref<typeof SmsLogDetail>();
const drawerTitle = computed(() => '短信日志详情');

const editRow = ref<any>(null);
const handleView = (row: any) => {
  editRow.value = row;
  drawerVisible.value = true;
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};

const loadChannelOptions = async () => {
  try {
    const result = await getSmsChannelList({ current: 1, size: 1000 });
    channelOptions.value = result.records.map((item: any) => ({
      label: item.signature,
      value: item.id,
    }));
  } catch (error) {
    console.error('加载渠道选项失败:', error);
  }
};

onMounted(() => {
  loadChannelOptions();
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
        @selection-change="handleSelectionChange"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
      >
        <template #action="{ row }">
          <IconActionGroup :actions="actionBtns" :row="row" />
        </template>
      </Table>
    </div>
    <Drawer
      v-model="drawerVisible"
      :title="drawerTitle"
      type="view"
      size="808px"
      :show-confirm-button="false"
      cancel-text="关闭"
      @closed="handleDrawerClosed"
    >
      <SmsLogDetail ref="smsLogDetailRef" :log-data="editRow" />
    </Drawer>
  </MainContainer>
</template>

