<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import {
  ElMessage,
  ElRadio,
  ElRadioGroup,
  ElTooltip,
  ElButton,
  ElDropdown,
  ElDropdownMenu,
  ElDropdownItem,
  ElMessageBox,
} from 'element-plus';
import { Table, useTable, CodeEditor } from '@udp/component-ui';
import type {
  CardOptions,
  TablePagination,
  TableData,
} from '@udp/component-ui';
import InterfaceParameterTable from './interface-parameter-table.vue';
import { QuestionFilled, Edit, Delete } from '@element-plus/icons-vue';
import ParamEditDialog from './param-edit-dialog.vue';
import FieldEditDialog from './field-edit-dialog.vue';

// 导入类型
import type { Parameter, Field, ApiConfig } from '#/api/data-interface/types';
import { RequestMethod } from '#/api/data-interface/types';

// 定义属性
const props = defineProps({
  value: { type: Object, default: () => ({}) },
  pagination: { type: Boolean, default: false },
  parameterJson: { type: Array, default: () => [] },
  fieldJson: { type: Array, default: () => [] },
});

// 定义事件
const emit = defineEmits([
  'update:value',
  'change',
  'parameter-change',
  'field-change',
]);

// 组件状态
const activeTab = ref(0);
const apiConfig = ref<ApiConfig>({
  method: RequestMethod.GET,
  url: '',
  header: [],
  query: [],
  body: '',
  bodyType: 0,
});

// 请求方法选项
const methodOptions = [
  { label: 'GET', value: RequestMethod.GET },
  { label: 'POST', value: RequestMethod.POST },
];

// Body类型选项
const bodyTypeOptions = [
  { label: 'none', value: 0 },
  { label: 'form-data', value: 1 },
  { label: 'x-www-form-urlencoded', value: 2 },
  { label: 'json', value: 3 },
  { label: 'xml', value: 4 },
];

// 标签页列表
const tabList = [
  { title: 'Header', key: 0 },
  { title: 'Query', key: 1 },
  { title: 'Body', key: 2 },
];

// 参数列表
const paramColumns = [
  { prop: 'field', label: '参数名称', minWidth: '100px' },
  { prop: 'dataType', label: '参数类型', minWidth: '90px' },
];

// 字段列表
const fieldColumns = [
  { prop: 'field', label: '字段名称', minWidth: '100px' },
  { prop: 'defaultValue', label: '默认值', minWidth: '100px' },
];

// 参数表格配置
const paramCardOptions = ref<CardOptions>({
  title: '参数列表',
  columns: paramColumns,
  showActions: true,
  isEdit: true,
  isDelete: true,
  onEdit: (row: any) => handleEditParam(row),
  onDelete: (row: any, showConfirm: boolean) =>
    handleDeleteParam(row, showConfirm),
});

// 字段表格配置
const fieldCardOptions = ref<CardOptions>({
  title: '字段列表',
  columns: fieldColumns,
  showActions: true,
  isEdit: true,
  isDelete: true,
  onEdit: (row: any) => handleEditField(row),
  onDelete: (row: any, showConfirm: boolean) =>
    handleDeleteField(row, showConfirm),
});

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
    label: '默认值',
    required: true,
    placeholder: '请输入默认值',
  },
];

// 参数列表数据
const parameterData = ref<Parameter[]>([]);
// 字段列表数据
const fieldData = ref<Field[]>([]);

// 初始化数据
watch(
  () => props.fieldJson,
  (newVal) => {
    if (newVal) {
      fieldData.value = [...newVal] as Field[];
    }
  },
  { deep: true },
);

watch(
  () => props.parameterJson,
  (newVal) => {
    if (newVal) {
      parameterData.value = [...newVal] as Parameter[];
    }
  },
  { deep: true },
);

