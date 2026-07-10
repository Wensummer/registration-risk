<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import type { DatabaseColumn, TableMetadata } from './types';

import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Dialog, Form, Table } from '@udp/component-ui';

import { ArrowLeft, Download, Refresh, Setting } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';

import {
  // getTableInfo,
  syncTableSchema,
  updateTableConfig,
} from '#/api/codegen';
import { MainContainer } from '#/components/main-container';

// 路由
const route = useRoute();
const router = useRouter();

// 响应式数据
const loading = ref(false);
const saving = ref(false);
const tableInfo = ref<TableMetadata>();
const editingColumn = ref<DatabaseColumn | null>(null);
const showColumnDialog = ref(false);

// 获取表名
const tableName = computed(() => route.params.tableName as string);

// 字段配置表格列
const columnConfigs = [
  { prop: 'columnName', label: '字段名', width: 150 },
  { prop: 'columnComment', label: '字段描述', minWidth: 150 },
  { prop: 'dataType', label: '物理类型', width: 100 },
  { prop: 'javaType', label: 'Java类型', width: 100 },
  { prop: 'propertyName', label: '属性名', width: 120 },
  {
    prop: 'isPrimaryKey',
    label: '主键',
    width: 60,
    render: ({ row }: { row: DatabaseColumn }) =>
      h('span', row.isPrimaryKey ? '是' : '否'),
  },
  {
    prop: 'isRequired',
    label: '必填',
    width: 60,
    render: ({ row }: { row: DatabaseColumn }) =>
      h('span', row.isRequired ? '是' : '否'),
  },
  {
    prop: 'isQuery',
    label: '查询',
    width: 60,
    render: ({ row }: { row: DatabaseColumn }) =>
      h('el-switch', {
        modelValue: row.isQuery,
        onChange: (value: boolean) =>
          handleColumnConfigChange(row, 'isQuery', value),
      }),
  },
  {
    prop: 'isList',
    label: '列表',
    width: 60,
    render: ({ row }: { row: DatabaseColumn }) =>
      h('el-switch', {
        modelValue: row.isList,
        onChange: (value: boolean) =>
          handleColumnConfigChange(row, 'isList', value),
      }),
  },
  {
    prop: 'isForm',
    label: '表单',
    width: 60,
    render: ({ row }: { row: DatabaseColumn }) =>
      h('el-switch', {
        modelValue: row.isForm,
        onChange: (value: boolean) =>
          handleColumnConfigChange(row, 'isForm', value),
      }),
  },
  { prop: 'queryType', label: '查询方式', width: 100 },
  { prop: 'formType', label: '表单类型', width: 100 },
  {
    label: '操作',
    width: 80,
    fixed: 'right' as const,
    render: ({ row }: { row: DatabaseColumn }) =>
      h(
        'el-button',
        {
          size: 'small',
          type: 'primary',
          text: true,
          onClick: () => handleEditColumn(row),
        },
        '编辑',
      ),
  },
];

// 字段编辑表单配置
const columnFormItems: FormItemConfig[] = [
  {
    prop: 'columnComment',
    label: '字段描述',
    type: 'input',
    placeholder: '请输入字段描述',
    rules: [{ required: true, message: '请输入字段描述' }],
  },
  {
    prop: 'isQuery',
    label: '是否查询',
    type: 'switch',
  },
  {
    prop: 'queryType',
    label: '查询方式',
    type: 'select',
    options: [
      { label: '等于 (=)', value: 'EQ' },
      { label: '不等于 (!=)', value: 'NE' },
      { label: '大于 (>)', value: 'GT' },
      { label: '大于等于 (>=)', value: 'GE' },
      { label: '小于 (<)', value: 'LT' },
      { label: '小于等于 (<=)', value: 'LE' },
      { label: '模糊查询 (LIKE)', value: 'LIKE' },
      { label: '不模糊查询 (NOT_LIKE)', value: 'NOT_LIKE' },
      { label: '包含 (IN)', value: 'IN' },
      { label: '不包含 (NOT_IN)', value: 'NOT_IN' },
    ],
  },
  {
    prop: 'isList',
    label: '列表显示',
    type: 'switch',
  },
  {
    prop: 'isForm',
    label: '表单显示',
    type: 'switch',
  },
  {
    prop: 'formType',
    label: '表单类型',
    type: 'select',
    options: [
      { label: '文本框', value: 'input' },
      { label: '文本域', value: 'textarea' },
      { label: '下拉框', value: 'select' },
      { label: '单选框', value: 'radio' },
      { label: '复选框', value: 'checkbox' },
      { label: '日期时间', value: 'datetime' },
      { label: '日期', value: 'date' },
      { label: '文件上传', value: 'upload' },
    ],
  },
  {
    prop: 'dictType',
    label: '字典类型',
    type: 'input',
    placeholder: '请输入字典类型',
  },
  {
    prop: 'sort',
    label: '排序',
    type: 'number',
    placeholder: '请输入排序值',
  },
];

