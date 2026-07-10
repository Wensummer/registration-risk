<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { TemplateGroup, TemplateGroupQueryRequest } from './types';

import type { ColumnConfigType } from '#/api';

import { h, onMounted, reactive, ref } from 'vue';

import {
  BusinessFilterBar,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';
import { useUserStore } from '@udp/stores';

import { ElMessage, ElMessageBox } from 'element-plus';

import { getTableColumns, saveTableColumns } from '#/api';
import { templateGroupApi } from '#/api/codegen/template-group';
import { StatusTag, Tag } from '#/components/custom-tags';
import { MainContainer } from '#/components/main-container';

import TemplateGroupModal from './components/TemplateGroupModal.vue';
import TemplateFileManage from './files/index.vue';

const userStore = useUserStore();

// 视图状态管理
const currentView = ref<'files' | 'groups'>('groups');
const selectedGroupId = ref<number>();

// 当前操作的分组
const currentGroup = ref<TemplateGroup>();

// 弹窗状态
const groupModalVisible = ref(false);

// 分组相关
const groupSearchParams = ref<TemplateGroupQueryRequest>({});
const groupFilterItems: BusinessFilterItem[] = [
  {
    prop: 'groupName',
    type: 'input',
    width: 220,
    placeholder: '请输入分组名称',
  },
  {
    prop: 'groupCode',
    type: 'input',
    width: 220,
    placeholder: '请输入分组编码',
  },
  {
    prop: 'groupType',
    label: '分组类型',
    type: 'select',
    placeholder: '请选择分组类型',
    options: [
      { label: '系统默认', value: 'SYSTEM' },
      { label: '自定义', value: 'CUSTOM' },
    ],
  },
];

const groupColumns = reactive<TableColumn[]>([
  {
    prop: 'groupName',
    label: '分组名称',
    minWidth: 150,
    render: ({ row }: { row: TemplateGroup }) =>
      h(
        'span',
        {
          class: 'text-primary cursor-pointer font-medium',
          onClick: () => handleManageFiles(row),
        },
        row.groupName,
      ),
  },
  { prop: 'groupCode', label: '分组编码', minWidth: 150 },
  { prop: 'description', label: '描述', minWidth: 200 },
  {
    prop: 'groupType',
    label: '分组类型',
    width: 120,
    render: ({ row }: { row: TemplateGroup }) =>
      h('span', row.groupType === 'SYSTEM' ? '系统默认' : '自定义'),
  },
  {
    prop: 'groupType',
    label: '表单类型',
    width: 120,
    render: ({ row }: { row: TemplateGroup }) =>
      h(
        'span',
        ({ SINGLE: '单表', TREE: '树表' } as Record<string, string>)[(row as any).tableType] ?? '父子表',
      ),
  },
  { prop: 'recordSort', label: '排序', minWidth: 50 },
  {
    prop: 'status',
    label: '状态',
    width: 80,
    render: ({ row }: { row: TemplateGroup }) =>
      h(StatusTag, {
        value: row.status ? 1 : 0,
        activeValue: 1,
        inactiveValue: 0,
        activeText: '启用',
        inactiveText: '禁用',
        activeType: 'success',
        inactiveType: 'danger',
        showDot: true,
      }),
  },
  {
    prop: 'isDefault',
    label: '默认分组',
    width: 100,
    render: ({ row }: { row: TemplateGroup }) =>
      h(Tag, {
        value: row.isDefault ? 1 : 0,
        options: [
          { label: '是', value: 1, type: 'primary' },
          { label: '否', value: 0, type: 'info' },
        ],
      }),
  },
  { prop: 'createTime', label: '创建时间', width: 180 },
  {
    prop: 'action',
    label: '操作',
    width: 230,
    fixed: 'right',
    slot: 'action',
  },
]);

const groupActionBtns: IconActionItem[] = [
  {
    key: 'manage',
    label: '管理文件',
    icon: 'mdi:folder-open-outline',
    onClick: (row: TemplateGroup) => handleManageFiles(row),
  },
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    onClick: (row: TemplateGroup) => handleEditGroup(row),
  },
  {
    key: 'default',
    label: '设为默认',
    icon: 'mdi:star-outline',
    onClick: (row: TemplateGroup) => handleSetDefault(row),
    show: (row: TemplateGroup) => !row.isDefault,
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: TemplateGroup) => handleDeleteGroup(row),
    show: (row: TemplateGroup) => row.groupType === 'CUSTOM',
  },
];

