<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import type { MailBlackWhiteListCreateRequest, MailBlackWhiteListUpdateRequest } from '#/api/mail/types';

import { computed, nextTick, ref, watch } from 'vue';

import { Form } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { createMailBlackWhite, updateMailBlackWhite } from '#/api/mail';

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
  type: 2, // 邮箱地址
  blackWhiteType: 1, // 黑名单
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
    label: '类型',
    type: 'select',
    required: true,
    placeholder: '请选择类型',
    options: [
      { label: '邮箱地址', value: 2 },
      { label: 'IP地址', value: 1 },
    ],
    rules: [{ required: true, message: '请选择类型', trigger: ['change'] }],
    props: {
      onChange: handleTypeChange,
    },
  },
  {
    prop: 'value',
    label: '黑名单值',
    type: 'input',
    required: true,
    placeholder: '请输入邮箱地址或IP地址',
    gridCols: 1,
    rules: [
      { required: true, message: '请输入黑名单值', trigger: ['blur', 'input'] },
      {
        max: 100,
        message: '黑名单值长度不能超过100个字符',
        trigger: ['blur', 'input'],
      },
      {
        validator: (rule: any, value: string, callback: Function) => {
          const type = formData.value?.type;
          if (type === 2) {
            // 验证邮箱地址格式
            const emailReg = /^[^\s@]+@[^\s@][^\s.@]*\.[^\s@]+$/;
            if (!emailReg.test(value)) {
              callback(new Error('请输入正确的邮箱地址格式'));
            } else {
              callback();
            }
          } else if (type === 1) {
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
    label: '原因',
    type: 'textarea',
    placeholder: '请输入原因',
    gridCols: 1,
    rules: [
      {
        max: 500,
        message: '原因长度不能超过500个字符',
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
      blackWhiteType: 1, // 固定为黑名单
      ...(isEdit.value ? { id: props.editData.id } : {}),
    };

    // 调用API
    await (isEdit.value
      ? updateMailBlackWhite(submitData as MailBlackWhiteListUpdateRequest)
      : createMailBlackWhite(submitData as MailBlackWhiteListCreateRequest));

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
    // 等待表单组件完全渲染后再设置值
    await nextTick();
    formRef.value?.setValues(data);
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

