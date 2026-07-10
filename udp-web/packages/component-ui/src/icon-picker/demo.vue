<script setup lang="ts">
import type { FormItemConfig } from '../form/src/types';

import { ref } from 'vue';

import { Form } from '../form';
import { IconPicker, IconPickerInput } from './index';

const selectedIcon1 = ref('');
const selectedIcon2 = ref('');

const formData = ref({
  name: '',
  icon: '',
  description: '',
});

const formItems: FormItemConfig[] = [
  {
    prop: 'name',
    label: '名称',
    type: 'input',
    placeholder: '请输入名称',
    required: true,
  },
  {
    prop: 'icon',
    label: '图标',
    type: 'icon-picker',
    placeholder: '请选择图标',
    required: true,
  },
  {
    prop: 'description',
    label: '描述',
    type: 'textarea',
    placeholder: '请输入描述',
  },
];

const handleIconSelect = (iconName: string) => {
  console.log('Selected icon:', iconName);
};

const handleIconSelect2 = (iconName: string) => {
  console.log('Selected icon 2:', iconName);
};

const handleFieldChange = (
  prop: string,
  value: any,
  values: Record<string, any>,
) => {
  console.log('Field changed:', prop, value, values);
};
</script>

<template>
  <div class="demo-container">
    <h3>图标选择器演示</h3>

    <div class="demo-section">
      <h4>弹出层样式图标选择器</h4>
      <IconPickerInput
        v-model="selectedIcon1"
        placeholder="请选择图标"
        @select="handleIconSelect"
      />
      <p>选中的图标: {{ selectedIcon1 }}</p>
    </div>

    <div class="demo-section">
      <h4>表单中的图标选择器</h4>
      <Form
        :items="formItems"
        v-model="formData"
        @field-change="handleFieldChange"
      />
      <p>表单数据: {{ JSON.stringify(formData, null, 2) }}</p>
    </div>

    <div class="demo-section">
      <h4>原始图标选择器（对比）</h4>
      <IconPicker
        v-model="selectedIcon2"
        height="300px"
        @select="handleIconSelect2"
      />
      <p>选中的图标: {{ selectedIcon2 }}</p>
    </div>
  </div>
</template>

<style scoped>
.demo-container {
  max-width: 800px;
  padding: 20px;
}

.demo-section {
  padding: 20px;
  margin-bottom: 30px;
  border: 1px solid #eee;
  border-radius: 8px;
}

.demo-section h4 {
  margin-top: 0;
  color: #333;
}

.demo-section p {
  padding: 10px;
  margin-top: 10px;
  font-family: monospace;
  white-space: pre-wrap;
  background-color: #f5f5f5;
  border-radius: 4px;
}
</style>
