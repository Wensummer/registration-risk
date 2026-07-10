<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import type { SmsWhitelist, SmsWhitelistCreateParams } from '#/api/sms/types';

import { computed, nextTick, ref, watch } from 'vue';

import { Form } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { createSmsWhitelist, getSmsWhitelist, updateSmsWhitelist } from '#/api/sms';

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
  type: 'PHONE',
  value: '',
  reason: '',
  expireTime: '',
};

const formData = computed(() => {
  return formRef.value?.getValues();
});

const handleTypeChange = async () => {
  await nextTick();

  if (typeof formRef.value?.clearValidate === 'function') {
    formRef.value?.clearValidate('value');
  }

  const currentValue = formRef.value?.getValues?.()?.value;
  if (!currentValue) return;

  if (typeof formRef.value?.validateField === 'function') {
    formRef.value?.validateField('value');
  }
};

// 表单配置
const formItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'type',
    label: '白名单类型',
    type: 'select',
    required: true,
    placeholder: '请选择白名单类型',
    options: [
      { label: '手机号', value: 'PHONE' },
      { label: 'IP地址', value: 'IP' },
    ],
    rules: [{ required: true, message: '请选择白名单类型', trigger: ['change'] }],
    props: {
      onChange: handleTypeChange,
    },
  },
  {
    prop: 'value',
    label: '白名单值',
    type: 'input',
    required: true,
    placeholder: '请输入手机号或IP地址',
    gridCols: 1,
    rules: [
      { required: true, message: '请输入白名单值', trigger: ['blur', 'input'] },
      {
        max: 100,
        message: '白名单值长度不能超过100个字符',
        trigger: ['blur', 'input'],
      },
      {
        validator: (rule: any, value: string, callback: Function) => {
          const type = formData.value?.type;
          if (type === 'PHONE') {
            // 验证手机号格式
            const phoneReg = /^1[3-9]\d{9}$/;
            if (!phoneReg.test(value)) {
              callback(new Error('请输入正确的手机号格式'));
            } else {
              callback();
            }
          } else if (type === 'IP') {
            // 验证IP地址格式
            const ipReg = /^(\d{1,3}\.){3}\d{1,3}$/;
            if (!ipReg.test(value)) {
              callback(new Error('请输入正确的IP地址格式'));
            } else {
              // 进一步验证IP地址的每一段是否在0-255之间
              const parts = value.split('.');
              const valid = parts.every((part) => {
                const num = Number.parseInt(part, 10);
                return num >= 0 && num <= 255;
              });
              if (!valid) {
                callback(new Error('IP地址的每一段必须在0-255之间'));
              } else {
                callback();
              }
            }
          } else {
            callback();
          }
        },
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'reason',
    label: '加入原因',
    type: 'textarea',
    placeholder: '请输入加入白名单的原因',
    gridCols: 1,
    rules: [
      {
        max: 500,
        message: '加入原因长度不能超过500个字符',
        trigger: ['blur', 'input'],
      },
    ],
    props: {
      rows: 3,
      maxlength: 500,
      showWordLimit: true,
    },
  },
  {
    prop: 'expireTime',
    label: '过期时间',
    type: 'datetime',
    placeholder: '请选择过期时间(不选则永久有效)',
    gridCols: 1,
    props: {
      format: 'YYYY-MM-DD HH:mm:ss',
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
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
      ? updateSmsWhitelist(submitData as SmsWhitelist)
      : createSmsWhitelist(submitData as SmsWhitelistCreateParams));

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
    const res = await getSmsWhitelist(data.id);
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

