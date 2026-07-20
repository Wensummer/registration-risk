<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { SmsWhitelist, SmsWhitelistQueryParams } from '#/api/sms/types';

import { computed, h, reactive, ref } from 'vue';

import {
  BusinessFilterBar,
  Drawer,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';

import { ElMessage, ElMessageBox, ElTooltip } from 'element-plus';

import { deleteSmsWhitelist, getSmsWhitelistList } from '#/api/sms';
import { Tag } from '#/components/custom-tags';
import { MainContainer } from '#/components/main-container';

import SmsWhitelistForm from './components/sms-whitelist-form.vue';

// 查询
const searchParams = ref<SmsWhitelistQueryParams>({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'type',
    label: '白名单类型',
    type: 'select',
    options: [
      { label: '手机号', value: 'PHONE' },
      { label: 'IP地址', value: 'IP' },
    ],
  },
  {
    prop: 'value',
    label: '白名单值',
    type: 'input',
    placeholder: '请输入手机号或IP地址',
  },
];

// 列表信息
const columns = reactive<TableColumn[]>([
  {
    prop: 'value',
    label: '白名单值',
    minWidth: 160,
    showOverflowTooltip: false,
    render: ({ row }: { row: SmsWhitelist }) =>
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
              row.value || '-',
            ),
          default: () =>
            h(
              'span',
              {
                class: 'block max-w-[240px] truncate',
              },
              row.value || '-',
            ),
        },
      ),
  },
  {
    prop: 'type',
    label: '类型',
    render: ({ row }: { row: SmsWhitelist }) =>
      h(Tag, {
        value: row.type,
        effect: 'plain',
        hit: true,
        options: [
          { label: '手机号', value: 'PHONE' },
          { label: 'IP地址', value: 'IP' },
        ],
      }),
  },
  {
    prop: 'reason',
    label: '加入原因',
    minWidth: 160,
    showOverflowTooltip: false,
    render: ({ row }: { row: SmsWhitelist }) =>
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
              row.reason || '-',
            ),
          default: () =>
            h(
              'span',
              {
                class: 'block max-w-[240px] truncate',
              },
              row.reason || '-',
            ),
        },
      ),
  },
  {
    prop: 'expireTime',
    label: '过期时间',
    render: ({ row }: { row: SmsWhitelist }) =>
      row.expireTime ? row.expireTime : '永久',
  },
  { prop: 'createTime', label: '创建时间' },
]);

const actionBtns: IconActionItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    onClick: (row: SmsWhitelist) => handleEdit(row),
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: SmsWhitelist) => handleDelete(row),
  },
];

// 配置 API
const api = {
  list: (params: any) => getSmsWhitelistList(params),
  delete: (id: string) => deleteSmsWhitelist([id]),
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
const smsWhitelistFormRef = ref<typeof SmsWhitelistForm>();
const drawerType = ref<'add' | 'edit' | 'view'>('add');
const drawerTitle = computed(() => {
  if (drawerType.value === 'add') {
    return '新增白名单';
  } else if (drawerType.value === 'edit') {
    return '编辑白名单';
  } else {
    return '查看白名单';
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

const handleAddSuccess = async () => {
  const flag = await smsWhitelistFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};

const handleDelete = async (row: SmsWhitelist) => {
  ElMessageBox.confirm('确定要删除这条数据吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async (action) => {
    if (action === 'confirm') {
      await deleteSmsWhitelist([row.id]);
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
              新增白名单
            </IconButton>
          </div>
        </template>
        <template #action="{ row }">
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
      <SmsWhitelistForm
        ref="smsWhitelistFormRef"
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
