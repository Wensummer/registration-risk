<script setup lang="ts">
import { computed } from 'vue';
import type { Parameter } from '#/api/data-interface/types';

// 参数来源选项
const paramSourceOptions = [
  { label: '接口参数', value: 1 },
  { label: '自定义', value: 3 },
];

// 数据类型选项
const dataTypeOptions = [
  { label: '字符串', value: 'varchar' },
  { label: '整型', value: 'int' },
  { label: '日期时间', value: 'datetime' },
  { label: '浮点型', value: 'decimal' },
];

// 组件属性
interface Props {
  modelValue: Parameter[];
  sourceDisabled?: boolean;
  pageParams?: boolean;
  interfaceParams?: Parameter[]; // 右侧接口参数列表
}

const props = withDefaults(defineProps<Props>(), {
  sourceDisabled: false,
  pageParams: false,
  interfaceParams: () => [],
});

// 组件事件
const emit = defineEmits(['update:modelValue', 'change']);

// 内部表格数据
const tableData = computed({
  get: () => props.modelValue || [],
  set: (value) => {
    emit('update:modelValue', value);
    emit('change', value);
  },
});

// 添加参数
const addParameter = () => {
  const parameters = [...tableData.value];
  parameters.push({
    id: Date.now().toString(),
    field: '',
    dataType: 'varchar',
    defaultValue: '',
    source: 3, // 默认自定义
  });
  tableData.value = parameters;
};

// 删除参数
const removeParameter = (index: number) => {
  const parameters = [...tableData.value];
  parameters.splice(index, 1);
  tableData.value = parameters;
};

// 参数变更
const handleParameterChange = () => {
  emit('change', tableData.value);
};

// 导出方法
defineExpose({
  addParameter,
  removeParameter,
});
</script>

<template>
  <div class="parameter-table">
    <div class="mb-4 flex items-center justify-between">
      <h3 class="text-base font-medium">请求参数</h3>
    </div>

    <el-table :data="tableData" border style="width: 100%">
      <el-table-column label="参数名" min-width="120">
        <template #default="{ row }">
          <el-input
            v-model="row.field"
            placeholder="请输入参数名"
            @change="handleParameterChange"
          />
        </template>
      </el-table-column>

      <el-table-column label="参数类型" width="120">
        <template #default="{ row }">
          <el-select
            v-model="row.dataType"
            placeholder="请选择"
            :show-arrow="false"
            style="width: 100%"
            @change="handleParameterChange"
          >
            <el-option
              v-for="option in dataTypeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </template>
      </el-table-column>

      <el-table-column label="参数来源" width="120">
        <template #default="{ row }">
          <el-select
            v-model="row.source"
            placeholder="请选择"
            :show-arrow="false"
            style="width: 100%"
            :disabled="sourceDisabled"
            @change="handleParameterChange"
          >
            <el-option
              v-for="option in paramSourceOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </template>
      </el-table-column>

      <el-table-column label="参数值" min-width="120">
        <template #default="{ row }">
          <!-- 当参数来源为接口参数时，显示下拉框 -->
          <el-select
            v-if="row.source === 1"
            v-model="row.defaultValue"
            placeholder="请选择参数值"
            :show-arrow="false"
            style="width: 100%"
            @change="handleParameterChange"
          >
            <el-option
              v-for="param in props.interfaceParams"
              :key="param.id"
              :label="param.field"
              :value="param.field"
            />
          </el-select>
          <!-- 当参数来源为自定义时，显示输入框 -->
          <el-input
            v-else
            v-model="row.defaultValue"
            placeholder="请输入参数值"
            @change="handleParameterChange"
          />
        </template>
      </el-table-column>

      <el-table-column label="操作" width="80" align="center">
        <template #default="{ $index }">
          <el-button type="danger" link @click="removeParameter($index)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页参数提示（当开启分页时） -->
    <div
      v-if="pageParams"
      class="mt-4 rounded bg-gray-50 p-2 text-sm text-gray-500 dark:bg-gray-800 dark:text-gray-400"
    >
      <p>系统将自动添加以下分页参数:</p>
      <ul class="ml-4 mt-2 list-disc">
        <li>currentPage: 当前页码</li>
        <li>pageSize: 每页记录数</li>
        <li>keyword: 关键词搜索</li>
      </ul>
    </div>
  </div>
</template>

