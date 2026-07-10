<script setup lang="ts">
import type { FormItemConfig } from '@udp/component-ui';

import { computed, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Form } from '@udp/component-ui';

import { Back } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

import { changePassword, validatePassword } from '#/api/account';
import { encryptPassword } from '#/utils';

defineProps<{
  currentLayout: string;
}>();

const router = useRouter();

const { query } = useRoute();

const formRef = ref();

const submitLoading = ref(false);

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
      { required: true, message: '请输入新密码', trigger: ['blur', 'input'] },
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
    await formRef.value.validate();
    submitLoading.value = true;
    // 调用后台接口修改密码
    await changePassword({
      // accountId: props.accountInfo!.id || 0, // 优先使用props中的accountInfo
      loginCode: (query?.loginCode as string) || '', // 优先使用props中的accountInfo
      oldPassword: encryptPassword(values.oldPassword), // 原密码
      password: encryptPassword(values.newPassword), // 新密码
    });
    ElMessage.success('密码修改成功！');
    handleBack();
    // 重置表单
    formRef.value.resetFields();
  } catch (error: any) {
    // 根据错误码提供具体的错误提示
    if (error?.code !== 0) {
      // 清空原密码输入框
      formRef.value.setValue('oldPassword', '');
    } else if (error?.msg) {
      ElMessage.error(error.msg);
    } else if (error instanceof Error) {
      ElMessage.error(error.message || '密码修改失败');
    } else {
      ElMessage.error('密码修改失败，请稍后重试');
    }
  } finally {
    submitLoading.value = false;
  }
};

const handleBack = () => {
  router.push('/auth/login');
};
</script>

<template>
  <div
    class="z-10000 flex h-full w-full flex-col justify-center"
    :class="{
      'items-center': currentLayout === 'center',
      'items-start': currentLayout !== 'center',
    }"
  >
    <el-button
      class="absolute"
      :class="{
        'left-[50px] top-[50px]': currentLayout === 'center',
        'left-[40px] top-[20px]': currentLayout !== 'center',
      }"
      type="info"
      link
      @click="handleBack"
    >
      <el-icon class="mr-2"><Back /></el-icon>
      返回登录
    </el-button>
    <div class="text-foreground mb-3 text-2xl font-medium">修改密码</div>
    <div class="text-muted-foreground mb-[40px] text-sm font-medium">
      您的密码存在一定风险，需更新密码后才能继续登录。
    </div>
    <Form
      ref="formRef"
      class="update-pasword-form w-full"
      :items="formItems"
      label-width="auto"
      size="large"
      label-position="top"
      :show-reset-button="false"
      submit-button-text="保存"
      :submit-loading="submitLoading"
      @submit="handleSubmit"
    />
  </div>
</template>

<style scoped lang="scss">
/* 自定义登录表单样式 */
.update-pasword-form :deep(.form-actions) {
  margin-top: 16px;
}

.update-pasword-form :deep(.form-actions .el-button) {
  width: 100% !important;
}
</style>
