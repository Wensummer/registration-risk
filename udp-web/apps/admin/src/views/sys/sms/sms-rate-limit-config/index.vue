<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type {
  SmsRateLimitConfig,
  SmsRateLimitConfigQueryParams,
} from '#/api/sms/types';

import { computed, h, reactive, ref } from 'vue';

import {
  BusinessFilterBar,
  Drawer,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';

import { ElMessage, ElMessageBox } from 'element-plus';

import { deleteSmsRateLimitConfig, getSmsRateLimitConfigList } from '#/api/sms';
import { Tag } from '#/components/custom-tags';
import { MainContainer } from '#/components/main-container';

import SmsRateLimitConfigForm from './components/sms-rate-limit-config-form.vue';

// 限流规则选项（与表单保持一致）
const ruleCodeOptions = [
  { label: '手机号每分钟限流', value: 'PHONE_MINUTE' },
  { label: '手机号每小时限流', value: 'PHONE_HOUR' },
  { label: '手机号每天限流', value: 'PHONE_DAY' },
  { label: 'IP每小时限流', value: 'IP_HOUR' },
  { label: '全局每分钟限流', value: 'GLOBAL_MINUTE' },
];

// 查询
const searchParams = ref<SmsRateLimitConfigQueryParams>({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'ruleCode',
    label: '规则类型',
    type: 'select',
    options: ruleCodeOptions,
  },
  {
    prop: 'status',
    label: '状态',
    type: 'select',
    options: [
      { label: '禁用', value: 0 },
      { label: '启用', value: 1 },
    ],
  },
];

// 列表信息
const columns = reactive<TableColumn[]>([
  {
    prop: 'ruleCode',
    label: '规则类型',
    render: ({ row }: { row: SmsRateLimitConfig }) =>
      h(Tag, {
        value: row.ruleCode,
        effect: 'plain',
        hit: true,
        options: ruleCodeOptions.map((opt) => ({
          label: opt.label,
          value: opt.value,
          type: 'primary' as const,
        })),
      }),
  },
  { prop: 'limitCount', label: '限流次数' },
  { prop: 'description', label: '规则描述' },
  {
    prop: 'status',
    label: '状态',
    render: ({ row }: { row: SmsRateLimitConfig }) =>
      h(Tag, {
        value: row.status,
        effect: 'plain',
        hit: true,
        options: [
          { label: '禁用', value: 0, type: 'info' },
          { label: '启用', value: 1, type: 'success' },
        ],
      }),
  },
  { prop: 'createTime', label: '创建时间' },
]);

const actionBtns: IconActionItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    onClick: (row: SmsRateLimitConfig) => handleEdit(row),
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: SmsRateLimitConfig) => handleDelete(row),
  },
];

// 配置 API
const api = {
  list: (params: any) => getSmsRateLimitConfigList(params),
  delete: (id: string) => deleteSmsRateLimitConfig([id]),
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
const smsRateLimitConfigFormRef = ref<typeof SmsRateLimitConfigForm>();
const drawerType = ref<'add' | 'edit' | 'view'>('add');
const drawerTitle = computed(() => {
  if (drawerType.value === 'add') {
    return '配置限流规则';
  } else if (drawerType.value === 'edit') {
    return '编辑限流规则';
  } else {
    return '查看限流规则';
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
  const flag = await smsRateLimitConfigFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};

const handleDelete = async (row: SmsRateLimitConfig) => {
  ElMessageBox.confirm(
    '此限流规则为系统预设规则，删除后将无法进行该维度的限流控制。确认删除？',
    '删除系统限流规则',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    },
  ).then(async (action) => {
    if (action === 'confirm') {
      await deleteSmsRateLimitConfig({ id: row.id });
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
              配置限流规则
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
      <SmsRateLimitConfigForm
        ref="smsRateLimitConfigFormRef"
        :edit-data="editRow"
        :type="drawerType"
      />
    </Drawer>
  </MainContainer>
</template>

