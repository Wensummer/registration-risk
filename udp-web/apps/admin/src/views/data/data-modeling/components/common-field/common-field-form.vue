<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import type { CommonField } from '#/api/data-modeling/types';

import { computed, reactive, ref, watch } from 'vue';

import { Form } from '@udp/component-ui';

import useDict from '#/hooks/useDict';

const props = defineProps<{
  commonFieldNameList?: string[];
  editData?: CommonField;
  type: 'add' | 'edit';
}>();

const formRef = ref();

const initFormData = ref({
  columnName: '',
  columnType: '',
  description: '',
  columnLength: 50,
  isAllowNull: 0,
});

// 监听编辑数据变化
watch(
  () => props.editData,
  (newVal) => {
    if (newVal && props.type === 'edit') {
      Object.assign(initFormData.value, newVal);
    }
  },
  { immediate: true, deep: true },
);

const typeOptions = computed(() => {
  return useDict()
    .getDict('columnType', 'base')
    .map((item) => ({
      label: item.itemCode,
      value: item.itemCode,
    }));
});

const formItems = reactive<FormItemConfig[]>([
  {
    label: '列名',
    prop: 'columnName',
    type: 'input',
    required: true,
    rules: [
      { required: true, message: '请输入列名', trigger: 'blur' },
      {
        pattern: /^[a-z_]\w*$/i,
        message: '仅允许字母、数字和下划线，且不能以数字开头',
        trigger: 'blur',
      },
      { max: 16, message: '最大长度16个字符', trigger: 'blur' },
      {
        validator: (
          _rule,
          val: string,
          callback: (error?: Error | string | undefined) => void,
        ) => {
          if (props.commonFieldNameList?.includes(val)) {
            return callback('列名已存在');
          }
          return callback();
        },
        trigger: 'blur',
      },
    ],
    placeholder: '请输入列名',
    props: {
      maxlength: 16,
    },
  },
  {
    label: '类型',
    prop: 'columnType',
    type: 'select',
    required: true,
    options: typeOptions,
    rules: [{ required: true, message: '请选择类型', trigger: 'change' }],
    placeholder: '请选择类型',
    props: {
      onChange: (val: string) => {
        if (val === '字符串') {
          formRef.value?.setValue('columnLength', 50);
        } else if (val === '枚举') {
          formRef.value?.setValue('columnLength', 1);
        } else {
          formRef.value?.setValue('columnLength', 0);
        }
      },
    },
  },
  {
    label: '说明',
    prop: 'description',
    type: 'input',
    trim: true,
    rules: [
      { required: true, message: '请输入说明', trigger: 'blur' },
      {
        pattern: /^[\w\s\u4E00-\u9FA5]+$/u,
        message: '不能有特殊字符',
        trigger: 'blur',
      },
      { max: 50, message: '最大长度50个字符', trigger: 'blur' },
    ],
    placeholder: '请输入说明',
    props: {
      maxlength: 50,
    },
  },
  {
    label: '长度',
    prop: 'columnLength',
    type: 'number',
    required: true,
    condition: (values) => values.columnType === '字符串',
    rules: [
      { required: true, message: '请输入长度', trigger: 'blur' },
      {
        type: 'number',
        min: 0,
        max: 16_380,
        message: '长度范围0-16380',
        trigger: 'blur',
      },
    ],
    placeholder: '请输入长度',
    props: {
      min: 0,
      max: 16_380,
    },
  },
  {
    label: '允许空',
    prop: 'isAllowNull',
    type: 'switch',
    props: {
      activeValue: 1,
      inactiveValue: 0,
    },
  },
]);

const submit = async () => {
  const valid = await formRef.value?.validate();
  if (!valid) {
    return;
  }
  return formRef.value?.getValues();
};

defineExpose({
  submit,
});
</script>

<template>
  <Form
    ref="formRef"
    :items="formItems"
    :initial-values="initFormData"
    :show-actions="false"
    label-width="auto"
  />
</template>
