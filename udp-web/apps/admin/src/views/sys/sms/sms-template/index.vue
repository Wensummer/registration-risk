<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { SmsTemplate, SmsTemplateQueryParams } from '#/api/sms/types';

import { computed, h, onMounted, reactive, ref } from 'vue';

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
  deleteSmsTemplate,
  getSmsChannelList,
  getSmsTemplateList,
  updateSmsTemplate,
} from '#/api/sms';
import { StatusTag } from '#/components/custom-tags';
import { MainContainer } from '#/components/main-container';

import SmsTemplateForm from './components/sms-template-form.vue';
import SmsTemplateSendTest from './components/sms-template-send-test.vue';

// 渠道列表
const channelList = ref<any[]>([]);

// 加载渠道列表
const loadChannelList = async () => {
  const res = await getSmsChannelList({
    current: 1,
    size: 100,
    model: { status: null },
  });
  channelList.value = res.records.map((item: any) => ({
    label: item.signature,
    value: item.id,
  }));
};

// 查询
const searchParams = ref<SmsTemplateQueryParams>({});
const filterItems = computed<BusinessFilterItem[]>(() => [
  {
    prop: 'keyword',
    type: 'input',
    width: 220,
    placeholder: '请输入模板名称或编码',
  },
  {
    prop: 'type',
    label: '模板类型',
    type: 'select',
    placeholder: '请选择模板类型',
    options: [
      { label: '验证码', value: 1 },
      { label: '通知', value: 2 },
      { label: '推广', value: 3 },
    ],
  },
  {
    prop: 'channelId',
    label: '短信渠道',
    type: 'select',
    placeholder: '请选择短信渠道',
    options: channelList.value as any,
  },
  {
    prop: 'status',
    label: '模板状态',
    type: 'select',
    placeholder: '请选择模板状态',
    options: [
      { label: '已启用', value: 1 },
      { label: '已禁用', value: 0 },
    ],
  },
]);

// 列表信息
const columns = reactive<TableColumn[]>([
  { prop: 'name', label: '模板名称', minWidth: 150 },
  {
    prop: 'code',
    label: '模板编码',
    minWidth: 120,
    render: ({ row }) =>
      h(
        'span',
        {
          class: 'text-primary cursor-pointer',
          onClick: () => {
            handleView(row);
          },
        },
        row.code,
      ),
  },
  {
    prop: 'type',
    label: '模板类型',
    width: 100,
    render: ({ row }) => {
      const typeMap: Record<number, string> = {
        1: '验证码',
        2: '通知',
        3: '推广',
      };
      return h('span', typeMap[row.type] || '未知');
    },
  },
  { prop: 'channelName', label: '短信渠道', minWidth: 80 },
  { prop: 'content', label: '模板内容', minWidth: 200 },
  {
    prop: 'params',
    label: '模板参数',
    minWidth: 150,
    render: ({ row }) => {
      if (!row.params || row.params.length === 0) {
        return h('span', { class: 'text-gray-400' }, '无参数');
      }
      return h(
        'div',
        { class: 'flex flex-wrap gap-1' },
        row.params.map((param: string) =>
          h(
            'span',
            { class: 'px-2 py-0.5 bg-blue-100 text-blue-600 rounded text-xs' },
            param,
          ),
        ),
      );
    },
  },
  { prop: 'apiTemplateId', label: 'API模板ID', width: 160 },
  { prop: 'recordSort', label: '排序', width: 80 },
  {
    prop: 'status',
    label: '状态',
    width: 90,
    render: ({ row }: { row: SmsTemplate }) =>
      h(StatusTag, {
        value: row.status || 0,
      }),
  },
  { prop: 'useCount', label: '使用次数', width: 100 },
  { prop: 'createTime', label: '创建时间', width: 160 },
]);