// 弹窗控制
const paramDialogVisible = ref(false);
const fieldDialogVisible = ref(false);
const paramDialogTitle = ref('');
const fieldDialogTitle = ref('');
const currentParam = ref<Parameter>({
  id: '',
  field: '',
  dataType: 'varchar',
  defaultValue: '',
  source: 1,
  required: false,
  description: '',
});
const currentField = ref<Field>({
  id: '',
  field: '',
  defaultValue: '',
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
  // 初始化API配置
  if (props.value) {
    // 确保method是RequestMethod类型
    const method =
      typeof props.value.method === 'number'
        ? props.value.method
        : RequestMethod.GET;
    apiConfig.value = {
      ...props.value,
      method,
    } as ApiConfig;
  }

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

// 获取当前标签页的参数列表
const currentParameters = computed(() => {
  if (activeTab.value === 0) return apiConfig.value.header;
  if (activeTab.value === 1) return apiConfig.value.query;
  if (
    activeTab.value === 2 &&
    (apiConfig.value.bodyType === 1 || apiConfig.value.bodyType === 2)
  ) {
    return Array.isArray(apiConfig.value.body) ? apiConfig.value.body : [];
  }
  return [];
});

// 是否显示参数表格
const showParameterTable = computed(() => {
  return (
    activeTab.value === 0 ||
    activeTab.value === 1 ||
    (activeTab.value === 2 &&
      (apiConfig.value.bodyType === 1 || apiConfig.value.bodyType === 2))
  );
});

// 是否显示编辑器
const showEditor = computed(() => {
  return (
    activeTab.value === 2 &&
    (apiConfig.value.bodyType === 3 || apiConfig.value.bodyType === 4)
  );
});

// 是否显示无Body提示
const showNoBodyMessage = computed(() => {
  return activeTab.value === 2 && apiConfig.value.bodyType === 0;
});

// 获取参数JSON，确保不为undefined
const safeParameterJson = computed(() => props.parameterJson || []);

// 获取字段JSON，确保不为undefined
const safeFieldJson = computed(() => props.fieldJson || []);

// 监听apiConfig变化，更新modelValue
watch(
  apiConfig,
  (newVal) => {
    emit('update:value', newVal);
    emit('change', newVal);
  },
  { deep: true },
);

// 监听props.value变化，更新apiConfig
watch(
  () => props.value,
  (newVal) => {
    if (newVal && Object.keys(newVal).length > 0) {
      // 确保method是RequestMethod类型
      const method =
        typeof newVal.method === 'number' ? newVal.method : RequestMethod.GET;
      apiConfig.value = {
        ...newVal,
        method,
      } as ApiConfig;
    }
  },
  { deep: true },
);

// 处理Body类型变更
function handleBodyTypeChange(value: number | string | boolean | undefined) {
  const numValue = Number(value);
  if (numValue === 1 || numValue === 2) {
    apiConfig.value.body = Array.isArray(apiConfig.value.body)
      ? apiConfig.value.body
      : [];
  } else {
    apiConfig.value.body =
      typeof apiConfig.value.body === 'string' ? apiConfig.value.body : '';
  }
}

// 处理参数变更
function handleParamChange(params: Parameter[]) {
  if (activeTab.value === 0) {
    apiConfig.value.header = params;
  } else if (activeTab.value === 1) {
    apiConfig.value.query = params;
  } else if (
    activeTab.value === 2 &&
    (apiConfig.value.bodyType === 1 || apiConfig.value.bodyType === 2)
  ) {
    apiConfig.value.body = params;
  }
}

// 添加当前标签页的参数
function addParameter() {
  const newParam: Parameter = {
    id: Date.now().toString(),
    field: '',
    dataType: 'varchar',
    source: 1, // 默认为接口参数
    required: false,
  };

  if (activeTab.value === 0) {
    apiConfig.value.header.push(newParam);
  } else if (activeTab.value === 1) {
    apiConfig.value.query.push(newParam);
  } else if (
    activeTab.value === 2 &&
    (apiConfig.value.bodyType === 1 || apiConfig.value.bodyType === 2)
  ) {
    if (Array.isArray(apiConfig.value.body)) {
      apiConfig.value.body.push(newParam);
    } else {
      apiConfig.value.body = [newParam];
    }
  }
}

// 添加接口参数（右侧面板）
function handleAddParam() {
  paramDialogTitle.value = '添加参数';
  currentParam.value = {
    id: '',
    field: '',
    dataType: 'varchar',
    defaultValue: '',
    source: 1,
    required: false,
    description: '',
  };
  paramDialogVisible.value = true;
}

// 编辑接口参数（右侧面板）
function handleEditParam(row: Parameter | TableData) {
  paramDialogTitle.value = '编辑参数';
  currentParam.value = { ...(row as Parameter) };
  paramDialogVisible.value = true;
}

// 保存接口参数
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
  ElMessage.success('保存成功');

  // 触发参数列表变更事件
  emit('parameter-change', parameterData.value);
}

// 删除接口参数（右侧面板）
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
          ElMessage.success('删除成功');

          // 触发参数列表变更事件
          emit('parameter-change', parameterData.value);
        }
        return true;
      })
      .catch(() => {
        return false;
      });
  }
  return Promise.resolve(true);
}

