<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';
import type { HxIconLib } from '#/api/icon/types';

import { computed, h, onMounted, ref } from 'vue';

import {
  BusinessFilterBar,
  Drawer,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';

import { MainContainer } from '#/components/main-container';

import { ElMessage, ElMessageBox } from 'element-plus';

import IconLibraryForm from './icon-library-form.vue';

import {
  createIconLib,
  deleteIconLib,
  getIconLibList,
  updateIconLib,
} from '#/api/icon';

const emit = defineEmits(['manage-icons']);

const searchParams = ref({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'likeQueryLibName',
    type: 'input',
    width: 220,
    placeholder: '请输入图标库名称',
  },
  {
    prop: 'likeQueryLibCode',
    type: 'input',
    placeholder: '请输入图标库编码',
  },
];

const columns: TableColumn[] = [
  { prop: 'libName', label: '图标库名称', minWidth: '120' },
  { prop: 'libCode', label: '图标库编码', minWidth: '150' },
  // { prop: 'iconCount', label: '图标数量', width: '90', },
  { prop: 'libDesc', label: '描述', minWidth: '150' },
  // { prop: 'createUser', label: '创建人', width: '120' },
  { prop: 'createTime', label: '创建时间', width: '160' },
  // { prop: 'updateUser', label: '更新人', width: '120' },
  { prop: 'updateTime', label: '更新时间', width: '160' },
];

const cardOptions = ref({
  title: 'libName',
  icon: {
    name: 'mdi:image-multiple-outline',
    backgroundColor: 'var(--el-color-primary-light-9)',
    color: 'var(--el-color-primary)',
  },
  columns: [
    {
      prop: 'libCode',
      label: '图标库编码',
      className: 'w-full',
    },
    {
      prop: 'libDesc',
      label: '描述',
      className: 'w-full truncate',
      render: ({ row }: { row: HxIconLib }) =>
        h('span', {}, row.libDesc || '-'),
    },
    {
      prop: 'createTime',
      label: '创建时间',
      className: 'w-full',
    },
    {
      prop: 'updateTime',
      label: '更新时间',
      className: 'w-full',
    },
  ],
  badge: {
    prop: 'libCode',
    label: '图标库编码',
    render: ({ row }: { row: HxIconLib }) =>
      h(
        'div',
        {
          class:
            'h-full w-full rounded-es-[calc(var(--radius)+6px)] rounded-se-[calc(var(--radius)+6px)] bg-blue-50 px-3 py-1 text-xs text-blue-600',
        },
        row.libCode || '-',
      ),
  },
  showActions: true,
});

const actionBtns: IconActionItem[] = [
  {
    key: 'manage',
    label: '管理图标',
    icon: 'mdi:image-multiple-outline',
    onClick: (row: HxIconLib) => {
      emit('manage-icons', row);
    },
  },
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    onClick: (row: HxIconLib) => {
      handleEdit(row);
    },
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: HxIconLib) => {
      handleDelete(row);
    },
  },
];

const {
  loading,
  data,
  refresh,
  search,
  reset,
  pagination,
  handleSizeChange,
  handleCurrentPageChange,
} = useTable({
  api: {
    list: (params: any) => getIconLibList(params),
  },
});

const dialogVisible = ref(false);
const dialogType = ref<'add' | 'edit'>('add');
const dialogTitle = computed(() =>
  dialogType.value === 'edit' ? '编辑图标库' : '新增图标库',
);
const currentRow = ref<HxIconLib | null>(null);
const iconLibraryFormRef = ref();

const handleAdd = () => {
  dialogType.value = 'add';
  currentRow.value = null;
  dialogVisible.value = true;
};

const handleEdit = (row: HxIconLib) => {
  dialogType.value = 'edit';
  currentRow.value = { ...row };
  dialogVisible.value = true;
};

const handleDelete = (row: HxIconLib) => {
  ElMessageBox.confirm(`确定要删除该图标库吗？`, '警告', {
    type: 'warning',
  }).then(() => {
    deleteIconLib(row.id!).then(() => {
      refresh();
      ElMessage.success('删除成功');
    });
  });
};

const handleConfirm = async () => {
  try {
    const formData = await iconLibraryFormRef.value.submit();
    if (!formData) return;
    if (formData.id) {
      // 编辑
      await updateIconLib(formData);
    } else {
      // 新增
      await createIconLib(formData);
    }
    dialogVisible.value = false;
    refresh();
    ElMessage.success('保存成功');
  } catch (e) {
    console.log(e);
  }
};

onMounted(() => {
  refresh();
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
        show-action
        show-pagination
        action-width="124px"
        @refresh="refresh"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
      >
        <template #top-actions>
          <div class="flex flex-wrap items-center gap-2">
            <IconButton type="primary" icon-type="add" @click="handleAdd">
              新增图标库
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
      v-model="dialogVisible"
      :title="dialogTitle"
      :type="dialogType"
      size="500px"
      @confirm="handleConfirm"
    >
      <IconLibraryForm ref="iconLibraryFormRef" :edit-data="currentRow" />
    </Drawer>
  </MainContainer>
</template>

<style scoped lang="scss">
:deep(.el-table) {
  height: 100%;
}
</style>