// 分组卡片配置
const groupCardOptions = ref({
  title: 'groupName',
  icon: 'mdi:folder-cog-outline',
  columns: [
    { prop: 'groupCode', label: '分组编码', className: 'w-full truncate' },
    { prop: 'description', label: '描述', className: 'w-full truncate' },
    {
      prop: 'groupType',
      label: '分组类型',
      className: 'w-full truncate',
      render: ({ row }: { row: TemplateGroup }) =>
        h('span', row.groupType === 'SYSTEM' ? '系统默认' : '自定义'),
    },
    {
      prop: 'status',
      label: '状态',
      className: 'w-full truncate',
      render: ({ row }: { row: TemplateGroup }) =>
        h(StatusTag, {
          value: row.status ? 1 : 0,
          activeValue: 1,
          inactiveValue: 0,
          activeText: '启用',
          inactiveText: '禁用',
          activeType: 'success',
          inactiveType: 'danger',
          showDot: true,
        }),
    },
    {
      prop: 'isDefault',
      label: '默认分组',
      className: 'w-full truncate',
      render: ({ row }: { row: TemplateGroup }) =>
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
// 分组表格
const {
  loading: groupLoading,
  data: groupData,
  pagination: groupPagination,
  refresh: refreshGroups,
  reset: resetGroups,
  search: searchGroups,
  batchDelete: batchDeleteGroups,
  handleSizeChange: handleGroupSizeChange,
  handleCurrentPageChange: handleGroupCurrentPageChange,
  handleSelectionChange: handleGroupSelectionChange,
} = useTable({
  api: {
    list: (params: any) => templateGroupApi.getPage(params),
    delete: (id: string) => templateGroupApi.delete(Number(id)),
  },
});

// 分组操作
const handleAddGroup = () => {
  currentGroup.value = undefined;
  groupModalVisible.value = true;
};

const handleEditGroup = (row: TemplateGroup) => {
  currentGroup.value = row;
  groupModalVisible.value = true;
};

const handleManageFiles = (row: TemplateGroup) => {
  selectedGroupId.value = row.id;
  currentView.value = 'files';
};

// 返回分组列表
const handleBackToGroups = () => {
  currentView.value = 'groups';
  selectedGroupId.value = undefined;
};

const handleDeleteGroup = async (row: TemplateGroup) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除分组 "${row.groupName}" 吗？删除后该分组下的所有模板文件也将被删除。`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      },
    );

    await templateGroupApi.delete(row.id!);
    ElMessage.success('删除成功');
    refreshGroups();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败');
    }
  }
};

const handleSetDefault = async (row: TemplateGroup) => {
  try {
    await ElMessageBox.confirm(
      `确定要将 "${row.groupName}" 设为默认分组吗？`,
      '设置确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      },
    );

    await templateGroupApi.setDefault(row.id!);
    ElMessage.success('设置成功');
    refreshGroups();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '设置失败');
    }
  }
};

// 弹窗确认
const handleGroupSave = () => {
  groupModalVisible.value = false;
  refreshGroups();
};

const handleGroupFilterSearch = (params: Record<string, any>) => {
  searchGroups(params);
};

const handleGroupFilterReset = () => {
  resetGroups();
};

// 列设置相关
const columnConfig = ref<ColumnConfigType>();
const getColumnConfig = () => {
  getTableColumns('template-group').then((res) => {
    columnConfig.value = res;
  });
};

const saveColumnConfig = async (newColumns: any[]) => {
  try {
    const res = await saveTableColumns({
      id: columnConfig.value?.id,
      accountId: userStore.accountInfo!.id,
      type: 'template-group',
      accountGridArr: newColumns,
    });
    columnConfig.value = {
      ...columnConfig.value,
      id: res.id,
    };
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};

onMounted(() => {
  getColumnConfig();
});
</script>

<template>
  <div class="h-full w-full">
    <MainContainer v-if="currentView === 'groups'">
      <div class="bg-background flex h-full w-full flex-col overflow-hidden">
        <BusinessFilterBar
          v-model="groupSearchParams"
          :items="groupFilterItems"
          :loading="groupLoading"
          @search="handleGroupFilterSearch"
          @reset="handleGroupFilterReset"
        />

        <Table
          :data="groupData"
          :columns="groupColumns"
          :card-options="groupCardOptions"
          :loading="groupLoading"
          :pagination="groupPagination"
          show-toolbar
          show-top-actions
          show-pagination
          :show-layout="true"
          layout-type="table"
          @refresh="refreshGroups"
          @selection-change="handleGroupSelectionChange"
          @size-change="handleGroupSizeChange"
          @current-page-change="handleGroupCurrentPageChange"
          :on-batch-delete="batchDeleteGroups"
          :save-column-config="saveColumnConfig"
        >
          <template #top-actions>
            <div class="flex flex-wrap items-center gap-2">
              <IconButton
                type="primary"
                icon-type="add"
                @click="handleAddGroup"
              >
                新增分组
              </IconButton>
            </div>
          </template>
          <template #action="{ row }">
            <IconActionGroup :actions="groupActionBtns" :row="row" />
          </template>
          <template #card-actions="{ row }">
            <IconActionGroup :actions="groupActionBtns" :row="row" />
          </template>
        </Table>
      </div>

      <!-- 分组编辑弹窗 -->
      <TemplateGroupModal
        v-model="groupModalVisible"
        :group="currentGroup"
        @save="handleGroupSave"
      />
      <!-- 文件管理视图 -->
    </MainContainer>
    <TemplateFileManage
      v-else-if="currentView === 'files' && selectedGroupId"
      :group-id="selectedGroupId"
      @handle-back-info="handleBackToGroups"
    />
  </div>
</template>
