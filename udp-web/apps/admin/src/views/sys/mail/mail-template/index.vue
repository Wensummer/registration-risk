<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { MailTemplate, MailTemplateQueryParams } from '#/api/mail/types';

import { computed, h, reactive, ref } from 'vue';

import {
  BusinessFilterBar,
  Dialog,
  Drawer,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';

import { ElMessage, ElMessageBox } from 'element-plus';

import {
  deleteMailTemplate,
  getMailTemplateList,
  updateMailTemplateStatus,
} from '#/api/mail';
import { StatusTag } from '#/components/custom-tags';
import { MainContainer } from '#/components/main-container';

import MailTemplateForm from './components/mail-template-form.vue';
import MailTemplateSendTest from './components/mail-template-send-test.vue';

// 查询
const searchParams = ref<MailTemplateQueryParams>({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'templateCode',
    type: 'input',
    width: 220,
    placeholder: '请输入模板编码',
  },
  {
    prop: 'templateName',
    type: 'input',
    width: 220,
    placeholder: '请输入模板名称',
  },
  {
    prop: 'templateType',
    label: '模板类型',
    type: 'select',
    placeholder: '请选择模板类型',
    options: [
      { label: '通知', value: 1 },
      { label: '验证码', value: 2 },
      { label: '营销', value: 3 },
      { label: '系统', value: 4 },
    ],
  },
  {
    prop: 'status',
    label: '状态',
    type: 'select',
    placeholder: '请选择状态',
    options: [
      { label: '已启用', value: 1 },
      { label: '未启用', value: 0 },
    ],
  },
];

// 列表信息
const columns = reactive<TableColumn[]>([
  { prop: 'templateCode', label: '模板编码', minWidth: 120 },
  { prop: 'templateName', label: '模板名称', minWidth: 120 },
  {
    prop: 'templateType',
    label: '模板类型',
    width: 100,
    render: ({ row }: { row: MailTemplate }) => {
      const typeMap: Record<number, string> = {
        1: '通知',
        2: '验证码',
        3: '营销',
        4: '系统',
      };
      return typeMap[row.templateType] || '-';
    },
  },
  { prop: 'subject', label: '邮件主题', minWidth: 200 },
  { prop: 'accountName', label: '邮箱渠道', minWidth: 120 },
  { prop: 'useCount', label: '使用次数', width: 100 },
  { prop: 'lastUsedTime', label: '最后使用时间', width: 160 },
  { prop: 'createTime', label: '创建时间', width: 160 },
  {
    prop: 'status',
    label: '状态',
    width: 90,
    render: ({ row }: { row: MailTemplate }) =>
      h(StatusTag, {
        value: row.status || 0,
      }),
  },
]);

// 配置 API
const api = {
  list: (params: any) => getMailTemplateList(params),
  delete: (id: string) => deleteMailTemplate(id),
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
const mailTemplateFormRef = ref<typeof MailTemplateForm>();
const drawerType = ref<'add' | 'edit' | 'view'>('add');
const drawerTitle = computed(() => {
  if (drawerType.value === 'add') {
    return '新增邮件模板';
  } else if (drawerType.value === 'edit') {
    return '编辑邮件模板';
  } else {
    return '查看邮件模板';
  }
});

// 测试发送相关
const testSendDialogVisible = ref(false);
const testSendTemplateId = ref<string>('');
const testSendComponentRef = ref<typeof MailTemplateSendTest>();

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
  const flag = await mailTemplateFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};

const handleChangeStatus = async (row: MailTemplate) => {
  const actionText = row.status === 0 ? '启用' : '停用';
  ElMessageBox.confirm(`确定要${actionText}这条数据吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async (action) => {
    if (action === 'confirm') {
      await updateMailTemplateStatus(row.id, row.status === 0 ? 1 : 0);
      ElMessage.success(row.status === 0 ? '启用成功' : '停用成功');
      refresh();
    }
  });
};

const handleDelete = async (row: MailTemplate) => {
  ElMessageBox.confirm('确定要删除这条数据吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async (action) => {
    if (action === 'confirm') {
      await deleteMailTemplate(row.id);
      ElMessage.success('删除成功');
      refresh();
    }
  });
};

// 打开测试发送对话框
const handleOpenTestSend = (row: MailTemplate) => {
  testSendTemplateId.value = row.id;
  testSendDialogVisible.value = true;
};

// 处理测试发送
const handleTestSend = async () => {
  const result = await testSendComponentRef.value?.handleSend();
  if (result) {
    testSendDialogVisible.value = false;
    testSendTemplateId.value = '';
  }
};

const actionBtns: IconActionItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    onClick: (row: MailTemplate) => handleEdit(row),
  },
  {
    key: 'test',
    label: '测试发送',
    icon: 'mdi:send-outline',
    onClick: (row: MailTemplate) => handleOpenTestSend(row),
  },
  {
    key: 'enable',
    label: '启用',
    icon: 'hx-line-built-in:checkbox-circle-line',
    type: 'primary',
    show: (row: MailTemplate) => row.status === 0,
    onClick: (row: MailTemplate) => handleChangeStatus(row),
  },
  {
    key: 'disable',
    label: '停用',
    icon: 'hx-line-built-in:forbid-line',
    type: 'danger',
    show: (row: MailTemplate) => row.status === 1,
    onClick: (row: MailTemplate) => handleChangeStatus(row),
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: MailTemplate) => handleDelete(row),
  },
];

const cardOptions = ref({
  title: 'templateName',
  icon: 'material-symbols:mail-outline-rounded',
  columns: [
    { prop: 'templateCode', label: '模板编码', className: 'w-full truncate' },
    {
      prop: 'templateType',
      label: '模板类型',
      className: 'w-full truncate',
      render: ({ row }: { row: MailTemplate }) => {
        const typeMap: Record<number, string> = {
          1: '通知',
          2: '验证码',
          3: '营销',
          4: '系统',
        };
        return typeMap[row.templateType] || '-';
      },
    },
    { prop: 'subject', label: '邮件主题', className: 'w-full truncate' },
    { prop: 'accountName', label: '邮箱渠道', className: 'w-full truncate' },
    {
      prop: 'status',
      label: '状态',
      className: 'w-full truncate',
      render: ({ row }: { row: MailTemplate }) =>
        h(StatusTag, {
          value: row.status || 0,
        }),
    },
  ],
  showActions: true,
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
        action-width="150px"
        @refresh="refresh"
        @selection-change="handleSelectionChange"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
        :on-batch-delete="batchDelete"
      >
        <template #top-actions>
          <div class="flex flex-wrap items-center gap-2">
            <IconButton type="primary" icon-type="add" @click="handleAdd">
              新增模板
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
      <MailTemplateForm
        ref="mailTemplateFormRef"
        :edit-data="editRow"
        :type="drawerType"
      />
    </Drawer>
    <!-- 测试发送对话框 -->
    <Dialog
      v-model="testSendDialogVisible"
      title="测试发送邮件"
      width="800px"
      :close-on-click-modal="false"
      confirm-text="发送"
      @close="testSendDialogVisible = false"
      @confirm="handleTestSend"
    >
      <MailTemplateSendTest
        v-if="testSendDialogVisible && testSendTemplateId"
        ref="testSendComponentRef"
        :template-id="testSendTemplateId"
      />
    </Dialog>
  </MainContainer>
</template>

