<script setup lang="ts">
import type { FormItemConfig, FormOption } from '@udp/component-ui';

import type { User } from '#/api/user/types';

import { onMounted, reactive, ref } from 'vue';

import { Form } from '@udp/component-ui';

import { ElMessage } from 'element-plus';

import { queryAccountList } from '#/api/account';
import { getUserListAll, workTransfer } from '#/api/user';

const props = defineProps<{
  user: null | User;
}>();

const formRef = ref();

const accountList = ref<FormOption[]>([]);
const userList = ref<FormOption[]>([]);

const items = reactive<FormItemConfig[]>([
  {
    label: '交接人',
    prop: 'name',
    type: 'input',
    props: {
      disabled: true,
    },
  },
  {
    label: '移交账号',
    prop: 'accountIds',
    type: 'select-v2',
    required: true,
    options: accountList,
    props: {
      multiple: true,
      filterable: true,
    },
    rules: [{ required: true, message: '请选择移交账号' }],
  },
  {
    label: '工作交接人',
    prop: 'targetUserId',
    type: 'select-v2',
    required: true,
    options: userList,
    rules: [{ required: true, message: '请选择工作交接人' }],
    props: {
      filterable: true,
    },
  },
]);

// 查询当前用户的账号列表
const getAccountList = async () => {
  try {
    const res = await queryAccountList({ userId: props.user!.id });
    accountList.value =
      res?.map((item) => ({
        label: item.loginCode,
        value: item.id,
      })) || [];
  } catch (error) {
    console.error(error);
  }
};

// 查询所有用户列表
const getUserList = async () => {
  try {
    const res = await getUserListAll();
    userList.value =
      res
        ?.filter((item) => item.id !== props.user!.id)
        ?.map((item) => ({
          label: item.name,
          value: item.id,
        })) || [];
  } catch (error) {
    console.error(error);
  }
};

onMounted(() => {
  if (props.user?.id) {
    formRef.value.setValue('name', props.user.name);
    getAccountList();
    getUserList();
  }
});

const handleSubmit = async () => {
  try {
    const valid = await formRef.value.validate();
    if (!valid) return;
    const values = formRef.value.getValues();
    await workTransfer({
      accountIds: values.accountIds,
      targetUserId: values.targetUserId,
    });
    ElMessage.success('提交成功');
    return true;
  } catch (error) {
    console.error(error);
    return false;
  }
};

defineExpose({
  handleSubmit,
});
</script>

<template>
  <Form
    ref="formRef"
    :items="items"
    :show-actions="false"
    label-position="top"
  />
</template>

