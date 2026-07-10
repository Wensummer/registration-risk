<script setup lang="ts">
import type { SearchItemConfig, TableColumn } from '@udp/component-ui';

import type { ColumnConfigType } from '#/api';
import type {
  TemplateFile,
  TemplateFileQueryRequest,
  TemplateFileType,
  TemplateGroup,
} from '#/api/codegen/types';

import { computed, h, onMounted, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import { Icon, IconButton, Search, Table, useTable } from '@udp/component-ui';
import { useUserStore } from '@udp/stores';

import { ElMessage, ElMessageBox } from 'element-plus';

import { getTableColumns, saveTableColumns } from '#/api';
import { templateFileApi } from '#/api/codegen/template-file';
import { templateGroupApi } from '#/api/codegen/template-group';
import { StatusTag } from '#/components/custom-tags';
import { MainContainer } from '#/components/main-container';

import TemplateFileModal from '../components/TemplateFileModal.vue';
import TemplateFileEditorModal from '../components/TemplateFileEditorModal.vue';

interface Props {
  groupId?: number;
}

interface Emits {
  (e: 'handle-back-info'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();
const route = useRoute();
const userStore = useUserStore();

// 当前分组信息
const currentGroup = ref<TemplateGroup>();
const currentFile = ref<TemplateFile>();
const fileModalVisible = ref(false);
const fileEditorVisible = ref(false);

// 从 props 或路由获取分组ID
const groupId = computed(() => props.groupId || Number(route.params.groupId));

// 搜索参数
const fileSearchParams = ref<TemplateFileQueryRequest>({
  groupId: props.groupId || Number(route.params.groupId),
});

// 监听 groupId 变化，更新搜索参数
watch(
  groupId,
  (newGroupId) => {
    fileSearchParams.value.groupId = newGroupId;
  },
  { immediate: true },
);

const fileSearchItems: SearchItemConfig[] = [
  {
    prop: 'fileName',
    label: '文件名',
    type: 'input',
    placeholder: '请输入文件名',
  },
  {
    prop: 'fileType',
    label: '文件类型',
    type: 'select',
    placeholder: '请选择文件类型',
    options: [
      { label: 'JAVA', value: 'JAVA' },
      { label: 'VUE', value: 'VUE' },
      { label: 'XML', value: 'XML' },
      { label: 'TS', value: 'TS' },
      { label: 'SQL', value: 'SQL' },
    ],
  },
];
const fileColumns = reactive<TableColumn[]>([
  { prop: 'fileName', label: '文件名', minWidth: 180 },
  { prop: 'description', label: '描述', minWidth: 300 },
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
    prop: 'fileType',
    label: '文件类型',
    minWidth: 120,
    render: ({ row }: { row: TemplateFile }) => {
      // 获取文件图标的函数
      const getFileIcon = () => {
        const extension = row?.fileType?.toLowerCase();
        switch (extension) {
          case 'java': {
            return 'vscode-icons:file-type-java';
          }
          case 'sql': {
            return 'vscode-icons:file-type-sql';
          }
          case 'ts': {
            return 'vscode-icons:file-type-typescript';
          }
          case 'vue': {
            return 'vscode-icons:file-type-vue';
          }
          case 'xml': {
            return 'vscode-icons:file-type-xml';
          }
          default: {
            return 'ant-design:file-text-outlined';
          }
        }
      };
      return h('div', { class: 'flex items-center space-x-1' }, [
        h(
          'span',
          {
            class:
              'inline-flex items-center px-2 py-1 text-xs bg-green-100 text-green-800 rounded-md font-medium',
          },
          [
            h(Icon, {
              name: getFileIcon(),
              class: 'w-3 h-3 mr-1',
            }),
            row.fileType,
          ],
        ),
      ]);
    },
  },
  { prop: 'createTime', label: '创建时间', width: 180 },
]);

const fileActionBtns = [
  {
    text: '编辑',
    type: 'primary',
    link: true,
    onClick: (row: TemplateFile) => handleEditFile(row),
  },
  {
    text: '复制',
    type: 'success',
    link: true,
    onClick: (row: TemplateFile) => handleCopyFile(row),
  },
  {
    text: '删除',
    type: 'danger',
    link: true,
    onClick: (row: TemplateFile) => handleDeleteFile(row),
  },
];

// 文件卡片配置
const fileCardOptions = ref({
  title: 'fileName',
  subtitle: (row: TemplateFile) => {
    const path = row.filePath || '';
    const pathParts = path.split('/').filter((part) => part.length > 0);
    if (pathParts.length <= 1) return path;

    const directories = pathParts.slice(0, -1);
    return `${directories.join(' / ')} / ${pathParts[pathParts.length - 1]}`;
  },
  columns: [
    { prop: 'fileName', label: '文件名', maxLength: 25 },
    {
      prop: 'filePath',
      label: '文件路径',
      maxLength: 40,
      showTooltip: true,
      render: (row: TemplateFile) => {
        const path = row.filePath || '';
        const pathParts = path.split('/').filter((part) => part.length > 0);
        if (pathParts.length <= 1) return path;

        return pathParts
          .map((part, index) => {
            const isLast = index === pathParts.length - 1;
            const icon = isLast ? '📄' : '📁';
            return `${icon} ${part}`;
          })
          .join(' / ');
      },
    },
    { prop: 'description', label: '描述', maxLength: 35, showTooltip: true },
    { prop: 'createTime', label: '创建时间' },
  ],
  showActions: true,
  actions: fileActionBtns,
  extra: (row: TemplateFile) => {
    const typeMap: Record<TemplateFileType, { color: string; label: string }> =
      {
        java: { color: 'primary', label: 'Java' },
        vue: { color: 'success', label: 'Vue' },
        xml: { color: 'warning', label: 'XML' },
        sql: { color: 'info', label: 'SQL' },
        other: { color: 'default', label: '其他' },
      };
    const config = typeMap[row.fileType] || typeMap.other;
    return {
      type: config.color,
      text: config.label,
    };
  },
  onItemClick: (row: TemplateFile) => handleEditFile(row),
});

// 文件表格
const {
  loading: fileLoading,
  data: fileData,
  pagination: filePagination,
  refresh: refreshFiles,
  reset: resetFiles,
  search: searchFiles,
  batchDelete: batchDeleteFiles,
  handleSizeChange: handleFileSizeChange,
  handleCurrentPageChange: handleFileCurrentPageChange,
  handleSelectionChange: handleFileSelectionChange,
} = useTable({
  api: {
    list: (params: any) => templateFileApi.getPage(params),
    delete: (id: number) => templateFileApi.delete(id),
  },
  params: fileSearchParams,
  beforeRequest: (params: any) => {
    params.model.groupId = groupId.value;
    return params;
  },
});

// 文件操作
const handleAddFile = () => {
  currentFile.value = undefined;
  fileEditorVisible.value = true;
};

const handleEditFile = (row: TemplateFile) => {
  currentFile.value = row;
  fileEditorVisible.value = true;
};

const handleCopyFile = (row: TemplateFile) => {
  currentFile.value = {
    ...row,
    id: undefined,
    fileName: `${row.fileName}_copy`,
    filePath: row.filePath?.replace(/(\.[^.]+)$/, '_copy$1'),
  };
  fileEditorVisible.value = true;
};

const handleDeleteFile = async (row: TemplateFile) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除文件 "${row.fileName}" 吗？`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      },
    );

    await templateFileApi.delete(row.id!);
    ElMessage.success('删除成功');
    refreshFiles();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败');
    }
  }
};

// 返回分组列表
const handleBackToGroups = () => {
  emit('handle-back-info');
};

// 弹窗处理
const handleFileSave = () => {
  fileModalVisible.value = false;
  refreshFiles();
};

// 编辑器保存处理
const handleEditorSave = () => {
  fileEditorVisible.value = false;
  refreshFiles();
};

// 获取分组信息
const fetchGroupInfo = async () => {
  try {
    if (groupId.value) {
      currentGroup.value = await templateGroupApi.getById(groupId.value);
    }
  } catch (error) {
    console.error('获取分组信息失败:', error);
    ElMessage.error('获取分组信息失败');
  }
};

// 列设置
const columnConfig = ref<ColumnConfigType>();
const getColumnConfig = () => {
  getTableColumns('template-file').then((res) => {
    columnConfig.value = res;
  });
};

const saveColumnConfig = async (newColumns: any[]) => {
  try {
    const res = await saveTableColumns({
      id: columnConfig.value?.id,
      accountId: userStore.accountInfo!.id,
      type: 'template-file',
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
  fetchGroupInfo();
  getColumnConfig();
});
</script>

<template>
  <MainContainer>

    <template #search>
      <Search
        v-model="fileSearchParams"
        :items="fileSearchItems"
        @search="searchFiles"
        @reset="resetFiles"
      />
    </template>

    <Table
      :data="fileData"
      :columns="fileColumns"
      :card-options="fileCardOptions"
      :loading="fileLoading"
      :pagination="filePagination"
      show-toolbar
      show-pagination
      :show-action="true"
      :show-layout="false"
      layout-type="table"
      action-width="160px"
      @refresh="refreshFiles"
      @selection-change="handleFileSelectionChange"
      @size-change="handleFileSizeChange"
      @current-page-change="handleFileCurrentPageChange"
      :on-batch-delete="batchDeleteFiles"
      :save-column-config="saveColumnConfig"
    >
      <template #top-actions>
        <IconButton icon-type="back" @click="handleBackToGroups" class="mr-2">
          返回分组
        </IconButton>
        <IconButton type="primary" icon-type="add" @click="handleAddFile">
          新增文件
        </IconButton>
      </template>
      <template #action="{ row }">
        <el-button type="primary" link @click="handleEditFile(row)">
          编辑
        </el-button>
        <el-button type="primary" link @click="handleCopyFile(row)">
          复制
        </el-button>
        <el-button type="danger" link @click="handleDeleteFile(row)">
          删除
        </el-button>
      </template>
    </Table>

    <!-- 文件编辑弹窗 -->
    <TemplateFileModal
      v-model="fileModalVisible"
      :file="currentFile"
      :group-id="groupId"
      @save="handleFileSave"
    />

    <!-- 全屏文件编辑器 -->
    <TemplateFileEditorModal
      v-model="fileEditorVisible"
      :file="currentFile"
      :group-id="groupId"
      @save="handleEditorSave"
    />
  </MainContainer>
</template>
