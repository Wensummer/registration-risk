<script setup lang="ts">
import { computed } from 'vue';
import type { Field } from '#/api/data-interface/types';

// 数据类型选项
const dataTypeOptions = [
  { label: '字符串', value: 'varchar' },
  { label: '整型', value: 'int' },
  { label: '浮点型', value: 'decimal' },
  { label: '布尔型', value: 'boolean' },
  { label: '日期时间', value: 'datetime' },
  { label: '数组', value: 'array' },
  { label: '对象', value: 'object' },
];

// 组件属性
interface Props {
  modelValue: Field[];
  title?: string;
}

const props = withDefaults(defineProps<Props>(), {
  title: '响应字段',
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

// 添加字段
const addField = () => {
  const fields = [...tableData.value];
  fields.push({
    id: Date.now().toString(),
    field: '',
    fieldName: '',
    dataType: 'varchar',
    defaultValue: '',
    required: false,
  });
  tableData.value = fields;
};

// 删除字段
const removeField = (index: number) => {
  const fields = [...tableData.value];
  fields.splice(index, 1);
  tableData.value = fields;
};

// 字段变更
const handleFieldChange = () => {
  emit('change', tableData.value);
};

// 导出方法
defineExpose({
  addField,
  removeField,
});
</script>

<template>
  <div class="field-table">
    <div class="mb-4 flex items-center justify-between">
      <h3 class="text-base font-medium">{{ title }}</h3>
      <el-button type="primary" size="small" @click="addField">
        添加字段
      </el-button>
    </div>

    <el-table :data="tableData" border style="width: 100%">
      <el-table-column label="字段名" min-width="120">
        <template #default="{ row }">
          <el-input
            v-model="row.field"
            placeholder="请输入字段名"
            @change="handleFieldChange"
          />
        </template>
      </el-table-column>

      <el-table-column label="字段说明" min-width="120">
        <template #default="{ row }">
          <el-input
            v-model="row.fieldName"
            placeholder="请输入字段说明"
            @change="handleFieldChange"
          />
        </template>
      </el-table-column>

      <el-table-column label="数据类型" width="120">
        <template #default="{ row }">
          <el-select
            v-model="row.dataType"
            placeholder="请选择"
            :show-arrow="false"
            style="width: 100%"
            @change="handleFieldChange"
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

      <el-table-column label="默认值" min-width="120">
        <template #default="{ row }">
          <el-input
            v-model="row.defaultValue"
            placeholder="请输入默认值"
            @change="handleFieldChange"
          />
        </template>
      </el-table-column>

      <el-table-column label="必填" width="80" align="center">
        <template #default="{ row }">
          <el-checkbox v-model="row.required" @change="handleFieldChange" />
        </template>
      </el-table-column>

      <el-table-column label="操作" width="80" align="center">
        <template #default="{ $index }">
          <el-button type="danger" link @click="removeField($index)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<style scoped>
.field-table {
  margin-top: 1rem;
}
</style>
