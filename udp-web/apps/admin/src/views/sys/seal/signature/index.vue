<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { Signature, SignatureQueryParams } from '#/api/seal/types';

import { computed, h, onMounted, reactive, ref } from 'vue';

import {
  BusinessFilterBar,
  Drawer,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';

import { ElMessage, ElMessageBox } from 'element-plus';

import { deleteSignature, pageList, setDefaultSignature } from '#/api/seal';
import { StatusTag, Tag } from '#/components/custom-tags';
import { MainContainer } from '#/components/main-container';

import SignatureForm from './components/signature-form.vue';

// 搜索配置
const searchParams = ref<SignatureQueryParams>({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'signatureName',
    type: 'input',
    width: 240,
    placeholder: '请输入签名名称',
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

// 配置 API
const api = {
  list: ({ current, size, model }: any) => {
    const params = {
      current,
      size,
      model: {
        ...model,
        signatureName: searchParams.value.signatureName, // 传入选中的栏目ID
        status: searchParams.value.status,
      },
    };
    return pageList(params);
  },
  delete: (id: string) => deleteSignature({ id: Number(id) }),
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

// 使用标准的刷新方法
const fetchData = () => {
  refresh();
};

// 表格操作按钮配置
const actionBtns: IconActionItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    onClick: (row: any) => handleEdit(row as Signature),
  },
  {
    key: 'default',
    label: '设为默认',
    icon: 'mdi:star-outline',
    onClick: (row: any) => handleSetDefault(row as Signature),
    show: (row: any) => !row.isDefault,
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: any) => handleDelete(row as Signature),
  },
];

const columns = reactive<TableColumn[]>([
  { prop: 'signatureName', label: '签名名称', minWidth: 150 },
  {
    prop: 'svgData',
    label: '签名预览',
    minWidth: 120,
    render: ({ row }: { row: Signature }) => {
      if (row.svgData) {
        return h('div', {
          innerHTML: row.svgData,
          style:
            'width: 80px; height: 40px; border: 1px solid #ddd; display: flex; align-items: center; justify-content: center; cursor: pointer;',
        });
      }
      return '无';
    },
  },
  { prop: 'description', label: '描述', minWidth: 150 },
  { prop: 'createTime', label: '创建时间', minWidth: 180 },
  { prop: 'recordSort', label: '排序', width: 60 },
  {
    prop: 'status',
    label: '状态',
    minWidth: 80,
    render: ({ row }: { row: Signature }) =>
      h(StatusTag, {
        value: row.status || 0,
      }),
  },
  {
    prop: 'isDefault',
    label: '默认签名',
    minWidth: 100,
    render: ({ row }: { row: Signature }) =>
      h(Tag, {
        value: row.isDefault ? 1 : 0,
        options: [
          { label: '是', value: 1, type: 'primary' },
          { label: '否', value: 0, type: 'info' },
        ],
      }),
  },
]);

const cardOptions = ref({
  title: 'signatureName',
  icon: 'mdi:signature-freehand',
  columns: [
    { prop: 'description', label: '描述', className: 'w-full truncate' },
    { prop: 'createTime', label: '创建时间', className: 'w-full truncate' },
    { prop: 'recordSort', label: '排序', className: 'w-full truncate' },
    {
      prop: 'status',
      label: '状态',
      className: 'w-full truncate',
      render: ({ row }: { row: Signature }) =>
        h(StatusTag, {
          value: row.status || 0,
        }),
    },
    {
      prop: 'isDefault',
      label: '默认签名',
      className: 'w-full truncate',
      render: ({ row }: { row: Signature }) =>
        h(Tag, {
          value: row.isDefault ? 1 : 0,
          options: [
            { label: '是', value: 1, type: 'primary' },
            { label: '否', value: 0, type: 'info' },
          ],
        }),
    },
  ],
  showActions: true,
});

// 表单相关
const drawerVisible = ref(false);
const currentRow = ref<Signature>();
const formType = ref<'add' | 'edit' | 'view'>('add');
const signatureFormRef = ref<typeof SignatureForm>();

// 方法定义
const handleCreate = () => {
  formType.value = 'add';
  currentRow.value = undefined;
  drawerVisible.value = true;
};

const handleEdit = (row: Signature) => {
  formType.value = 'edit';
  currentRow.value = row;
  drawerVisible.value = true;
};

const handleDelete = async (row: Signature) => {
  try {
    await ElMessageBox.confirm('确定要删除这条数据吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });

    await deleteSignature({ id: row.id });
    ElMessage.success('删除成功');
    fetchData();
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error);
      ElMessage.error('删除失败');
    }
  }
};

const handleSetDefault = async (row: Signature) => {
  try {
    await setDefaultSignature({ id: row.id });
    ElMessage.success('设置默认签名成功');
    fetchData();
  } catch (error) {
    console.error('设置默认签名失败:', error);
    ElMessage.error('设置默认签名失败');
  }
};

const handleFilterSearch = (params: Record<string, any>) => {
  search(params);
};

const handleFilterReset = () => {
  reset();
};

const handleAddSuccess = async () => {
  const flag = await signatureFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  currentRow.value = undefined;
};

// 计算属性
const drawerTitle = computed(() => {
  switch (formType.value) {
    case 'add': {
      return '新建签名';
    }
    case 'edit': {
      return '编辑签名';
    }
    case 'view': {
      return '查看签名';
    }
    default: {
      return '签名管理';
    }
  }
});

onMounted(() => {
  fetchData();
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
        action-width="140px"
        @refresh="refresh"
        @selection-change="handleSelectionChange"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
        :on-batch-delete="batchDelete"
      >
        <template #top-actions>
          <div class="flex flex-wrap items-center gap-2">
            <IconButton type="primary" icon-type="add" @click="handleCreate">
              新建签名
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

    <!-- 表单抽屉 -->
    <Drawer
      v-model="drawerVisible"
      :title="drawerTitle"
      size="600px"
      destroy-on-close
      :show-confirm-button="formType !== 'view'"
      :cancel-text="formType === 'view' ? '关闭' : '取消'"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <SignatureForm
        ref="signatureFormRef"
        :type="formType"
        :edit-data="currentRow"
      />
    </Drawer>
  </MainContainer>
</template>
