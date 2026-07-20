<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import { computed, nextTick, onMounted, ref, watch } from 'vue';

import { Dialog, Form, IconButton } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { createMailTemplate, updateMailTemplate } from '#/api/mail';
import { getMailAccountList, getAllMailList } from '#/api/mail';

import MailTemplateSendTest from './mail-template-send-test.vue';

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
const accountOptions = ref<any[]>([]);
const testSendDialogVisible = ref(false);
const testSendComponentRef = ref<typeof MailTemplateSendTest>();

// 加载账号列表
const loadAccountList = async () => {
  try {
    const result = await getMailAccountList({
      current: 1,
      size: 1000,
      model: { status: null },
    });
    accountOptions.value = result.records.map((item: any) => ({
      label: item.accountName,
      value: item.id,
    }));
  } catch (error) {
    console.error('加载账号列表失败:', error);
  }
};

// 表单初始数据
const initialFormData = {
  templateCode: '',
  templateName: '',
  templateType: 1,
  subject: '',
  content: '',
  contentType: 'text/html',
  params: '',
  accountId: '',
  accountCode: '',
  status: 1,
  remark: '',
  recordSort: 1,
};

// 表单配置
const formItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'templateCode',
    label: '模板编码',
    type: 'input',
    required: true,
    placeholder: '请输入模板编码（唯一标识）',
    rules: [
      { required: true, message: '请输入模板编码', trigger: ['blur', 'input'] },
      {
        max: 100,
        message: '模板编码长度不能超过100个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'templateName',
    label: '模板名称',
    type: 'input',
    required: true,
    placeholder: '请输入模板名称',
    rules: [
      { required: true, message: '请输入模板名称', trigger: ['blur', 'input'] },
      {
        max: 100,
        message: '模板名称长度不能超过100个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'templateType',
    label: '模板类型',
    type: 'select',
    required: true,
    placeholder: '请选择模板类型',
    options: [
      { label: '通知', value: 1 },
      { label: '验证码', value: 2 },
      { label: '营销', value: 3 },
      { label: '系统', value: 4 },
    ],
    rules: [{ required: true, message: '请选择模板类型', trigger: ['change'] }],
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
    prop: 'subject',
    label: '邮件主题',
    type: 'input',
    gridCols: 1,
    required: true,
    placeholder: '请输入邮件主题，支持${参数名}占位符',
    rules: [
      { required: true, message: '请输入邮件主题', trigger: ['blur', 'input'] },
      {
        max: 255,
        message: '邮件主题长度不能超过255个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'content',
    label: '邮件内容',
    type: 'textarea',
    required: true,
    placeholder: '请输入邮件内容，支持HTML和${参数名}占位符',
    gridCols: 1,
    props: {
      rows: 10,
      maxlength: 5000,
      showWordLimit: true,
    },
    rules: [
      { required: true, message: '请输入邮件内容', trigger: ['blur', 'input'] },
    ],
  },
  {
    prop: 'contentType',
    label: '内容类型',
    type: 'select',
    placeholder: '请选择内容类型',
    options: [
      { label: 'text/html', value: 'text/html' },
      { label: 'text/plain', value: 'text/plain' },
    ],
  },
  {
    prop: 'accountId',
    label: '邮箱渠道',
    type: 'select',
    placeholder: '请选择邮箱渠道（为空则使用默认渠道）',
    options: accountOptions.value,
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

onMounted(() => {
  loadAccountList();
});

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
      await updateMailTemplate({
        ...values,
        id: props.editData.id,
      });
      ElMessage.success('更新成功');
    } else {
      await createMailTemplate(values);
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

// 打开测试发送对话框
const handleOpenTestSend = () => {
  if (!isEdit.value) {
    ElMessage.warning('请先保存模板后再进行测试发送');
    return;
  }
  testSendDialogVisible.value = true;
};

// 处理测试发送
const handleTestSend = async () => {
  const result = await testSendComponentRef.value?.handleSend();
  if (result) {
    testSendDialogVisible.value = false;
  }
};

defineExpose({
  handleSubmit,
});
</script>

<template>
  <div class="mail-template-form">
    <Form
      ref="formRef"
      :items="formItems"
      :disabled="isView"
      :loading="loading"
      :show-actions="false"
      label-width="auto"
      :use-grid="true"
      :grid-cols="2"
      :grid-gutter="20"
    />
    <!-- 测试发送按钮 -->
    <div v-if="isEdit && !isView" class="mt-4 flex justify-end">
      <IconButton type="primary" icon="hx-line-built-in:send-plane-line" @click="handleOpenTestSend">
        测试发送
      </IconButton>
    </div>
    <!-- 测试发送对话框 -->
    <Dialog
      v-model="testSendDialogVisible"
      title="测试发送邮件"
      width="800px"
      :close-on-click-modal="false"
      confirm-text="发送"
      @close="testSendDialogVisible = false"
      @confirm="handleTestSend"
    >
      <MailTemplateSendTest
        v-if="testSendDialogVisible && props.editData?.id"
        ref="testSendComponentRef"
        :template-id="props.editData.id"
      />
    </Dialog>
  </div>
</template>

