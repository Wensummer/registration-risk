<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { Table, useTable, CodeEditor } from '@udp/component-ui';
import type { CardOptions, TablePagination } from '@udp/component-ui';
import { QuestionFilled, Edit, Delete } from '@element-plus/icons-vue';
import { ElTooltip, ElButton, ElMessage, ElMessageBox } from 'element-plus';
import ParamEditDialog from './param-edit-dialog.vue';
import FieldEditDialog from './field-edit-dialog.vue';
import type { TableData } from '#/api/data-interface/types';

// 参数接口
interface Parameter extends TableData {
  id: string;
  field: string;
  dataType: string;
  defaultValue?: string;
  required?: boolean;
  description?: string;
}

// 字段接口
interface Field extends TableData {
  id: string;
  field: string;
  defaultValue: string;
}

// 参数表单项配置
const paramFormItems = [
  {
    prop: 'field',
    label: '参数名称',
    required: true,
    placeholder: '请输入参数名称',
  },
  {
    prop: 'dataType',
    label: '参数类型',
    required: true,
    type: 'select',
    options: [
      { label: '字符串', value: 'varchar' },
      { label: '整型', value: 'int' },
      { label: '日期时间', value: 'datetime' },
      { label: '浮点型', value: 'decimal' },
    ],
  },
  { prop: 'defaultValue', label: '默认值', placeholder: '请输入默认值' },
  { prop: 'required', label: '必填', type: 'switch' },
  {
    prop: 'description',
    label: '参数说明',
    placeholder: '请输入参数说明',
    type: 'textarea',
  },
];

// 字段表单项配置
const fieldFormItems = [
  {
    prop: 'field',
    label: '字段名称',
    required: true,
    placeholder: '请输入字段名称',
  },
  {
    prop: 'defaultValue',
    label: '映射字段',
    required: true,
    placeholder: '请输入映射字段',
  },
];

// 定义属性
const props = defineProps({
  modelValue: { type: String, default: '' },
  parameterJson: { type: Array, default: () => [] },
  fieldJson: { type: Array, default: () => [] },
});

const emit = defineEmits([
  'update:modelValue',
  'change',
  'parameter-change',
  'field-change',
]);

// SQL内容
const sqlContent = ref(props.modelValue);

// 参数列表数据
const parameterData = ref<Parameter[]>([]);

// 字段列表数据
const fieldData = ref<Field[]>([]);

// 监听props中的modelValue变化
watch(
  () => props.modelValue,
  (val) => {
    if (val !== sqlContent.value) {
      sqlContent.value = val;
    }
  },
  { immediate: true },
);

// SQL内容变化处理
const handleSqlChange = (val: string) => {
  sqlContent.value = val;
  emit('update:modelValue', val);
  emit('change', val);
};

// 监听参数数据变化
watch(
  () => props.parameterJson,
  (newParams) => {
    if (Array.isArray(newParams)) {
      parameterData.value = [...newParams] as Parameter[];
      refreshParams();
    }
  },
  { deep: true },
);

// 监听字段数据变化
watch(
  () => props.fieldJson,
  (newFields) => {
    if (Array.isArray(newFields)) {
      fieldData.value = [...newFields] as Field[];
      refreshFields();
    }
  },
  { deep: true },
);


// 参数列表
const paramColumns = [
  { prop: 'field', label: '参数名称', minWidth: '100px' },
  { prop: 'dataType', label: '参数类型', minWidth: '90px' },
];

// 字段列表
const fieldColumns = [
  { prop: 'field', label: '字段名称', minWidth: '100px' },
  { prop: 'defaultValue', label: '映射字段', minWidth: '100px' },
];

// 弹窗控制
const paramDialogVisible = ref(false);
const fieldDialogVisible = ref(false);
const dialogTitle = ref('');
const currentParam = ref<Parameter>({
  id: '',
  field: '',
  dataType: 'varchar',
  defaultValue: '',
  required: false,
  description: '',
});
const currentField = ref<Field>({
  id: '',
  field: '',
  defaultValue: '',
});

// 参数表格配置
const paramCardOptions = ref<CardOptions>({
  title: '参数列表',
  columns: paramColumns,
  showActions: true,
  isEdit: true,
  isDelete: true,
  onEdit: (row: any) => handleEditParam(row as Parameter),
  onDelete: (row: any, showConfirm: boolean) =>
    handleDeleteParam(row as Parameter, showConfirm),
});

// 字段表格配置
const fieldCardOptions = ref<CardOptions>({
  title: '字段列表',
  columns: fieldColumns,
  showActions: true,
  isEdit: true,
  isDelete: true,
  onEdit: (row: any) => handleEditField(row as Field),
  onDelete: (row: any, showConfirm: boolean) =>
    handleDeleteField(row as Field, showConfirm),
});

