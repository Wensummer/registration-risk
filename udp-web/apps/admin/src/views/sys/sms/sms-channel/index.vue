<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { SmsChannel, SmsChannelQueryParams } from '#/api/sms/types';

import { computed, h, onMounted, reactive, ref } from 'vue';

import {
  BusinessFilterBar,
  Drawer,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';
import { ElMessage, ElMessageBox, ElTooltip } from 'element-plus';

import { getDicItemListByDicCode } from '#/api/dic';
import {
  deleteSmsChannel,
  getSmsChannelList,
  updateSmsChannel,
} from '#/api/sms';
import { StatusTag, Tag } from '#/components/custom-tags';
import { MainContainer } from '#/components/main-container';

import SmsChannelForm from './components/sms-channel-form.vue';

// 查询
const searchParams = ref<SmsChannelQueryParams>({});
const searchSmsTypeList = ref<any[]>([]);
const filterItems = computed<BusinessFilterItem[]>(() => [
  {
    prop: 'signature',
    type: 'input',
    width: 220,
    placeholder: '请输入短信签名',
  },
  {
    prop: 'code',
    label: '渠道编码',
    type: 'select',
    options: searchSmsTypeList.value as any,
  },
  {
    prop: 'status',
    label: '通道状态',
    type: 'select',
    placeholder: '请选择通道状态',
    options: [
      { label: '已启用', value: 1 },
      { label: '未启用', value: 0 },
    ],
  },
]);

// 列表信息
const columns = reactive<TableColumn[]>([
  { prop: 'signature', label: '短信签名', minWidth: 120 },
  {
    prop: 'apiKey',
    label: 'API密钥',
    minWidth: 150,
    showOverflowTooltip: false,
    render: ({ row }: { row: SmsChannel }) =>
      h(
        ElTooltip,
        {
          placement: 'top-start',
          teleported: true,
          popperClass: 'long-text-tooltip',
          showAfter: 200,
        },
        {
          content: () =>
            h(
              'div',
              {
                class: 'long-text-tooltip-content',
              },
              row.apiKey || '-',
            ),
          default: () =>
            h(
              'span',
              {
                class: 'block max-w-[240px] truncate',
              },
              row.apiKey || '-',
            ),
        },
      ),
  },
  {
    prop: 'callbackUrl',
    label: '回调地址',
    minWidth: 200,
    showOverflowTooltip: false,
    render: ({ row }: { row: SmsChannel }) =>
      h(
        ElTooltip,
        {
          placement: 'top-start',
          teleported: true,
          popperClass: 'long-text-tooltip',
          showAfter: 200,
        },
        {
          content: () =>
            h(
              'div',
              {
                class: 'long-text-tooltip-content',
              },
              row.callbackUrl || '-',
            ),
          default: () =>
            h(
              'span',
              {
                class: 'block max-w-[240px] truncate',
              },
              row.callbackUrl || '-',
            ),
        },
      ),
  },
  {
    prop: 'remark',
    label: '备注',
    minWidth: 150,
    showOverflowTooltip: false,
    render: ({ row }: { row: SmsChannel }) =>
      h(
        ElTooltip,
        {
          placement: 'top-start',
          teleported: true,
          popperClass: 'long-text-tooltip',
          showAfter: 200,
        },
        {
          content: () =>
            h(
              'div',
              {
                class: 'long-text-tooltip-content',
              },
              row.remark || '-',
            ),
          default: () =>
            h(
              'span',
              {
                class: 'block max-w-[240px] truncate',
              },
              row.remark || '-',
            ),
        },
      ),
  },
  { prop: 'recordSort', label: '排序', width: 80 },
  { prop: 'createTime', label: '创建时间', width: 160 },
  {
    prop: 'status',
    label: '渠道状态',
    width: 90,
    render: ({ row }: { row: SmsChannel }) =>
      h(StatusTag, {
        value: row.status || 0,
      }),
  },
  {
    prop: 'code',
    label: '渠道编码',
    render: ({ row }: any) => {
      return h(Tag, {
        value: row.code || '-',
        effect: 'plain',
        hit: true,
        options: searchSmsTypeList.value,
      });
    },
  },
]);

// 卡片配置
const cardOptions = ref({
  title: 'signature',
  icon: 'subway:sms-1',
  columns: [
    {
      prop: 'code',
      label: '渠道编码',
      className: 'w-full truncate',
      render: ({ row }: any) => {
        return h(Tag, {
          value: row.code || '-',
          effect: 'plain',
          hit: true,
          options: searchSmsTypeList.value,
        });
      },
    },
    {
      prop: 'status',
      label: '通道状态',
      render: ({ row }: { row: SmsChannel }) =>
        h(StatusTag, {
          value: row.status || 0,
          activeText: '已启用',
          inactiveText: '未启用',
        }),
    },
    {
      prop: 'apiKey',
      label: 'API密钥',
      className: 'w-full truncate',
    },
  ],
  onItemClick: (row: any) => handleView(row as SmsChannel),
  showActions: true,
});
const actionBtns: IconActionItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    onClick: (row: SmsChannel) => handleEdit(row),
  },
  {
    key: 'enable',
    label: '启用',
    icon: 'hx-line-built-in:checkbox-circle-line',
    type: 'primary',
    show: (row: SmsChannel) => row.status === 0,
    onClick: (row: SmsChannel) => handleChangeStatus(row),
  },
  {
    key: 'disable',
    label: '停用',
    icon: 'hx-line-built-in:forbid-line',
    type: 'danger',
    show: (row: SmsChannel) => row.status === 1,
    onClick: (row: SmsChannel) => handleChangeStatus(row),
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: SmsChannel) => handleDelete(row),
  },
];

