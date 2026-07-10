<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import type { OAuth, OAuthCreateParams } from '#/api/interface-oauth/types';

import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';

import { Dialog, Form } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import {
  createOAuthApplication,
  getAppSecret,
  getOAuthApplicationById,
  updateOAuthApplication,
} from '#/api/interface-oauth';

import InterfaceTable from './components/interface-table.vue';
import UserTable from './components/user-table.vue';
import VerifySignatureDescription from './components/verify-signature-description.vue';

const props = defineProps<{
  editData?: null | OAuth;
  isView?: boolean;
}>();

// 组件状态
const isEdit = computed(() => !!props.editData?.id);
const loading = ref(false);
const formRef = ref();

// 表单数据
const formData = reactive<OAuth | OAuthCreateParams>({
  appId: '',
  appName: '',
  appSecret: '',
  dataInterfaceIds: [],
  description: '',
  verifySignature: 0,
  blackList: '',
  whiteList: '',
  usefulLife: null,
  sort: 1,
  status: 1,
});

// 表单配置
const formItems = ref<FormItemConfig[]>([
  {
    prop: 'appId',
    label: '应用ID',
    type: 'input',
    required: true,
    placeholder: '请输入应用ID',
    props: {
      disabled: isEdit.value,
    },
    rules: [
      { required: true, message: '请输入应用ID', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 50,
        message: '应用ID长度应在 2-50 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'appName',
    label: '应用名称',
    type: 'input',
    required: true,
    placeholder: '请输入应用名称',
    rules: [
      { required: true, message: '请输入应用名称', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 50,
        message: '应用名称长度应在 2-50 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'appSecret',
    label: '应用密钥',
    type: 'password',
    required: true,
    placeholder: '请输入应用密钥',
    rules: [
      { required: true, message: '请输入应用密钥', trigger: ['blur', 'input'] },
    ],
    slot: 'appSecret',
  },
  // {
  //   prop: 'verifySignature',
  //   label: '验证签名',
  //   type: 'switch',
  //   props: {
  //     activeValue: 1,
  //     inactiveValue: 0,
  //   },
  //   slot: 'verifySignature',
  // },
  {
    prop: 'whiteList',
    label: '白名单',
    type: 'textarea',
    placeholder: '请输入白名单IP，多个IP用逗号分隔',
    props: {
      rows: 3,
    },
  },
  {
    prop: 'usefulLife',
    label: '有效期',
    type: 'date',
    placeholder: '请选择有效期',
    props: {
      valueFormat: 'YYYY-MM-DD',
      format: 'YYYY-MM-DD',
    },
  },
  {
    prop: 'sort',
    label: '排序',
    type: 'number',
    props: {
      min: 1,
      max: 999_999,
    },
  },
  {
    prop: 'status',
    label: '状态',
    type: 'switch',
    props: {
      activeValue: 1,
      inactiveValue: 0,
    },
  },
  {
    prop: 'description',
    label: '描述',
    type: 'textarea',
    placeholder: '请输入描述信息',
    props: {
      rows: 3,
      showWordLimit: true,
      maxlength: 100,
    },
  },
]);

const handleGetAppSecret = async (setValue: (value: any) => void) => {
  try {
    const key = await getAppSecret();
    setValue(key);

    await nextTick();

    if (typeof formRef.value?.clearValidate === 'function') {
      formRef.value?.clearValidate(['appSecret']);
    }

    if (typeof formRef.value?.validateField === 'function') {
      formRef.value?.validateField('appSecret');
    }
  } catch (error) {
    console.error('获取应用密钥失败:', error);
  }
};

const showVerifySignatureDesc = ref(false);

const handleSubmit = async () => {
  try {
    loading.value = true;

    // 表单验证
    const valid = await formRef.value?.validate();
    if (!valid) return false;

    const formValues = formRef.value?.getValues();

    console.log(222, formValues);
    // 提交数据
    const submitData = { ...formValues };

    // 根据是否为编辑模式调用不同的API
    await (isEdit.value
      ? updateOAuthApplication({
          ...submitData,
          id: props.editData?.id as string,
        })
      : createOAuthApplication(submitData));

    ElMessage.success(isEdit.value ? '更新成功!' : '创建成功!');
    return true;
  } catch (error) {
    console.error('提交失败:', error);
    return false;
  } finally {
    loading.value = false;
  }
};

// 详情 - 当前展示的tab
const currentTab = ref<'interface' | 'user'>('interface');

const setComponent = computed(() => {
  if (currentTab.value === 'interface') {
    return InterfaceTable;
  }
  return UserTable;
});

// 初始化表单数据
const initFormData = async (data?: null | OAuth) => {
  if (data?.id) {
    try {
      const res = await getOAuthApplicationById(data.id);
      nextTick(() => {
        formRef.value?.setValues({
          appId: res.appId || '',
          appName: res.appName || '',
          appSecret: res.appSecret || '',
          dataInterfaceIds: res.dataInterfaceIds || [],
          description: res.description || '',
          verifySignature: 0,
          blackList: res.blackList || '',
          whiteList: res.whiteList || '',
          usefulLife: res.usefulLife || null,
          sort: res.sort ?? 1,
          status: res.status ?? 1,
        });
      });
    } catch (error) {
      console.error('初始化表单数据失败:', error);
    }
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

// 生命周期
onMounted(() => {
  // 初始化数据已在watch中处理
});

defineExpose({
  handleSubmit,
  initFormData,
});
</script>

<template>
  <div class="h-full w-full overflow-y-auto">
    <Form
      ref="formRef"
      :disabled="isView"
      :items="formItems"
      :initial-values="formData"
      :show-actions="false"
      label-width="auto"
      @submit="handleSubmit"
    >
      <!-- 可以在这里添加自定义插槽 -->
      <template #appSecret="{ model, setValue }">
        <el-input
          :model-value="model.appSecret"
          type="password"
          :show-password="true"
          placeholder="请输入"
          readonly
        >
          <template #append>
            <el-button @click="handleGetAppSecret(setValue)">
              获取密钥
            </el-button>
          </template>
        </el-input>
      </template>
    </Form>
    <div v-if="isView" class="w-full">
      <div
        class="relative flex h-[40px] w-full items-center border-b border-gray-200"
      >
        <div
          class="h-full flex-1 cursor-pointer text-center leading-[40px]"
          :class="{
            'text-primary': currentTab === 'interface',
          }"
          @click="currentTab = 'interface'"
        >
          接口集合
        </div>
        <div
          class="h-full flex-1 cursor-pointer text-center leading-[40px]"
          :class="{
            'text-primary': currentTab === 'user',
          }"
          @click="currentTab = 'user'"
        >
          用户集合
        </div>
        <div
          class="absolute bottom-0 left-0 w-[50%] transition-all duration-300"
          :class="{
            'left-1/2': currentTab === 'user',
          }"
        >
          <div class="border-primary mx-auto w-10 border-b-2"></div>
        </div>
      </div>
      <component
        :is="setComponent"
        :id="editData?.id || ''"
        :interface-ids="editData?.dataInterfaceIds || []"
      />
    </div>
    <Dialog
      v-model="showVerifySignatureDesc"
      title="验证签名使用说明"
      type="page"
      top="10vh"
      body-class="h-[70vh] overflow-y-auto overflow-x-hidden"
      :show-confirm-button="false"
      @cancel="showVerifySignatureDesc = false"
    >
      <VerifySignatureDescription />
    </Dialog>
  </div>
</template>