// 参数表格API模拟
const paramApi = {
  list: () =>
    Promise.resolve({
      data: parameterData.value,
      total: parameterData.value.length,
    }),
  delete: (id: string) => {
    const index = parameterData.value.findIndex((item) => item.id === id);
    if (index !== -1) parameterData.value.splice(index, 1);
    return Promise.resolve({ success: true });
  },
};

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
  loading: paramLoading,
  data: paramTableData,
  refresh: refreshParams,
  deleteRow: deleteParamRow,
} = useTable({
  api: paramApi,
  pagination: {} as Partial<TablePagination>,
});

const {
  loading: fieldLoading,
  data: fieldTableData,
  refresh: refreshFields,
  deleteRow: deleteFieldRow,
} = useTable({
  api: fieldApi,
  pagination: {} as Partial<TablePagination>,
});

// 在组件挂载后初始化数据
onMounted(() => {
  // 初始化参数数据
  if (Array.isArray(props.parameterJson)) {
    parameterData.value = [...props.parameterJson] as Parameter[];
    refreshParams();
  }

  // 初始化字段数据
  if (Array.isArray(props.fieldJson)) {
    fieldData.value = [...props.fieldJson] as Field[];
    refreshFields();
  }
});

function handleParamClick(row: any) {
  if (row.field) {
    // 实际实现中需要集成Monaco编辑器
    console.log('插入参数:', '{' + row.field + '}');
    sqlContent.value = (sqlContent.value || '') + '{' + row.field + '}';
    emit('update:modelValue', sqlContent.value);
    emit('change', sqlContent.value);
  }
}

// 添加参数
function handleAddParam() {
  dialogTitle.value = '新建';
  currentParam.value = {
    id: '',
    field: '',
    dataType: 'varchar',
    defaultValue: '',
    required: false,
    description: '',
  };
  paramDialogVisible.value = true;
}

// 编辑参数
function handleEditParam(row: any) {
  dialogTitle.value = '编辑';
  currentParam.value = { ...(row as Parameter) };
  paramDialogVisible.value = true;
}

// 保存参数
function handleSaveParam(param: Parameter) {
  if (param.id) {
    // 编辑现有参数
    const index = parameterData.value.findIndex((item) => item.id === param.id);
    if (index !== -1) {
      parameterData.value[index] = { ...param };
    }
  } else {
    // 添加新参数
    param.id = Date.now().toString();
    parameterData.value.push({ ...param });
  }
  refreshParams();
  // 发送参数变更事件
  emit('parameter-change', parameterData.value);
  ElMessage.success('保存成功');
}