// 配置 API
const api = {
  list: (params: any) => getSmsChannelList(params),
  delete: (id: string) => deleteSmsChannel([id]),
};

// 使用 Hook
const {
  loading,
  data,
  pagination,
  refresh,
  reset,
  search,
  batchDelete,
  handleSizeChange,
  handleCurrentPageChange,
  handleSelectionChange,
} = useTable({
  api,
});

const drawerVisible = ref(false);
const smsChannelFormRef = ref<typeof SmsChannelForm>();
const drawerType = ref<'add' | 'edit' | 'view'>('add');
const drawerTitle = computed(() => {
  if (drawerType.value === 'add') {
    return '新增短信渠道';
  } else if (drawerType.value === 'edit') {
    return '编辑短信渠道';
  } else {
    return '查看短信渠道';
  }
});

const handleAdd = () => {
  drawerType.value = 'add';
  drawerVisible.value = true;
};

const editRow = ref<any>(null);
const handleEdit = (row: any) => {
  drawerType.value = 'edit';
  editRow.value = row;
  drawerVisible.value = true;
};

const handleView = (row: any) => {
  drawerType.value = 'view';
  editRow.value = row;
  drawerVisible.value = true;
};

const handleAddSuccess = async () => {
  const flag = await smsChannelFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};

const handleChangeStatus = async (row: SmsChannel) => {
  const actionText = row.status === 0 ? '启用' : '停用';
  ElMessageBox.confirm(`确定要${actionText}这条数据吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async (action) => {
    if (action === 'confirm') {
      await updateSmsChannel({
        ...row,
        status: row.status === 0 ? 1 : 0,
      });
      ElMessage.success(row.status === 0 ? '启用成功' : '停用成功');
      refresh();
    }
  });
};

const loadMsgTypeList = () => {
  getDicItemListByDicCode({ dicCode: 'sms_channel', dicAttr: 'base' }).then(
    (res) => {
      searchSmsTypeList.value = res.map((item: any) => ({
        label: item.itemValue,
        value: item.itemCode,
      }));
    },
  );
};
const handleDelete = async (row: SmsChannel) => {
  ElMessageBox.confirm('确定要删除这条数据吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async (action) => {
    if (action === 'confirm') {
      await deleteSmsChannel([row.id]);
      ElMessage.success('删除成功');
      refresh();
    }
  });
};

const handleFilterSearch = (params: Record<string, any>) => {
  search(params);
};

const handleFilterReset = () => {
  reset();
};

onMounted(() => {
  loadMsgTypeList();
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
        show-top-actions
        show-pagination
        show-action
        :show-layout="true"
        layout-type="table"
        action-width="110px"
        @refresh="refresh"
        @selection-change="handleSelectionChange"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
        :on-batch-delete="batchDelete"
      >
        <template #top-actions>
          <div class="flex flex-wrap items-center gap-2">
            <IconButton type="primary" icon-type="add" @click="handleAdd">
              新增渠道
            </IconButton>
          </div>
        </template>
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
      :title="drawerTitle"
      :type="drawerType"
      size="808px"
      :show-confirm-button="drawerType !== 'view'"
      :cancel-text="drawerType === 'view' ? '关闭' : '取消'"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <SmsChannelForm
        ref="smsChannelFormRef"
        :edit-data="editRow"
        :type="drawerType"
      />
    </Drawer>
  </MainContainer>
</template>

<style scoped lang="scss">
:global(.long-text-tooltip) {
  max-width: min(720px, calc(100vw - 32px));
  word-break: break-all;
  overflow-wrap: anywhere;
  white-space: normal;
}

:global(.long-text-tooltip-content) {
  max-width: 100%;
  word-break: break-all;
  overflow-wrap: anywhere;
  white-space: normal;
}
</style>
