<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import type { MailRateLimitCreateRequest, MailRateLimitUpdateRequest } from '#/api/mail/types';

import { computed, nextTick, ref } from 'vue';

import { Form } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { createMailRateLimit, updateMailRateLimit } from '#/api/mail';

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

// 表单初始数据（仅用于新增）
const initialFormData = {
  ruleCode: 'email-minute',
  limitCount: 5,
  description: '同一邮箱地址每分钟最多发送次数',
  status: 1,
};

// 动态计算表单初始值：编辑/查看时使用实际数据，新增时使用默认值
const computedInitialValues = computed(() => {
  if ((props.type === 'edit' || props.type === 'view') && props.editData?.id) {
    // 返回浅拷贝，避免修改原始数据
    return { ...props.editData };
  }
  return { ...initialFormData };
});

const formData = computed(() => {
  return formRef.value?.getValues();
});

// 限流规则选项（系统预定义的规则）
const ruleCodeOptions = [
  {
    label: '邮箱地址每分钟限流',
    value: 'email-minute',
    description: '同一邮箱地址每分钟最多发送次数',
    defaultCount: 5,
  },
  {
    label: '邮箱地址每小时限流',
    value: 'email-hour',
    description: '同一邮箱地址每小时最多发送次数',
    defaultCount: 20,
  },
  {
    label: '邮箱地址每天限流',
    value: 'email-day',
    description: '同一邮箱地址每天最多发送次数',
    defaultCount: 100,
  },
  {
    label: 'IP每分钟限流',
    value: 'ip-minute',
    description: '同一IP地址每分钟最多发送次数',
    defaultCount: 10,
  },
  {
    label: 'IP每小时限流',
    value: 'ip-hour',
    description: '同一IP地址每小时最多发送次数',
    defaultCount: 50,
  },
  {
    label: 'IP每天限流',
    value: 'ip-day',
    description: '同一IP地址每天最多发送次数',
    defaultCount: 200,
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
    rules: [{ required: true, message: '请选择限流规则类型', trigger: ['change'] }],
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
      ? updateMailRateLimit(submitData as MailRateLimitUpdateRequest)
      : createMailRateLimit(submitData as MailRateLimitCreateRequest));

    ElMessage.success(isEdit.value ? '更新成功!' : '创建成功!');
    return true;
  } catch (error) {
    console.error('提交失败:', error);
    return false;
  } finally {
    loading.value = false;
  }
};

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
});
</script>

<template>
  <div class="h-full w-full">
    <Form
      ref="formRef"
      :items="formItems"
      :initial-values="computedInitialValues"
      :show-actions="false"
      label-width="auto"
      :use-grid="true"
      :grid-cols="2"
      :grid-gutter="20"
      :disabled="isView"
    />
  </div>
</template>

