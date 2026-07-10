<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { GenerateConfig, TableListParams } from './types';

import type { ColumnConfigType } from '#/api';
import type { DataModeling } from '#/api/data-modeling/types';

import { computed, h, onMounted, reactive, ref } from 'vue';

import {
  BusinessFilterBar,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';
import { useUserStore } from '@udp/stores';
// 在文件顶部添加导入
import { downloadFileFromBlobPart } from '@udp/utils';

import { ElMessage } from 'element-plus';

import { getTableColumns, saveTableColumns } from '#/api';
import { deleteTableConfig, downloadCode, getAllTables } from '#/api/codegen';
import { getDataConnectPage } from '#/api/data-connect';
import { getDataModelingList } from '#/api/data-modeling';
import { MainContainer } from '#/components/main-container';

import CodePreviewModal from './components/CodePreviewModal.vue';
import GenerateConfigModal from './components/GenerateConfigModal.vue';
// 导入新组件
import TableInfoModal from './components/TableInfoModal.vue';

const userStore = useUserStore();

// 当前配置
const currentConfig = ref<GenerateConfig | undefined>(undefined);
// 弹窗状态
const previewVisible = ref(false);
const tableInfoVisible = ref(false);
const generateConfigVisible = ref(false);
const currentTableName = ref<string>('');
const availableTableNames = ref<string[]>([]);

const linkOptions = ref([]);

// 查询参数
const searchParams = ref<TableListParams>({});
const filterItems = computed<BusinessFilterItem[]>(() => [
  {
    prop: 'modelName',
    type: 'input',
    width: 240,
    placeholder: '请输入模型名/表名',
  },
  {
    prop: 'linkId',
    label: '数据连接',
    type: 'select',
    placeholder: '请选择数据连接',
    options: linkOptions.value as any,
  },
]);

// 列表信息
const columns = reactive<TableColumn[]>([
  {
    prop: 'tableName',
    label: '表名',
    minWidth: 120,
    render: ({ row }: { row: DataModeling }) =>
      h(
        'span',
        {
          class: 'text-primary cursor-pointer font-medium',
          onClick: () => handleView(row),
        },
        row.tableName,
      ),
  },
  { prop: 'modelName', label: '模型名', minWidth: 120 },
  { prop: 'linkName', label: '数据连接', minWidth: 120 },
  { prop: 'description', label: '说明', minWidth: 200 },
]);

// 卡片配置
const cardOptions = ref({
  title: 'tableName',
  icon: 'material-symbols:code',
  columns: [
    { prop: 'modelName', label: '模型名' },
    { prop: 'description', label: '表描述', className: 'w-full truncate' },
    { prop: 'linkName', label: '数据连接' },
  ],
  showActions: true,
  onItemClick: (row: any) => handleView(row as DataModeling),
});

const iconActionBtns: IconActionItem[] = [
  {
    key: 'view',
    label: '查看',
    icon: 'mynaui:eye-solid',
    onClick: (row: DataModeling) => handleView(row),
  },
  {
    key: 'generate',
    label: '生成',
    icon: 'mdi:download-outline',
    onClick: (row: DataModeling) => handleGenerateConfig(row),
  },
];

// 配置 API
const api = {
  // list: (params: any) => getTableList(params),
  list: (params: any) => getDataModelingList(params),
  delete: (tableName: string) => deleteTableConfig(tableName),
};

// 使用 Hook
const {
  loading,
  data,
  pagination,
  refresh,
  reset,
  search,
  handleSizeChange,
  handleCurrentPageChange,
  handleSelectionChange,
} = useTable({
  api,
});

// 列设置查询
const columnConfig = ref<ColumnConfigType>();
const getColumnConfig = () => {
  getTableColumns('codegen').then((res) => {
    columnConfig.value = res;
    if (res.accountGridArr && res.accountGridArr.length > 0) {
      columns.forEach((item, index) => {
        const column = res.accountGridArr?.find((c) => c.prop === item.prop);
        item.hidden = column?.hidden || false;
        item.sort = column?.sort || index + 1;
      });
      columns.sort((a, b) => (a.sort || 1) - (b.sort || 1));
    }
  });
};
const saveColumnConfig = async (
  newColumns: {
    hidden: boolean;
    prop: string;
    sort: number;
  }[],
) => {
  try {
    const res = await saveTableColumns({
      id: columnConfig.value?.id,
      accountId: userStore.accountInfo!.id,
      type: 'codegen',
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

function getDataLinkList() {
  getDataConnectPage({
    model: {},
    current: -1,
    size: 100,
  }).then((res) => {
    linkOptions.value =
      res.records?.map((item: any) => ({
        label: item.fullName,
        value: item.id,
      })) || [];
  });
}

// 查看表结构
const handleView = (row: DataModeling) => {
  currentTableName.value = row.id!;
  tableInfoVisible.value = true;
};

// 生成配置
const handleGenerateConfig = (row: DataModeling) => {
  currentTableName.value = row.id || '';
  generateConfigVisible.value = true;
};

// 从预览弹窗确认生成
const handlePreviewGenerate = async (config: GenerateConfig) => {
  await handleGenerate(config);
};

// 从配置弹窗预览代码
const handleConfigPreview = (config: GenerateConfig) => {
  // 关闭配置弹窗
  generateConfigVisible.value = false;
  // 保存配置并打开预览弹窗
  currentConfig.value = config;
  currentTableName.value = config.tableName;
  previewVisible.value = true;
};

// 执行代码生成和下载
const handleGenerate = async (config: GenerateConfig) => {
  try {
    const blob = await downloadCode(config);

    downloadFileFromBlobPart({
      fileName: `${config.tableName}_code.zip`,
      source: blob,
    });

    ElMessage.success('代码生成并下载成功');
  } catch (error: any) {
    console.error('代码生成失败:', error);
    ElMessage.error(error.message || '代码生成失败');
  }
};

// 加载可用表名列表
const loadAvailableTables = async () => {
  try {
    const tables = await getAllTables();
    availableTableNames.value = tables.map((table) => table.tableName);
  } catch (error) {
    console.error('加载表名列表失败:', error);
  }
};

onMounted(() => {
  // 组件挂载时加载数据
  loadAvailableTables();
  getColumnConfig();
  getDataLinkList();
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
        show-pagination
        :show-layout="true"
        layout-type="table"
        show-action
        action-width="90px"
        :save-column-config="saveColumnConfig"
        @refresh="refresh"
        @selection-change="handleSelectionChange"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
      >
        <template #card-actions="{ row, isHover }">
          <div class="flex w-full items-center justify-end">
            <IconButton
              :type="isHover ? 'primary' : 'default'"
              link
              icon-type="download"
              @click.stop="handleGenerateConfig(row as DataModeling)"
            >
              生成
            </IconButton>
          </div>
        </template>
        <template #action="{ row }">
          <IconActionGroup :actions="iconActionBtns" :row="row" />
        </template>
      </Table>
    </div>

    <!-- 表结构信息弹窗 -->
    <TableInfoModal v-model="tableInfoVisible" :model-id="currentTableName" />

    <!-- 代码预览弹窗 -->
    <CodePreviewModal
      v-model="previewVisible"
      :table-name="currentTableName"
      :config="currentConfig"
      @generate="handlePreviewGenerate"
    />

    <!-- 生成配置弹窗 -->
    <GenerateConfigModal
      v-model="generateConfigVisible"
      :model-id="currentTableName"
      :available-tables="availableTableNames"
      @preview="handleConfigPreview"
    />
  </MainContainer>
</template>

