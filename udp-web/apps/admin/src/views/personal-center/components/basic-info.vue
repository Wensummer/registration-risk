<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import type { Account } from '#/api/account/types';

import { computed, ref, watchEffect } from 'vue';

import { Form, Icon } from '@udp/component-ui';
import { useUserStore } from '@udp/stores';

import { ElMessage } from 'element-plus';

import { updateMySelfAccount } from '#/api/account';
import { updateMySelfUser } from '#/api/user';
import { ContentCard } from '#/components/content-card';
import { useAuthStore } from '#/store';

const props = defineProps<{
  accountInfo: Account;
}>();

const userStore = useUserStore();
const authStore = useAuthStore();

const userInfo = computed(() => userStore.userInfo);

const isEdit = ref(false);

const loading = ref(false);

const initFormValues = ref({});

// 表单引用
const formRef = ref();

watchEffect(() => {
  initFormValues.value = {
    nickname: props.accountInfo?.nickname || '',
    gender: userInfo.value?.gender || 1,
    idnum: userInfo.value?.idnum || '',
    addr: userInfo.value?.addr || '',
    emergencyCall: userInfo.value?.emergencyCall || '',
    remark: userInfo.value?.remark || '',
    loginCode: props.accountInfo?.loginCode || '',
    mobile: userInfo.value?.mobile || '',
    status: props.accountInfo?.status || 1,
    type: props.accountInfo?.type || 2,
  };
  console.log(555_555, initFormValues.value);
  formRef.value?.setValues(initFormValues.value);
});

// 表单配置
const formItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'loginCode',
    label: '账号',
    type: 'input',
    placeholder: '请输入账号',
    props: {
      disabled: true,
    },
  },
  {
    prop: 'nickname',
    label: '昵称',
    type: 'input',
    placeholder: '请输入昵称',
    required: isEdit.value,
    props: {
      disabled: !isEdit.value,
    },
    rules: [
      { required: true, message: '请输入账号昵称', trigger: ['blur', 'input'] },
      {
        min: 2,
        max: 20,
        message: '账号昵称长度应在 2-20 个字符',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'mobile',
    label: '手机号',
    type: 'input',
    placeholder: '请输入手机号',
    mask: {
      type: 'phone', // 或省略，默认为 phone
    },
    props: {
      disabled: true,
    },
  },
  {
    prop: 'gender',
    label: '性别',
    type: 'select',
    placeholder: '请选择性别',
    required: isEdit.value,
    options: [
      {
        label: '男',
        value: 1,
      },
      {
        label: '女',
        value: 2,
      },
    ],
    props: {
      disabled: !isEdit.value,
    },
    rules: [{ required: true, message: '请选择性别', trigger: ['change'] }],
  },
  {
    prop: 'idnum',
    label: '身份证号',
    type: 'input',
    placeholder: '请输入身份证号',
    mask: {
      type: 'idCard', // 或省略，默认为 idCard
    },
    props: {
      disabled: !isEdit.value,
    },
  },
  {
    prop: 'addr',
    label: '家庭地址',
    type: 'input',
    placeholder: '请输入家庭地址',
    props: {
      disabled: !isEdit.value,
    },
  },
  {
    prop: 'emergencyCall',
    label: '紧急联系电话',
    type: 'input',
    placeholder: '请输入紧急联系电话',
    props: {
      disabled: !isEdit.value,
    },
  },
  {
    prop: 'status',
    label: '账号状态',
    type: 'select',
    placeholder: '请选择账号状态',
    props: {
      disabled: true,
    },
    options: [
      {
        label: '正常',
        value: 1,
      },
      {
        label: '禁用',
        value: 0,
      },
    ],
  },
  {
    prop: 'type',
    label: '账号类型',
    type: 'select',
    placeholder: '请选择账号类型',
    props: {
      disabled: true,
    },
    options: [
      {
        label: '超管',
        value: 1,
      },
      {
        label: '租户超管',
        value: 1,
      },
      {
        label: '普通账号',
        value: 2,
      },
    ],
  },
  {
    prop: 'remark',
    label: '备注',
    type: 'textarea',
    placeholder: '请输入备注',
    gridCols: 1,
    props: {
      showWordLimit: true,
      disabled: !isEdit.value,
      rows: isEdit.value ? 2 : 1,
      maxlength: 100,
    },
  },
]);

// 账户统计卡片区域示例
const statCards = computed(() => [
  {
    label: '注册时间',
    value: props.accountInfo?.createTime ?? '-',
    imgIndex: 1,
  },
  {
    label: '最后登录时间',
    value: props.accountInfo?.createTime ?? '-',
    imgIndex: 2,
  },
  {
    label: '拓展时间信息',
    value: props.accountInfo?.createTime ?? '-',
    imgIndex: 3,
  },
]);

const handleCancel = () => {
  formRef.value?.handleReset();
  isEdit.value = false;
};

const handleSave = async () => {
  try {
    if (!(await formRef.value?.validate())) return;
    loading.value = true;
    const formData = formRef.value?.getValues();
    const userParams = {
      ...userInfo.value,
      ...formData,
    };
    const accoundParams = {
      ...props.accountInfo,
      ...formData,
    };
    await Promise.all([
      updateMySelfUser(userParams),
      updateMySelfAccount(accoundParams),
    ]);
    ElMessage.success('保存成功');
    // 更新用户信息、更新账号信息
    await Promise.all([
      authStore.fetchUserInfo(),
      authStore.fetchAccountInfo(),
    ]);
    handleCancel();
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <ContentCard title="基本信息">
    <template #title-right>
      <el-button v-show="!isEdit" type="primary" @click="isEdit = true">
        <Icon name="ant-design:edit-outlined" class="mr-2" />
        编辑资料
      </el-button>
      <div v-show="isEdit">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </div>
    </template>
    <div class="w-full">
      <Form
        ref="formRef"
        :items="formItems"
        :initial-values="initFormValues"
        label-position="top"
        :use-grid="true"
        :grid-cols="3"
        :grid-gutter="24"
        :show-actions="false"
      />

      <!-- 账户统计卡片 -->
      <div class="mt-4">
        <div
          class="border-border text-card-foreground mb-4 border-b pb-4 text-base font-semibold"
        >
          账户统计
        </div>
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="item in statCards"
            :key="item.label"
            class="bg-primary-100 group flex items-center gap-4 rounded-lg p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg dark:bg-gray-800"
          >
            <img
              v-if="item.imgIndex === 1"
              src="../../../assets/imgs/basic-time-1.png"
              alt=""
              class="h-[40px] w-[40px]"
            />
            <img
              v-if="item.imgIndex === 2"
              src="../../../assets/imgs/basic-time-2.png"
              alt=""
              class="h-[40px] w-[40px]"
            />
            <img
              v-if="item.imgIndex === 3"
              src="../../../assets/imgs/basic-time-3.png"
              alt=""
              class="h-[40px] w-[40px]"
            />
            <div class="min-w-0 flex-1">
              <div class="text-muted-foreground text-xs">
                {{ item.label }}
              </div>
              <div class="text-card-foreground text-base font-medium">
                {{ item.value }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </ContentCard>
</template>