// 添加字段（右侧面板）
function handleAddField() {
  fieldDialogTitle.value = '添加字段';
  currentField.value = {
    id: '',
    field: '',
    defaultValue: '',
  };
  fieldDialogVisible.value = true;
}

// 编辑字段（右侧面板）
function handleEditField(row: Field | TableData) {
  fieldDialogTitle.value = '编辑字段';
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
  ElMessage.success('保存成功');

  // 触发字段列表变更事件
  emit('field-change', fieldData.value);
}

// 删除字段（右侧面板）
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
          ElMessage.success('删除成功');

          // 触发字段列表变更事件
          emit('field-change', fieldData.value);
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

// body内容
const bodyContent = ref('');

// 处理body内容变更
const handleBodyContentChange = (val: string) => {
  bodyContent.value = val;
  if (apiConfig.value.bodyType === 3 || apiConfig.value.bodyType === 4) {
    // JSON或XML，直接使用body属性
    apiConfig.value.body = val;
  }
  emit('change', apiConfig.value);
};

// 监视bodyType变化，更新编辑器内容
watch(
  () => apiConfig.value.bodyType,
  (val) => {
    if (val === 3 || val === 4) {
      // JSON或XML
      bodyContent.value =
        typeof apiConfig.value.body === 'string' ? apiConfig.value.body : '';
    }
  },
  { immediate: true },
);
</script>

