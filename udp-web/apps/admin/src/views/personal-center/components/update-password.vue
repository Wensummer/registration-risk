<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import { computed, reactive, ref } from 'vue';

import { Form } from '@udp/component-ui';
import { useUserStore } from '@udp/stores';

import { ElMessage } from 'element-plus';

import { changePassword, validatePassword } from '#/api/account';
import { encryptPassword } from '#/utils';

const formRef = ref();

const submitLoading = ref(false);

const userStore = useUserStore();

const accountInfo = computed(() => userStore.accountInfo);

const formData = computed(() => formRef.value?.getValues());

const formItems = reactive<FormItemConfig[]>([
  {
    prop: 'oldPassword',
    label: '原密码',
    type: 'password',
    required: true,
    rules: [
      { required: true, message: '请输入原密码', trigger: ['blur', 'input'] },
    ],
    props: {
      showPassword: true,
    },
  },
  {
    prop: 'newPassword',
    label: '新密码',
    type: 'password',
    required: true,
    rules: [
      { required: true, message: '请输入新密码', trigger: ['blur'] },
      {
        validator: async (_rule, value, callback) => {
          if (value && value === formData.value?.oldPassword) {
            callback(
              new Error(
                '为了您的账号安全，新密码需与旧密码不同，请更换其他密码尝试。',
              ),
            );
          }
          const res = await validatePassword(encryptPassword(value));
          if (res && (res as string[]).length > 0) {
            callback(new Error((res as string[]).join(';')));
          }
          callback();
        },
        trigger: ['blur'],
      },
    ],
    props: {
      showPassword: true,
    },
  },
  {
    prop: 'confirmPassword',
    label: '确认新密码',
    type: 'password',
    required: true,
    rules: [
      {
        required: true,
        message: '请再次输入新密码',
        trigger: ['blur', 'input'],
      },
      {
        validator: (_rule, value, callback) => {
          if (value && value !== formData.value?.newPassword) {
            callback(new Error('两次输入的新密码不一致，请重新输入'));
          }
          callback();
        },
      },
    ],
    props: {
      showPassword: true,
    },
  },
]);

const handleSubmit = async (values: any) => {
  try {
    // 先进行表单验证，如果验证失败会抛出错误
    const valid = await formRef.value.validate();
    if (!valid) return;

    // 验证通过后，再次检查必填字段，防止空值提交
    if (!values.oldPassword || !values.newPassword || !values.confirmPassword) {
      ElMessage.warning('请完整填写所有密码字段');
      return;
    }

    // 检查新密码和确认密码是否一致
    if (values.newPassword !== values.confirmPassword) {
      ElMessage.warning('两次输入的新密码不一致，请重新输入');
      return;
    }

    // 检查新密码是否与原密码相同
    if (values.newPassword === values.oldPassword) {
      ElMessage.warning('为了您的账号安全，新密码需与旧密码不同，请更换其他密码尝试。');
      return;
    }

    submitLoading.value = true;
    // 调用后台接口修改密码
    await changePassword({
      accountId: accountInfo.value!.id || 0, // 优先使用props中的accountInfo
      loginCode: accountInfo.value?.loginCode || '', // 优先使用props中的accountInfo
      oldPassword: encryptPassword(values.oldPassword), // 原密码
      password: encryptPassword(values.newPassword), // 新密码
    });
    ElMessage.success('密码修改成功！');
    // 重置表单
    formRef.value.resetFields();
  } catch (error: any) {
    console.log(error);
  } finally {
    submitLoading.value = false;
  }
};
</script>

<template>
  <ContentCard title="修改密码">
    <Form
      ref="formRef"
      class="update-password-form w-full max-w-[439px] pt-3"
      :items="formItems"
      label-width="auto"
      label-position="top"
      :show-reset-button="false"
      submit-button-text="保存"
      :submit-loading="submitLoading"
      @submit="handleSubmit"
    />
  </ContentCard>
</template>

<style lang="scss" scoped>
.update-password-form {
  :deep(.el-form-item__error) {
    height: 26px;
    overflow-y: auto;
  }

  :deep(.el-form-item) {
    margin-bottom: 25px;
  }
}
</style>
