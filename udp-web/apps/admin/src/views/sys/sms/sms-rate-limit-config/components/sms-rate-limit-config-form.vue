<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import type {
  SmsRateLimitConfig,
  SmsRateLimitConfigCreateParams,
} from '#/api/sms/types';

import { computed, nextTick, ref, watch } from 'vue';

import { Form } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import {
  createSmsRateLimitConfig,
  getSmsRateLimitConfig,
  updateSmsRateLimitConfig,
} from '#/api/sms';

const props = withDefaults(
  defineProps<{
    editData?: any;
    type?: 'add' | 'edit' | 'view';
  }>(),
  {
    editData: () => ({}),
    type: 'add',
  },
);

// 组件状态
const isEdit = computed(() => !!props.editData?.id && props.type === 'edit');
const isView = computed(() => props.type === 'view');
const loading = ref(false);
const formRef = ref();

// 表单初始数据
const initialFormData = {
  ruleCode: 'PHONE_MINUTE',
  limitCount: 5,
  description: '同一手机号每分钟最多发送次数',
  status: 1,
};

const formData = computed(() => {
  return formRef.value?.getValues();
});

// 限流规则选项（系统预定义的4种规则）
const ruleCodeOptions = [
  {
    label: '手机号每分钟限流',
    value: 'PHONE_MINUTE',
    description: '同一手机号每分钟最多发送次数',
    defaultCount: 5,
  },
  {
    label: '手机号每小时限流',
    value: 'PHONE_HOUR',
    description: '同一手机号每小时最多发送次数',
    defaultCount: 20,
  },
  {
    label: '手机号每天限流',
    value: 'PHONE_DAY',
    description: '同一手机号每天最多发送次数',
    defaultCount: 100,
  },
  {
    label: 'IP每小时限流',
    value: 'IP_HOUR',
    description: '同一IP地址每小时最多发送次数',
    defaultCount: 50,
  },
  {
    label: '全局每分钟限流',
    value: 'GLOBAL_MINUTE',
    description: '全局每分钟最多发送次数',
    defaultCount: 1000,
  },
];

// 当规则编码变化时，自动填充描述和默认限流次数
const handleRuleCodeChange = (value: string) => {
  const selected = ruleCodeOptions.find((opt) => opt.value === value);
  if (selected && !isEdit.value) {
    formRef.value?.setValues({
      description: selected.description,
      limitCount: selected.defaultCount,
    });
  }
};

// 表单配置
const formItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'ruleCode',
    label: '规则类型',
    type: 'select',
    required: true,
    placeholder: '请选择限流规则类型',
    gridCols: 1,
    options: ruleCodeOptions,
    rules: [
      { required: true, message: '请选择限流规则类型', trigger: ['change'] },
    ],
    disabled: isEdit.value, // 编辑时不允许修改规则编码
    props: {
      onChange: handleRuleCodeChange,
    },
  },
  {
    prop: 'limitCount',
    label: '限流次数',
    type: 'number',
    required: true,
    placeholder: '请输入限流次数',
    rules: [
      {
        required: true,
        message: '请输入限流次数',
        trigger: ['blur', 'change'],
      },
      {
        type: 'number',
        min: 1,
        message: '限流次数必须大于0',
        trigger: ['blur', 'change'],
      },
    ],
    props: {
      min: 1,
      step: 1,
      precision: 0,
    },
  },
  {
    prop: 'status',
    label: '状态',
    type: 'select',
    required: true,
    placeholder: '请选择状态',
    options: [
      { label: '禁用', value: 0 },
      { label: '启用', value: 1 },
    ],
    rules: [{ required: true, message: '请选择状态', trigger: ['change'] }],
  },
  {
    prop: 'description',
    label: '规则描述',
    type: 'textarea',
    placeholder: '请输入规则描述',
    gridCols: 1,
    rules: [
      {
        max: 500,
        message: '规则描述长度不能超过500个字符',
        trigger: ['blur', 'input'],
      },
    ],
    props: {
      rows: 3,
      maxlength: 500,
      showWordLimit: true,
    },
  },
]);

const handleSubmit = async () => {
  try {
    loading.value = true;

    // 表单验证
    const valid = await formRef.value?.validate();
    if (!valid) {
      return false;
    }

    const submitData = {
      ...formData.value,
      ...(isEdit.value ? { id: props.editData.id } : {}),
    };

    // 调用API
    await (isEdit.value
      ? updateSmsRateLimitConfig(submitData as SmsRateLimitConfig)
      : createSmsRateLimitConfig(submitData as SmsRateLimitConfigCreateParams));

    ElMessage.success(isEdit.value ? '更新成功!' : '创建成功!');
    return true;
  } catch (error) {
    console.error('提交失败:', error);
    return false;
  } finally {
    loading.value = false;
  }
};

// 初始化表单数据
const initFormData = async (data?: any) => {
  if (data?.id) {
    const res = await getSmsRateLimitConfig(data.id);
    formRef.value?.setValues(res);
  }
};

// 监听编辑数据变化
watch(
  () => props.editData,
  (newData) => {
    initFormData(newData);
  },
  { immediate: true, deep: true },
);

// 重置表单
const resetForm = () => {
  formRef.value?.reset();
  nextTick(() => {
    formRef.value?.clearValidate();
  });
};

defineExpose({
  handleSubmit,
  resetForm,
  initFormData,
});
</script>

<template>
  <div class="h-full w-full">
    <Form
      ref="formRef"
      :items="formItems"
      :initial-values="initialFormData"
      :show-actions="false"
      label-width="auto"
      :use-grid="true"
      :grid-cols="2"
      :grid-gutter="20"
      :disabled="isView"
    />
  </div>
</template>