<template>
  <div class="api-data-config flex h-full">
    <!-- 左侧和中间部分 -->
    <div class="mr-4 flex h-full flex-grow flex-col">
      <!-- 顶部请求配置区域 -->
      <div class="mb-4 flex items-center">
        <div class="w-24 flex-shrink-0">
          <el-select v-model="apiConfig.method" class="w-full" :show-arrow="false">
            <el-option
              v-for="option in methodOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </div>
        <div class="ml-2 flex-grow">
          <el-input v-model="apiConfig.url" placeholder="请输入接口路径" />
        </div>
      </div>

      <!-- 标签切换 -->
      <div class="mb-2 border-b border-gray-200 dark:border-gray-700">
        <div class="flex">
          <div
            v-for="tab in tabList"
            :key="tab.key"
            class="mr-6 cursor-pointer pb-2"
            :class="
              activeTab === tab.key
                ? 'border-b-2 border-blue-500 font-medium text-blue-500'
                : 'text-gray-600'
            "
            @click="activeTab = tab.key"
          >
            {{ tab.title }}
          </div>
        </div>
      </div>

      <!-- Body类型选择 - 仅在Body标签激活时显示 -->
      <div v-if="activeTab === 2" class="mb-4">
        <el-radio-group
          v-model="apiConfig.bodyType"
          @change="handleBodyTypeChange"
        >
          <el-radio
            v-for="option in bodyTypeOptions"
            :key="option.value"
            :label="option.value"
          >
            {{ option.label }}
          </el-radio>
        </el-radio-group>
      </div>

      <!-- 内容区域 -->
      <div class="flex flex-grow flex-col overflow-auto">
        <!-- 无Body提示 -->
        <div
          v-if="showNoBodyMessage"
          class="flex flex-grow items-center justify-center text-gray-500 dark:text-gray-400"
        >
          该请求没有Body主体
        </div>

        <!-- 参数表格 -->
        <div v-else-if="showParameterTable" class="flex-grow">
          <InterfaceParameterTable
            v-model="currentParameters"
            :page-params="pagination"
            :interface-params="parameterData"
            @change="handleParamChange"
          />
          <div
            class="mt-2 border border-gray-200 py-1 text-center dark:border-gray-700"
          >
            <el-button type="primary" link @click="addParameter">
              <i class="el-icon-plus mr-1"></i>新增{{
                tabList[activeTab]?.title || ''
              }}参数
            </el-button>
          </div>
        </div>

        <!-- 编辑器占位符 -->
        <div
          v-else-if="showEditor"
          class="flex flex-grow flex-col overflow-hidden rounded-md border border-gray-200 dark:border-gray-700"
        >
          <div
            class="flex h-10 items-center justify-between border-b border-gray-200 bg-gray-50 px-4 dark:border-gray-700 dark:bg-gray-800"
          >
            <div class="flex items-center">
              <span
                class="mr-3 text-sm font-medium text-gray-700 dark:text-gray-300"
              >
                {{ apiConfig.bodyType === 3 ? 'JSON' : 'XML' }} Body
              </span>
            </div>
            <div class="flex items-center">
              <el-dropdown>
                <span class="cursor-pointer text-sm text-gray-600">
                  插入参数 <i class="el-icon-arrow-down"></i>
                </span>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item disabled
                      >选择要插入的参数</el-dropdown-item
                    >
                    <el-dropdown-item divided>接口参数</el-dropdown-item>
                    <el-dropdown-item
                      v-for="param in safeParameterJson.filter(
                        (p): p is Parameter =>
                          p !== null &&
                          p !== undefined &&
                          typeof p === 'object' &&
                          'id' in p &&
                          'field' in p,
                      )"
                      :key="param.id"
                    >
                      {{ param.field }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </div>
          <!-- 编辑器组件 -->
          <div class="flex flex-grow">
            <CodeEditor
              v-model="bodyContent"
              :language="apiConfig.bodyType === 3 ? 'json' : 'xml'"
              height="100%"
              @change="handleBodyContentChange"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧参数和字段列表 -->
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

        <div class="flex-1 overflow-auto">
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
            class="param-table p-2 h-full"
            height="100%"
          >
            <template #top-actions>
              <ElButton type="primary" @click="handleAddParam"
                >新增参数</ElButton
              >
            </template>
            <template #field="{ row }">
              <div class="cursor-pointer">
                <span class="text-red-500">{{
                  row.required === 1 ? '*' : ''
                }}</span>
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

        <div class="flex-1 overflow-auto">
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
            class="field-table p-2 h-full"
            height="100%"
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
    </div>

    <!-- 参数编辑弹窗 -->
    <ParamEditDialog
      v-model:visible="paramDialogVisible"
      :title="paramDialogTitle"
      :parameter="currentParam"
      :form-items="paramFormItems"
      @save="handleSaveParam"
      @cancel="handleCancel"
    />

    <!-- 字段编辑弹窗 -->
    <FieldEditDialog
      v-model:visible="fieldDialogVisible"
      :title="fieldDialogTitle"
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

.api-data-config {
  display: flex;
  height: 100%;
}
</style>
