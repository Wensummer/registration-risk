<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import { computed, nextTick, ref, watch } from 'vue';

import { Form } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { createMailAccount, updateMailAccount } from '#/api/mail';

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
  accountName: '',
  accountCode: '',
  smtpHost: '',
  smtpPort: 587,
  smtpUsername: '',
  smtpPassword: '',
  senderEmail: '',
  senderName: '',
  enableSsl: 0,
  enableStarttls: 1,
  authType: 'PASSWORD',
  connectionTimeout: 5000,
  readTimeout: 10_000,
  status: 1,
  isDefault: 0,
  remark: '',
  recordSort: 1,
};

// 表单配置
const formItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'accountName',
    label: '账号名称',
    type: 'input',
    required: true,
    placeholder: '请输入账号名称',
    rules: [
      { required: true, message: '请输入账号名称', trigger: ['blur', 'input'] },
      {
        max: 100,
        message: '账号名称长度不能超过100个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'accountCode',
    label: '账号编码',
    type: 'input',
    required: true,
    placeholder: '请输入账号编码（唯一标识）',
    rules: [
      { required: true, message: '请输入账号编码', trigger: ['blur', 'input'] },
      {
        max: 100,
        message: '账号编码长度不能超过100个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'smtpHost',
    label: 'SMTP服务器域名',
    gridCols: 1,
    type: 'input',
    required: true,
    placeholder: '请输入SMTP服务器域名，如：smtp.qq.com',
    rules: [
      {
        required: true,
        message: '请输入SMTP服务器域名',
        trigger: ['blur', 'input'],
      },
      {
        max: 255,
        message: 'SMTP服务器域名长度不能超过255个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'smtpPort',
    label: 'SMTP服务器端口',
    type: 'number',
    gridCols: 1,
    required: true,
    placeholder: '请输入SMTP服务器端口',
    props: {
      min: 1,
      max: 65_535,
    },
    rules: [
      {
        required: true,
        message: '请输入SMTP服务器端口',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'smtpUsername',
    label: 'SMTP用户名',
    type: 'input',
    required: true,
    placeholder: '请输入SMTP用户名（通常是邮箱地址）',
    rules: [
      {
        required: true,
        message: '请输入SMTP用户名',
        trigger: ['blur', 'input'],
      },
      {
        type: 'email',
        message: '请输入有效的邮箱地址',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'smtpPassword',
    label: 'SMTP密码',
    type: 'input',
    required: !isEdit.value,
    placeholder: isEdit.value ? '留空则不修改密码' : '请输入SMTP密码',
    props: {
      type: 'password',
      showPassword: true,
    },
    rules: isEdit.value
      ? []
      : [
          {
            required: true,
            message: '请输入SMTP密码',
            trigger: ['blur', 'input'],
          },
        ],
  },
  {
    prop: 'senderEmail',
    label: '发件人邮箱',
    type: 'input',
    required: true,
    placeholder: '请输入发件人邮箱地址',
    rules: [
      {
        required: true,
        message: '请输入发件人邮箱',
        trigger: ['blur', 'input'],
      },
      {
        type: 'email',
        message: '请输入有效的邮箱地址',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'senderName',
    label: '发件人名称',
    type: 'input',
    placeholder: '请输入发件人名称',
    rules: [
      {
        max: 100,
        message: '发件人名称长度不能超过100个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'enableSsl',
    label: '是否开启SSL',
    type: 'switch',
    props: {
      activeValue: 1,
      inactiveValue: 0,
      inlinePrompt: true,
      activeText: '是',
      inactiveText: '否',
    },
  },
  {
    prop: 'enableStarttls',
    label: '是否开启STARTTLS',
    type: 'switch',
    props: {
      activeValue: 1,
      inactiveValue: 0,
      inlinePrompt: true,
      activeText: '是',
      inactiveText: '否',
    },
  },
  {
    prop: 'connectionTimeout',
    label: '连接超时时间（毫秒）',
    type: 'number',
    props: {
      min: 1000,
      max: 60_000,
    },
  },
  {
    prop: 'readTimeout',
    label: '读取超时时间（毫秒）',
    type: 'number',
    props: {
      min: 1000,
      max: 60_000,
    },
  },
  {
    prop: 'status',
    label: '状态',
    type: 'switch',
    props: {
      activeValue: 1,
      inactiveValue: 0,
      inlinePrompt: true,
      activeText: '启用',
      inactiveText: '禁用',
    },
  },
  {
    prop: 'isDefault',
    label: '是否默认账号',
    type: 'switch',
    props: {
      activeValue: 1,
      inactiveValue: 0,
      inlinePrompt: true,
      activeText: '是',
      inactiveText: '否',
    },
  },
  {
    prop: 'recordSort',
    label: '排序',
    type: 'number',
    props: {
      min: 1,
      max: 999_999,
    },
  },
  {
    prop: 'remark',
    label: '备注信息',
    type: 'textarea',
    gridCols: 1,
    props: {
      rows: 3,
      maxlength: 500,
      showWordLimit: true,
    },
    rules: [
      {
        max: 500,
        message: '备注长度不能超过500个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
]);

// 监听编辑数据变化
watch(
  () => props.editData,
  (newData) => {
    if (newData && newData.id) {
      nextTick(() => {
        formRef.value?.setValues({
          ...initialFormData,
          ...newData,
          // 编辑时不显示密码
          smtpPassword: '',
        });
      });
    } else {
      nextTick(() => {
        formRef.value?.setValues(initialFormData);
      });
    }
  },
  { immediate: true },
);

const handleSubmit = async (): Promise<boolean> => {
  try {
    const valid = await formRef.value?.validate().catch(() => false);
    if (!valid) {
      ElMessage.warning('请检查表单填写是否正确');
      return false;
    }

    loading.value = true;
    const values = formRef.value?.getValues();

    if (isEdit.value) {
      await updateMailAccount({
        ...values,
        id: props.editData.id,
        // 如果密码为空，则不更新密码
        smtpPassword: values.smtpPassword || undefined,
      });
      ElMessage.success('更新成功');
    } else {
      await createMailAccount(values);
      ElMessage.success('创建成功');
    }

    return true;
  } catch (error: any) {
    console.error('操作失败:', error);
    ElMessage.error(error.message || '操作失败，请重试');
    return false;
  } finally {
    loading.value = false;
  }
};

defineExpose({
  handleSubmit,
});
</script>

<template>
  <div class="mail-account-form">
    <Form
      ref="formRef"
      :items="formItems"
      :disabled="isView"
      :loading="loading"
      :show-actions="false"
      label-width="auto"
      :use-grid="true"
      :grid-cols="1"
      :grid-gutter="20"
      :form-props="{ labelPosition: 'right' }"
    />
  </div>
</template>

