<script setup lang="ts">
import type { SearchItemConfig } from '@udp/component-ui';

import { h, ref } from 'vue';

import { Drawer, Search, Table, useTable } from '@udp/component-ui';

import { Plus } from '@element-plus/icons-vue';

import { deleteSingle, page } from '#/api/notice';
import { MainContainer } from '#/components/main-container';

import DicForm from './components/notice-form.vue';

// 查询
const searchParams = ref({});
const searchItems: SearchItemConfig[] = [
  {
    prop: 'content',
    label: '公告信息',
    type: 'input' as const,
    showInCollapsed: true,
    placeholder: '请输入公告信息',
  },
  {
    prop: 'noticeType',
    label: '类型',
    type: 'select' as const,
    showInCollapsed: true,
    options: [
      { label: '公告', value: '0' },
      { label: '通知', value: '1' },
    ],
  },
  {
    prop: 'noticeStatus',
    label: '状态',
    type: 'select' as const,
    showInCollapsed: true,
    options: [
      { label: '草稿', value: '0' },
      { label: '发布', value: '1' },
    ],
  },
];

// 列表信息
const columns = [
  { prop: 'title', label: '标题' },
  {
    prop: 'noticeType',
    label: '类型',
    render: ({ row }: any) => {
      return h(
        'el-tag',
        {
          type: +row.noticeType == 0 ? 'success' : 'info',
        },
        row.jobGroup == '0' ? '公告' : '通知',
      );
    },
  },
  { prop: 'createUserName', label: '创建人' },
  { prop: 'createTime', label: '创建时间' },
  { prop: 'publishUserName', label: '发布人' },
  { prop: 'publishTime', label: '发布时间' },
  {
    prop: 'noticeStatus',
    label: '状态',
    render: ({ row }: any) => {
      return h(
        'el-tag',
        {
          type: +row.noticeStatus == 0 ? 'success' : 'info',
        },
        row.jobGroup == '0' ? '草稿' : '发布',
      );
    },
  },
];

const cardOptions = ref({
  title: 'title',
  icon: 'mdi:bullhorn-outline',
  columns: [
    {
      prop: 'noticeType',
      label: '类型',
      render: ({ row }: any) =>
        h(
          'el-tag',
          {
            type: +row.noticeType == 0 ? 'success' : 'info',
          },
          row.jobGroup == '0' ? '公告' : '通知',
        ),
    },
    { prop: 'createUserName', label: '创建人', className: 'w-full truncate' },
    { prop: 'createTime', label: '创建时间', className: 'w-full truncate' },
    { prop: 'publishUserName', label: '发布人', className: 'w-full truncate' },
    {
      prop: 'noticeStatus',
      label: '状态',
      render: ({ row }: any) =>
        h(
          'el-tag',
          {
            type: +row.noticeStatus == 0 ? 'success' : 'info',
          },
          row.jobGroup == '0' ? '草稿' : '发布',
        ),
    },
  ],
  showActions: true,
});

// 配置 API
const api = {
  list: (params: any) => {
    // 构造分页参数
    const pageParam = {
      model: {
        content: params.content || undefined,
        noticeType: params.noticeType || undefined,
        noticeStatus: params.noticeStatus || undefined,
      },
      current: params.page || 1,
      size: params.pageSize || 10,
    };
    return page(pageParam);
  },
  delete: (id: string) => {
    const param = { id };
    return deleteSingle(param);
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
const dicFormRef = ref<typeof DicForm>();
const itemDrawerVisible = ref(false);

const handleAdd = () => {
  drawerVisible.value = true;
};

const editRow = ref<any>(null);
const handleEdit = (row: any, index: number) => {
  editRow.value = row;
  drawerVisible.value = true;
};

const handleConfigItem = (row: any, index: number) => {
  editRow.value = row;
  itemDrawerVisible.value = true;
};

const handleAddSuccess = async () => {
  const flag = await dicFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};
</script>
<template>
  <MainContainer>
    <template #search>
      <Search
        v-model="searchParams"
        :items="searchItems"
        @search="search"
        @reset="reset"
      />
    </template>
    <Table
      :data="data"
      :columns="columns"
      :card-options="cardOptions"
      :loading="loading"
      :pagination="pagination"
      show-toolbar
      selection
      show-pagination
      show-action
      :show-layout="true"
      :layout-type="dataLayout"
      action-width="250px"
      @refresh="refresh"
      @selection-change="handleSelectionChange"
      @size-change="handleSizeChange"
      @current-page-change="handleCurrentPageChange"
      :on-edit="handleEdit"
      :on-delete="deleteRow"
      :on-batch-delete="batchDelete"
    >
      <template #top-actions>
        <el-button type="primary" :icon="Plus" @click="handleAdd">
          新增
        </el-button>
      </template>

      <template #action="{ row, index }">
        <el-button type="primary" link @click="handleConfigItem(row, index)">
          调度日志
        </el-button>
        <el-button type="primary" link @click="handleEdit(row, index)">
          编辑
        </el-button>
        <el-button
          v-if="row.jobStatus == '1'"
          type="primary"
          link
          @click="handleEdit(row, index)"
        >
          暂停
        </el-button>
        <el-button
          v-if="row.jobStatus == '0'"
          type="primary"
          link
          @click="handleEdit(row, index)"
        >
          启用
        </el-button>
        <el-button type="primary" link @click="deleteRow(row, index)">
          删除
        </el-button>
      </template>
      <template #card-actions="{ row }">
        <el-button type="primary" link @click="handleConfigItem(row, 0)">
          调度日志
        </el-button>
        <el-button type="primary" link @click="handleEdit(row, 0)">
          编辑
        </el-button>
        <el-button
          v-if="row.jobStatus == '1'"
          type="primary"
          link
          @click="handleEdit(row, 0)"
        >
          暂停
        </el-button>
        <el-button
          v-if="row.jobStatus == '0'"
          type="primary"
          link
          @click="handleEdit(row, 0)"
        >
          启用
        </el-button>
        <el-button type="primary" link @click="deleteRow(row)">删除</el-button>
      </template>
    </Table>
    <Drawer
      v-model="drawerVisible"
      title="新增"
      type="add"
      size="808px"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <DicForm ref="dicFormRef" :edit-data="editRow" />
    </Drawer>
  </MainContainer>
</template>

