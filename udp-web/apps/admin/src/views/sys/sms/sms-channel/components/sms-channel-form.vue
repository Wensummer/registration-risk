<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import type { SmsChannel, SmsChannelCreateParams } from '#/api/sms/types';

import { computed, nextTick, onMounted, ref, watch } from 'vue';

import { Form } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { getDicItemListByDicCode } from '#/api/dic';
import { createSmsChannel, getSmsChannel, updateSmsChannel } from '#/api/sms';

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

const smsTypeList = ref<any[]>([]);
// 组件状态
const isEdit = computed(() => !!props.editData?.id && props.type === 'edit');
const isView = computed(() => props.type === 'view');
const loading = ref(false);
const formRef = ref();

// 表单初始数据
const initialFormData = {
  signature: '',
  code: '',
  status: 1,
  remark: '',
  recordSort: 1,
  apiKey: '',
  apiSecret: '',
  callbackUrl: '',
};

const formData = computed(() => {
  return formRef.value?.getValues();
});

// 表单配置
const formItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'signature',
    label: '短信签名',
    type: 'input',
    required: true,
    placeholder: '请输入短信签名',
    rules: [
      { required: true, message: '请输入短信签名', trigger: ['blur', 'input'] },
      {
        max: 100,
        message: '短信签名长度不能超过100个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'code',
    label: '渠道编码',
    type: 'select',
    required: true,
    placeholder: '请选择渠道编码',
    options: smsTypeList.value,
    rules: [{ required: true, message: '请选择渠道编码', trigger: ['change'] }],
  },
  {
    prop: 'status',
    label: '通道状态',
    type: 'switch',
    placeholder: '请选择通道状态',
    props: {
      activeValue: 1,
      inactiveValue: 0,
      inlinePrompt: true,
      activeText: '开',
      inactiveText: '关',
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
    prop: 'apiKey',
    label: 'API密钥',
    type: 'input',
    required: true,
    placeholder: '请输入API密钥',
    rules: [
      { required: true, message: '请输入API密钥', trigger: ['blur', 'input'] },
      {
        max: 200,
        message: 'API密钥长度不能超过200个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'apiSecret',
    label: 'API密钥密文',
    type: 'input',
    placeholder: '请输入API密钥密文',
    rules: [
      {
        max: 200,
        message: 'API密钥密文长度不能超过200个字符',
        trigger: ['blur', 'input'],
      },
    ],
    props: {
      type: 'password',
      showPassword: true,
    },
  },
  {
    prop: 'callbackUrl',
    label: '回调地址',
    type: 'input',
    placeholder: '请输入回调地址',
    rules: [
      {
        pattern: /^http?:\/\/.+/,
        message: '请输入有效的URL地址',
        trigger: ['blur', 'input'],
      },
      {
        max: 500,
        message: '回调地址长度不能超过500个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'remark',
    label: '备注信息',
    type: 'textarea',
    placeholder: '请输入备注信息',
    gridCols: 1,
    rules: [
      {
        max: 500,
        message: '备注信息长度不能超过500个字符',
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
      ? updateSmsChannel(submitData as SmsChannel)
      : createSmsChannel(submitData as SmsChannelCreateParams));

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
    const res = await getSmsChannel(data.id);
    formRef.value?.setValues(res);
  }
};

const loadMsgTypeList = () => {
  getDicItemListByDicCode({ dicCode: 'sms_channel', dicAttr: 'base' }).then(
    (res) => {
      smsTypeList.value = res.map((item: any) => ({
        label: item.itemValue,
        value: item.itemCode,
      }));
    },
  );
};
onMounted(() => {
  loadMsgTypeList();
});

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