// 字段配置变更
const handleColumnConfigChange = (
  column: DatabaseColumn,
  prop: keyof DatabaseColumn,
  value: any,
) => {
  if (tableInfo.value) {
    const index = tableInfo.value.columns.findIndex(
      (c) => c.columnName === column.columnName,
    );
    if (index !== -1) {
      (tableInfo.value.columns[index] as any)[prop] = value;
    }
  }
};

// 编辑字段
const handleEditColumn = (column: DatabaseColumn) => {
  editingColumn.value = { ...column };
  showColumnDialog.value = true;
};

// 保存字段配置
const handleSaveColumn = async (formData: DatabaseColumn) => {
  if (tableInfo.value && editingColumn.value) {
    const index = tableInfo.value.columns.findIndex(
      (c) => c.columnName === editingColumn.value!.columnName,
    );
    if (index !== -1) {
      tableInfo.value.columns[index] = { ...formData };
    }
    showColumnDialog.value = false;
    editingColumn.value = null;
  }
};

// 保存配置
const handleSaveConfig = async () => {
  if (!tableInfo.value) return;

  try {
    saving.value = true;
    await updateTableConfig(tableName.value, tableInfo.value.columns);
    ElMessage.success('保存成功');
  } catch (error: any) {
    ElMessage.error(error.message || '保存失败');
  } finally {
    saving.value = false;
  }
};

// 生成代码
const handleGenerateCode = () => {
  router.push({
    name: 'CodeGenGenerate',
    params: { tableName: tableName.value },
  });
};

// 返回
const handleBack = () => {
  router.push({ name: 'CodeGenIndex' });
};

onMounted(() => {
});
</script>

<template>
  <MainContainer>
    <!-- 头部操作栏 -->
    <div class="mb-4 flex items-center justify-between">
      <div class="flex items-center gap-2">
        <el-button :icon="ArrowLeft" @click="handleBack"> 返回 </el-button>
        <h2 class="text-lg font-medium">表结构信息 - {{ tableName }}</h2>
      </div>

      <div class="flex items-center gap-2">
        <el-button
          type="primary"
          :icon="Setting"
          :loading="saving"
          @click="handleSaveConfig"
        >
          保存配置
        </el-button>
        <el-button type="success" :icon="Download" @click="handleGenerateCode">
          生成代码
        </el-button>
      </div>
    </div>

    <!-- 表基本信息 -->
    <div v-if="tableInfo" class="mb-6">
      <el-card header="表基本信息">
        <div class="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div>
            <label class="text-sm text-gray-600">表名：</label>
            <span class="font-medium">{{ tableInfo.tableName }}</span>
          </div>
          <div>
            <label class="text-sm text-gray-600">表注释：</label>
            <span class="font-medium">{{ tableInfo.tableComment }}</span>
          </div>
          <div>
            <label class="text-sm text-gray-600">业务名称：</label>
            <span class="font-medium">{{ tableInfo.businessName }}</span>
          </div>
          <div>
            <label class="text-sm text-gray-600">类名前缀：</label>
            <span class="font-medium">{{ tableInfo.classPrefix }}</span>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 字段配置表格 -->
    <el-card header="字段配置">
      <Table
        :columns="columnConfigs"
        :data-source="tableInfo?.columns || []"
        :loading="loading"
        :pagination="false"
        row-key="columnName"
      />
    </el-card>

    <!-- 字段编辑对话框 -->
    <Dialog
      v-model:visible="showColumnDialog"
      title="编辑字段配置"
      width="600px"
      @confirm="handleSaveColumn"
    >
      <Form
        v-if="editingColumn"
        v-model="editingColumn"
        :items="columnFormItems"
        label-width="100px"
      />
    </Dialog>
  </MainContainer>
</template>

<style scoped>
.grid {
  display: grid;
}

.grid-cols-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.grid-cols-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.gap-4 {
  gap: 1rem;
}

@media (min-width: 768px) {
  .md\:grid-cols-4 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
