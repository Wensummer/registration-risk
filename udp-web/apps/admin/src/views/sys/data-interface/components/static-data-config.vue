<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { Table, useTable, CodeEditor } from '@udp/component-ui';
import type { CardOptions, TablePagination } from '@udp/component-ui';
import { QuestionFilled, Edit, Delete } from '@element-plus/icons-vue';
import { ElTooltip, ElButton, ElMessage } from 'element-plus';
import FieldEditDialog from './field-edit-dialog.vue';
import type { Field } from '#/api/data-interface/types';

// 定义属性
const props = defineProps({
  value: { type: String, default: '[]' },
  fieldJson: { type: Array, default: () => [] },
});

const emit = defineEmits(['update:value', 'change', 'field-change']);

// JSON内容
const jsonContent = ref(props.value);

// 字段列表
const fieldColumns = [
  { prop: 'field', label: '字段名称', minWidth: '100px' },
  { prop: 'fieldName', label: '映射字段', minWidth: '100px' },
];

// 字段列表数据
const fieldData = ref<Field[]>([]);

// 初始化字段数据
onMounted(() => {
  // 将props.fieldJson转换为Field[]类型
  if (Array.isArray(props.fieldJson)) {
    fieldData.value = props.fieldJson.map((item: any) => ({
      id: item.id || Date.now().toString(),
      field: item.field || '',
      defaultValue: item.defaultValue || '',
      fieldName: item.fieldName || '',
      dataType: item.dataType,
      required: item.required,
    }));
  }
});

// 当前编辑字段
const currentField = ref<Field>({
  id: '',
  field: '',
  defaultValue: '',
  fieldName: '',
});

// 弹窗控制
const fieldDialogVisible = ref(false);
const dialogTitle = ref('');

// 字段表格配置
const fieldCardOptions = ref<CardOptions>({
  title: '字段列表',
  columns: fieldColumns,
  showActions: true,
  isEdit: true,
  isDelete: true,
  onEdit: (row: any) => handleEditField(row as Field),
  onDelete: (row: any) => handleDeleteField(row),
});

// 字段表单项配置
const fieldFormItems = [
  {
    prop: 'field',
    label: '字段名称',
    required: true,
    placeholder: '请输入字段名称',
  },
  {
    prop: 'fieldName',
    label: '映射字段',
    required: true,
    placeholder: '请输入映射字段',
  },
];

// 字段表格API模拟
const fieldApi = {
  list: () =>
    Promise.resolve({ data: fieldData.value, total: fieldData.value.length }),
  delete: (id: string) => {
    const index = fieldData.value.findIndex((item) => item.id === id);
    if (index !== -1) fieldData.value.splice(index, 1);
    return Promise.resolve({ success: true });
  },
};

// 使用表格Hook
const {
  loading: fieldLoading,
  data: fieldTableData,
  refresh: refreshFields,
  deleteRow: deleteFieldRow,
} = useTable({
  api: fieldApi,
  pagination: {} as Partial<TablePagination>,
});

// 处理方法
function handleAddField() {
  dialogTitle.value = '新增字段';
  currentField.value = {
    id: Date.now().toString(),
    field: '',
    defaultValue: '',
    fieldName: '',
  };
  fieldDialogVisible.value = true;
}

// 编辑字段
function handleEditField(row: Field) {
  dialogTitle.value = '编辑字段';
  currentField.value = { ...row };
  fieldDialogVisible.value = true;
}

// 提交字段
function handleSubmitField(data: Field) {
  if (dialogTitle.value === '新增字段') {
    fieldData.value.push(data);
  } else {
    const index = fieldData.value.findIndex((item) => item.id === data.id);
    if (index !== -1) {
      fieldData.value[index] = data;
    }
  }
  fieldDialogVisible.value = false;
  refreshFields();

  // 触发字段列表变更事件
  emit('field-change', fieldData.value);
}

// 删除字段
function handleDeleteField(row: any) {
  // 直接从本地数组中删除，不使用 deleteFieldRow
  const index = fieldData.value.findIndex((item) => item.id === row.id);
  if (index !== -1) {
    fieldData.value.splice(index, 1);
    refreshFields(); // 刷新表格数据
    ElMessage.success('删除成功');

    // 触发字段列表变更事件
    emit('field-change', fieldData.value);
  }
  return true;
}

