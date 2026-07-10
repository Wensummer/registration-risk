<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import type { SmsTemplate, SmsTemplateCreateParams } from '#/api/sms/types';

import { computed, nextTick, ref, watch } from 'vue';

import { Form, Icon } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import {
  createSmsTemplate,
  extractTemplateParams,
  getSmsTemplate,
  updateSmsTemplate,
} from '#/api/sms';

const props = withDefaults(
  defineProps<{
    channelList?: any[];
    editData?: any;
    type?: 'add' | 'edit' | 'view';
  }>(),
  {
    editData: () => ({}),
    type: 'add',
    channelList: () => [],
  },
);

// 组件状态
const isEdit = computed(() => !!props.editData?.id && props.type === 'edit');
const isView = computed(() => props.type === 'view');
const loading = ref(false);
const formRef = ref();

// 表单初始数据
const initialFormData = {
  type: 1,
  status: 1,
  code: '',
  name: '',
  content: '',
  params: [],
  remark: '',
  apiTemplateId: '',
  channelId: '',
  recordSort: 1,
};

const formData = computed(() => {
  return formRef.value?.getValues();
});

// 提取的参数
const extractedParams = ref<string[]>([]);

// 表单配置
const formItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'name',
    label: '模板名称',
    type: 'input',
    required: true,
    placeholder: '请输入模板名称',
    rules: [
      { required: true, message: '请输入模板名称', trigger: ['blur', 'input'] },
      {
        max: 63,
        message: '模板名称长度不能超过63个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'code',
    label: '模板编码',
    type: 'input',
    required: true,
    placeholder: '请输入模板编码',
    rules: [
      { required: true, message: '请输入模板编码', trigger: ['blur', 'input'] },
      {
        max: 63,
        message: '模板编码长度不能超过63个字符',
        trigger: ['blur', 'input'],
      },
      {
        pattern: /^[\w-]+$/,
        message: '模板编码只能包含字母、数字、下划线和横线',
        trigger: ['blur', 'input'],
      },
    ],
    props: {
      disabled: isEdit.value || isView.value,
    },
  },
  {
    prop: 'type',
    label: '模板类型',
    type: 'select',
    required: true,
    placeholder: '请选择模板类型',
    options: [
      { label: '验证码', value: 1 },
      { label: '通知', value: 2 },
      { label: '推广', value: 3 },
    ],
    rules: [{ required: true, message: '请选择模板类型', trigger: 'change' }],
  },
  {
    prop: 'channelId',
    label: '短信渠道',
    type: 'select',
    required: true,
    placeholder: '请选择短信渠道',
    options: props.channelList,
    rules: [{ required: true, message: '请选择短信渠道', trigger: 'change' }],
    props: {
      fitInputWidth: true,
    },
  },
  {
    prop: 'apiTemplateId',
    label: 'API模板ID',
    type: 'input',
    required: true,
    placeholder: '请输入第三方平台的模板ID',
    rules: [
      {
        required: true,
        message: '请输入API模板ID',
        trigger: ['blur', 'input'],
      },
      {
        max: 63,
        message: 'API模板ID长度不能超过63个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'content',
    label: '模板内容',
    type: 'textarea',
    required: true,
    placeholder:
      '请输入模板内容，使用{参数名}作为变量占位符，如：您的验证码是{code}',
    gridCols: 1,
    rules: [
      { required: true, message: '请输入模板内容', trigger: ['blur', 'input'] },
      {
        max: 500,
        message: '模板内容长度不能超过500个字符',
        trigger: ['blur', 'input'],
      },
    ],
    props: {
      rows: 4,
      maxlength: 500,
      showWordLimit: true,
      onBlur: handleContentBlur,
    },
  },
  {
    prop: 'params',
    label: '模板参数',
    slot: 'params',
    gridCols: 1,
  },
  {
    prop: 'status',
    label: '模板状态',
    type: 'switch',
    placeholder: '请选择模板状态',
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
    prop: 'remark',
    label: '备注信息',
    type: 'textarea',
    placeholder: '请输入备注信息',
    gridCols: 1,
    rules: [
      {
        max: 255,
        message: '备注信息长度不能超过255个字符',
        trigger: ['blur', 'input'],
      },
    ],
    props: {
      rows: 3,
      maxlength: 255,
      showWordLimit: true,
    },
  },
]);

// 处理内容输入框失焦事件
const handleContentBlur = async () => {
  await handleContentChange();
};

// 监听模板内容变化，自动提取参数
const handleContentChange = async () => {
  const content = formData.value?.content;
  if (content) {
    try {
      const params = await extractTemplateParams(content);
      extractedParams.value = params || [];
      formRef.value?.setValue('params', params || []);
    } catch (error) {
      console.error('提取模板参数失败:', error);
    }
  } else {
    extractedParams.value = [];
    formRef.value?.setValue('params', []);
  }
};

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
      params: extractedParams.value,
      ...(isEdit.value ? { id: props.editData.id } : {}),
    };

    // 调用API
    await (isEdit.value
      ? updateSmsTemplate(submitData as SmsTemplate)
      : createSmsTemplate(submitData as SmsTemplateCreateParams));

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
    const res = await getSmsTemplate(data.id);
    formRef.value?.setValues(res);
    extractedParams.value = res.params || [];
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
  extractedParams.value = [];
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
    >
      <template #params>
        <div class="w-full">
          <div v-if="extractedParams.length > 0" class="flex flex-wrap gap-2">
            <div
              v-for="param in extractedParams"
              :key="param"
              class="flex items-center gap-1 rounded-md bg-blue-50 px-3 py-1 text-blue-600"
            >
              <Icon name="mdi:code-braces" />
              <span>{{ param }}</span>
            </div>
          </div>
          <div v-else class="text-gray-400">
            在模板内容中使用 {参数名} 格式自动提取参数
          </div>
        </div>
      </template>
    </Form>
  </div>
</template>