// 卡片配置
const cardOptions = ref({
  title: 'name',
  icon: 'material-symbols:sms-rounded',
  columns: [
    { prop: 'code', label: '模板编码', className: 'w-full truncate' },
    {
      prop: 'type',
      label: '模板类型',
      render: ({ row }: { row: SmsTemplate }) => {
        const typeMap: Record<number, string> = {
          1: '验证码',
          2: '通知',
          3: '推广',
        };
        return h(
          'span',
          { class: 'text-blue-600' },
          typeMap[row.type] || '未知',
        );
      },
    },
    {
      prop: 'status',
      label: '模板状态',
      render: ({ row }: { row: SmsTemplate }) =>
        h(StatusTag, {
          value: row.status || 0,
          activeText: '已启用',
          inactiveText: '已禁用',
        }),
    },
    {
      prop: 'channelName',
      label: '短信渠道',
      className: 'w-full truncate',
    },
  ],
  showActions: true,
  onItemClick: (row: any) => handleView(row as SmsTemplate),
});

// 配置 API
const api = {
  list: (params: any) => getSmsTemplateList(params),
  delete: (id: string) => deleteSmsTemplate(id),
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

const actionBtns: IconActionItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    onClick: (row: SmsTemplate) => handleEdit(row),
  },
  {
    key: 'test',
    label: '测试',
    icon: 'hx-line-built-in:sound-module-line',
    onClick: (row: SmsTemplate) => handleTestSend(row),
  },
  {
    key: 'enable',
    label: '启用',
    icon: 'hx-line-built-in:checkbox-circle-line',
    type: 'primary',
    show: (row: SmsTemplate) => row.status === 0,
    onClick: (row: SmsTemplate) => handleChangeStatus(row),
  },
  {
    key: 'disable',
    label: '停用',
    icon: 'hx-line-built-in:forbid-line',
    type: 'danger',
    show: (row: SmsTemplate) => row.status === 1,
    onClick: (row: SmsTemplate) => handleChangeStatus(row),
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: SmsTemplate) => handleDelete(row),
  },
];

const drawerVisible = ref(false);
const templateFormRef = ref<typeof SmsTemplateForm>();
const drawerType = ref<'add' | 'edit' | 'view'>('add');
const drawerTitle = computed(() => {
  if (drawerType.value === 'add') {
    return '新增短信模板';
  } else if (drawerType.value === 'edit') {
    return '编辑短信模板';
  } else {
    return '查看短信模板';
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
  const flag = await templateFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};

const handleChangeStatus = async (row: SmsTemplate) => {
  const actionText = row.status === 0 ? '启用' : '禁用';
  ElMessageBox.confirm(`确定要${actionText}这条数据吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async (action) => {
    if (action === 'confirm') {
      await updateSmsTemplate({
        ...row,
        status: row.status === 0 ? 1 : 0,
      });
      ElMessage.success(row.status === 0 ? '启用成功' : '禁用成功');
      refresh();
    }
  });
};

const handleDelete = async (row: SmsTemplate) => {
  ElMessageBox.confirm('确定要删除这条数据吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async (action) => {
    if (action === 'confirm') {
      await deleteSmsTemplate(row.id);
      ElMessage.success('删除成功');
      refresh();
    }
  });
};

// 测试发送
const testSendVisible = ref(false);
const testSendTemplateId = ref('');
const testSendRef = ref();

const handleTestSend = (row: SmsTemplate) => {
  testSendTemplateId.value = row.id;
  testSendVisible.value = true;
};

const handleTestSendConfirm = async () => {
  const flag = await testSendRef.value?.handleSend();
  if (flag) {
    testSendVisible.value = false;
  }
};
onMounted(() => {
  loadChannelList();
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
      size="900px"
      :show-confirm-button="drawerType !== 'view'"
      :cancel-text="drawerType === 'view' ? '关闭' : '取消'"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <SmsTemplateForm
        ref="templateFormRef"
        :edit-data="editRow"
        :type="drawerType"
        :channel-list="channelList"
      />
    </Drawer>

    <!-- 测试发送弹窗 -->
    <Dialog
      v-model="testSendVisible"
      title="测试发送"
      icon="mdi:send"
      width="600px"
      @confirm="handleTestSendConfirm"
      @cancel="testSendVisible = false"
    >
      <SmsTemplateSendTest
        ref="testSendRef"
        :template-id="testSendTemplateId"
      />
    </Dialog>
  </MainContainer>
</template>

<style scoped lang="scss">
// 修复卡片悬浮时的遮挡问题
:deep(.el-card) {
  position: relative;

  &:hover {
    z-index: 10;
  }
}
</style>