// 取消弹窗
function handleCancel() {
  // 仅用于取消事件，实际操作在弹窗组件内部处理
  console.log('取消操作');
}

// 监听props中的value变化
watch(
  () => props.value,
  (newValue) => {
    if (newValue !== jsonContent.value) {
      jsonContent.value = newValue;
    }
  },
);

// 监听props中的fieldJson变化
watch(
  () => props.fieldJson,
  (newValue) => {
    if (newValue && newValue.length > 0) {
      fieldData.value = [...newValue] as Field[];
      refreshFields();
    }
  },
  { deep: true },
);

// JSON内容变化处理
const handleJsonChange = (val: string) => {
  jsonContent.value = val;
  emit('update:value', jsonContent.value);
  emit('change', jsonContent.value);
};
</script>

<template>
  <div class="flex h-full w-full gap-4">
    <!-- 左侧面板 - JSON编辑器 -->
    <div
      class="flex flex-1 flex-col overflow-hidden rounded-md border border-gray-200 dark:border-gray-700"
    >
      <div
        class="flex h-10 items-center justify-between border-b border-gray-200 bg-gray-50 px-4 dark:border-gray-700 dark:bg-gray-800"
      >
        <div class="flex min-w-[200px] items-center">
          <span
            class="mr-3 whitespace-nowrap text-sm font-medium text-gray-700 dark:text-gray-300"
            >静态数据</span
          >
          <ElTooltip content="支持JSON格式的静态数据" placement="top">
            <div class="flex h-4 w-4 items-center justify-center">
              <QuestionFilled
                class="cursor-help text-xs text-gray-500 dark:text-gray-400"
              />
            </div>
          </ElTooltip>
        </div>
      </div>

      <!-- 编辑器 -->
      <div class="flex-1 p-2">
        <!-- 使用CodeEditor组件替换占位符 -->
        <CodeEditor
          v-model="jsonContent"
          language="json"
          height="100%"
          @change="handleJsonChange"
        />
      </div>
    </div>

    <!-- 右侧面板 - 字段表 -->
    <div class="flex w-[350px] flex-col overflow-hidden">
      <!-- 字段表格 -->
      <div
        class="flex h-full flex-col overflow-hidden rounded-md border border-gray-200 dark:border-gray-700"
      >
        <div
          class="flex h-10 items-center justify-between border-b border-gray-200 bg-gray-50 px-4 dark:border-gray-700 dark:bg-gray-800"
        >
          <div class="flex min-w-[200px] items-center">
            <span
              class="mr-3 whitespace-nowrap text-sm font-medium text-gray-700 dark:text-gray-300"
              >字段列表</span
            >
            <ElTooltip content="设置接口返回字段" placement="top">
              <div class="flex h-4 w-4 items-center justify-center">
                <QuestionFilled
                  class="cursor-help text-xs text-gray-500 dark:text-gray-400"
                />
              </div>
            </ElTooltip>
          </div>
        </div>

        <Table
          :data="fieldTableData"
          :columns="fieldColumns"
          :card-options="fieldCardOptions"
          :loading="fieldLoading"
          show-action
          action-width="100px"
          @refresh="refreshFields"
          class="field-table p-2 flex-1"
        >
          <template #top-actions>
            <ElButton type="primary" @click="handleAddField"
              >新增字段</ElButton
            >
          </template>
          <template #action="{ row }">
            <div class="flex items-center justify-center">
              <ElButton
                type="primary"
                link
                @click="handleEditField(row as Field)"
              >
                编辑
              </ElButton>
              <ElButton
                type="danger"
                link
                @click="handleDeleteField(row)"
              >
                删除
              </ElButton>
            </div>
          </template>
        </Table>
      </div>
    </div>

    <!-- 字段编辑弹窗 -->
    <FieldEditDialog
      v-model:visible="fieldDialogVisible"
      :title="dialogTitle"
      :field="currentField"
      :form-items="fieldFormItems"
      @save="handleSubmitField"
      @cancel="handleCancel"
    />
  </div>
</template>

<style scoped>
.font-mono {
  font-family: monospace;
}

.field-table :deep(.left-tools .el-button) {
  width: 100%;
}
</style>