// 删除参数
function handleDeleteParam(row: any, showConfirm: boolean) {
  if (showConfirm) {
    return ElMessageBox.confirm('确定要删除这条数据吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
      .then(() => {
        // 直接从本地数组中删除，不使用 deleteParamRow
        const index = parameterData.value.findIndex(
          (item) => item.id === row.id,
        );
        if (index !== -1) {
          parameterData.value.splice(index, 1);
          refreshParams(); // 刷新表格数据
          // 发送参数变更事件
          emit('parameter-change', parameterData.value);
          ElMessage.success('删除成功');
        }
        return true;
      })
      .catch(() => {
        return false;
      });
  }
  return Promise.resolve(true);
}

// 添加字段
function handleAddField() {
  dialogTitle.value = '新建';
  currentField.value = {
    id: '',
    field: '',
    defaultValue: '',
  };
  fieldDialogVisible.value = true;
}

// 编辑字段
function handleEditField(row: any) {
  dialogTitle.value = '编辑';
  currentField.value = { ...(row as Field) };
  fieldDialogVisible.value = true;
}

// 保存字段
function handleSaveField(field: Field) {
  if (field.id) {
    // 编辑现有字段
    const index = fieldData.value.findIndex((item) => item.id === field.id);
    if (index !== -1) {
      fieldData.value[index] = { ...field };
    }
  } else {
    // 添加新字段
    field.id = Date.now().toString();
    fieldData.value.push({ ...field });
  }
  refreshFields();
  // 发送字段变更事件
  emit('field-change', fieldData.value);
  ElMessage.success('保存成功');
}

// 删除字段
function handleDeleteField(row: any, showConfirm: boolean) {
  if (showConfirm) {
    return ElMessageBox.confirm('确定要删除这条数据吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
      .then(() => {
        // 直接从本地数组中删除，不使用 deleteFieldRow
        const index = fieldData.value.findIndex((item) => item.id === row.id);
        if (index !== -1) {
          fieldData.value.splice(index, 1);
          refreshFields(); // 刷新表格数据
          // 发送字段变更事件
          emit('field-change', fieldData.value);
          ElMessage.success('删除成功');
        }
        return true;
      })
      .catch(() => {
        return false;
      });
  }
  return Promise.resolve(true);
}

// 取消弹窗
function handleCancel() {
  // 仅用于取消事件，实际操作在弹窗组件内部处理
  console.log('取消操作');
}
</script>

<template>
  <div class="flex h-full w-full gap-4">
    <!-- 中间面板 - SQL编辑器 -->
    <div
      class="flex flex-1 flex-col overflow-hidden rounded-md border border-gray-200 dark:border-gray-700"
    >
      <div
        class="flex h-10 items-center justify-between border-b border-gray-200 bg-gray-50 px-4 dark:border-gray-700 dark:bg-gray-800"
      >
        <div class="flex min-w-[200px] items-center">
          <span
            class="mr-3 whitespace-nowrap text-sm font-medium text-gray-700 dark:text-gray-300"
            >数据回显SQL</span
          >
          <ElTooltip content="支持SQL语句&存储过程语句" placement="top">
            <div class="flex h-4 w-4 items-center justify-center">
              <QuestionFilled
                class="cursor-help text-xs text-gray-500 dark:text-gray-400"
              />
            </div>
          </ElTooltip>
        </div>
      </div>

      <!-- 使用CodeEditor组件替换编辑器占位符 -->
      <div class="flex flex-1">
        <CodeEditor
          v-model="sqlContent"
          language="sql"
          height="100%"
          @change="handleSqlChange"
        />
      </div>
    </div>

    <!-- 右侧面板 - 参数和字段表 -->
    <div class="flex w-[350px] flex-col gap-4 overflow-hidden">
      <!-- 参数表格 -->
      <div
        class="flex h-1/2 flex-col overflow-hidden rounded-md border border-gray-200 dark:border-gray-700"
      >
        <div
          class="flex h-10 items-center justify-between border-b border-gray-200 bg-gray-50 px-4 dark:border-gray-700 dark:bg-gray-800"
        >
          <div class="flex min-w-[200px] items-center">
            <span
              class="mr-3 whitespace-nowrap text-sm font-medium text-gray-700 dark:text-gray-300"
              >接口参数</span
            >
            <ElTooltip content="接收方式:Body/json" placement="top">
              <div class="flex h-4 w-4 items-center justify-center">
                <QuestionFilled
                  class="cursor-help text-xs text-gray-500 dark:text-gray-400"
                />
              </div>
            </ElTooltip>
          </div>
        </div>

        <Table
          :data="paramTableData"
          :columns="paramColumns"
          :card-options="paramCardOptions"
          :loading="paramLoading"
          show-action
          action-width="100px"
          @refresh="refreshParams"
          :on-edit="handleEditParam"
          :on-delete="handleDeleteParam"
          class="param-table p-2 flex-1"
        >
          <template #top-actions>
            <ElButton type="primary" @click="handleAddParam"
              >新增参数</ElButton
            >
          </template>
          <template #field="{ row }">
            <div @click="handleParamClick(row)" class="cursor-pointer">
              <span class="text-red-500">{{ row.required ? '*' : '' }}</span>
              {{ row.field }}
            </div>
          </template>
          <template #action="{ row }">
            <div class="flex items-center justify-center">
              <ElButton
                type="primary"
                link
                @click="handleEditParam(row)"
              >
                编辑
              </ElButton>
              <ElButton
                type="danger"
                link
                @click="handleDeleteParam(row, true)"
              >
                删除
              </ElButton>
            </div>
          </template>
        </Table>
      </div>

      <!-- 字段表格 -->
      <div
        class="flex h-1/2 flex-col overflow-hidden rounded-md border border-gray-200 dark:border-gray-700"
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
          :on-edit="handleEditField"
          :on-delete="handleDeleteField"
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
                @click="handleEditField(row)"
              >
                编辑
              </ElButton>
              <ElButton
                type="danger"
                link
                @click="handleDeleteField(row, true)"
              >
                删除
              </ElButton>
            </div>
          </template>
        </Table>
      </div>
    </div>

    <!-- 参数编辑弹窗 -->
    <ParamEditDialog
      v-model:visible="paramDialogVisible"
      :title="dialogTitle"
      :parameter="currentParam"
      :form-items="paramFormItems"
      @save="handleSaveParam"
      @cancel="handleCancel"
    />

    <!-- 字段编辑弹窗 -->
    <FieldEditDialog
      v-model:visible="fieldDialogVisible"
      :title="dialogTitle"
      :field="currentField"
      :form-items="fieldFormItems"
      @save="handleSaveField"
      @cancel="handleCancel"
    />
  </div>
</template>

<style scoped>
.param-table :deep(.left-tools .el-button),
.field-table :deep(.left-tools .el-button) {
  width: 100%;
}
</style>
