<script lang="ts" setup>
import type { VbenFormSchema } from '@udp/common-ui';
import type { Recordable } from '@udp/types';

import { computed, markRaw, ref } from 'vue';

import {
  AuthenticationLogin,
  AuthenticationLoginSelectTenant,
  SliderCaptcha,
  z,
} from '@udp/common-ui';
import { $t } from '@udp/locales';

import { login } from '#/api/login';
import { useAuthStore } from '#/store';

defineOptions({ name: 'Login' });

const step = ref(1);

// 获取认证状态管理store
const authStore = useAuthStore();

// 登录表单配置
const formSchema = computed((): VbenFormSchema[] => {
  return [
    {
      // 用户名输入框
      component: 'VbenInput',
      componentProps: {
        placeholder: $t('authentication.usernameTip'),
      },
      fieldName: 'loginCode',
      label: $t('authentication.username'),
      rules: z.string().min(1, { message: $t('authentication.usernameTip') }),
    },
    {
      // 密码输入框
      component: 'VbenInputPassword',
      componentProps: {
        placeholder: $t('authentication.password'),
      },
      fieldName: 'password',
      label: $t('authentication.password'),
      rules: z.string().min(1, { message: $t('authentication.passwordTip') }),
    },
    {
      // 滑块验证码组件，用于防止机器人登录
      component: markRaw(SliderCaptcha),
      fieldName: 'captcha',
      rules: z.boolean().refine((value) => value, {
        message: $t('authentication.verifyRequiredTip'),
      }),
    },
  ];
});

const tenantList = ref<any[]>([]);

async function handleSubmit(params: Recordable<any>) {
  try {
    authStore.setLoginLoading(true);
    const res = await login({
      loginCode: params.loginCode,
      password: params.password,
    });
    authStore.authLogin(res);
  } finally {
    authStore.setLoginLoading(false);
  }
}

// 多租户（未使用）
async function handleTenantClick(_item: any) {
  try {
    authStore.setLoginLoading(true);
  } finally {
    authStore.setLoginLoading(false);
  }
}
</script>

<template>
  <!-- 使用认证登录组件，传入表单配置和加载状态，处理提交事件 -->
  <AuthenticationLogin
    v-if="step === 1"
    :form-schema="formSchema"
    :loading="authStore.loginLoading"
    :show-code-login="false"
    :show-forget-password="false"
    :show-qrcode-login="false"
    :show-register="false"
    :show-third-party-login="false"
    :show-remember-me="false"
    @submit="handleSubmit"
  />
  <AuthenticationLoginSelectTenant
    v-else
    :tenant-list="tenantList"
    :loading="authStore.loginLoading"
    @submit="handleTenantClick"
    @go-back="step = 1"
  />
</template>
