import type { AccountInfo, UserInfo } from '@udp/types';

import { list } from '#/api/sys-config';

import type { LoginResponse } from '#/api/login/types';

import { ref } from 'vue';

import { LOGIN_PATH } from '@udp/constants';
import {
  clearPreferencesCache,
  preferences,
  resetPreferences,
} from '@udp/preferences';
import { resetAllStores, useAccessStore, useUserStore } from '@udp/stores';
import { router } from '#/router';

import { ElNotification } from 'element-plus';
import { defineStore } from 'pinia';

import { getAccountAvatar } from '#/api/account';
import { logoutApi } from '#/api/login';
import { getCurrentAccount, getCurrentUser, getCurrentUserDetail } from '#/api/personal-center';
import { $t } from '#/locales';

import { useWebSocketStore } from './websocket';

import { syncConfigToStorage } from '#/utils/config-sync';

// fjl modify
/**
 * 获取用户详情并存储到 localStorage
 */
const getUserInfoFn = async () => {
  try {
    const userRes = await getCurrentUserDetail();
    console.log('userDetail', userRes);
    if (userRes.code === 0) {
      localStorage.setItem('userInfo', JSON.stringify(userRes.data));
    }
  } catch (error) {
    console.error('获取用户详情失败:', error);
  }
};

/**
 * 获取通用配置
 */
const getCommonConfigTypeFn = async () => {
  try {
    const res = await list({ configType: 'common' });
    if (!res) return;
    const configList = Array.isArray(res) ? res : res.data;
    if (!configList) return;

    syncConfigToStorage(configList);
  } catch (error) {
    console.error('获取通用配置失败:', error);
  }
};

/**
 * 获取系统配置
 */
const getSettingFn = async () => {
  getUserInfoFn();
  getCommonConfigTypeFn();
};

export const useAuthStore = defineStore('auth', () => {
  const accessStore = useAccessStore();
  const userStore = useUserStore();
  const websocketStore = useWebSocketStore();

  const loginLoading = ref(false);

  /**
   * 异步处理登录操作
   * Asynchronously handle the login process
   * @param params 登录表单数据
   */
  async function authLogin(
    data: LoginResponse,
    onSuccess?: () => Promise<void> | void,
  ) {
    // 异步处理用户登录操作并获取 accessToken
    const userInfo: null | UserInfo = null;
    try {
      loginLoading.value = true;

      // 将 accessToken 存储到 accessStore 中
      accessStore.setAccessToken(data.tokenValue);
      accessStore.setLoginId(data.loginId);

      // 获取用户、账号信息并存储到 accessStore 中
      const [accountInfo, userInfo] = await Promise.all([
        fetchAccountInfo(),
        fetchUserInfo(),
      ]);

      userStore.setAccountInfo(accountInfo);
      userStore.setUserInfo(userInfo);

      // 获取配置项
      getSettingFn();

      console.log('开始连接ws');
      // 登录成功后建立WebSocket连接
      try {
        // fjl modify
        const wsUrl = websocketStore.getWebSocketUrl();
        await websocketStore.connect(wsUrl);
        console.log('WebSocket连接建立成功');
      } catch (error) {
        console.error('WebSocket连接建立失败:', error);
        // WebSocket连接失败不影响登录流程
      }

      if (accessStore.loginExpired) {
        accessStore.setLoginExpired(false);
      } else {
        console.log('router', router)
        // fjl modify
        onSuccess
          ? await onSuccess?.()
          : await router.push('/navHome');
      }

      if (accountInfo?.nickname) {
        ElNotification({
          message: `${$t('authentication.loginSuccessDesc')}:${accountInfo?.nickname}`,
          title: $t('authentication.loginSuccess'),
          type: 'success',
        });
      }
    } catch (error) {
      console.error('登录失败==========', error);
    } finally {
      loginLoading.value = false;
    }

    return {
      userInfo,
    };
  }

  async function logout(redirect: boolean = true, is401: boolean = false) {
    try {
      websocketStore.disconnect();
      if (!is401) {
        await logoutApi();
      }

      resetPreferences();
      clearPreferencesCache();

      //
      //     // 断开WebSocket连接
      //     console.log('WebSocket连接已断开');
      //
      resetAllStores();
      accessStore.setLoginExpired(false);
      // fjl modify
      // 清除子应用残留的 token
      localStorage.removeItem('zhdd-token');
      localStorage.removeItem('accessToken'); // fjl modify

      // 回登录页，不再携带redirect参数，登录后固定跳转/screen
      await router.replace({
        path: LOGIN_PATH,
        query: {},
      });
    } catch {
      // 不做任何处理
    }
  }

  async function fetchUserInfo() {
    let userInfo: null | UserInfo = null;
    userInfo = await getCurrentUser();
    userStore.setUserInfo(userInfo);
    return userInfo;
  }

  async function fetchAccountInfo() {
    let accountInfo: AccountInfo | null = null;
    accountInfo = await getCurrentAccount();
    const avatar = await getAccountAvatar(accountInfo?.id ?? '');
    accountInfo && (accountInfo.avatar = avatar);
    userStore.setAccountInfo(accountInfo);
    return accountInfo;
  }

  function $reset() {
    loginLoading.value = false;
  }

  function setLoginLoading(loading: boolean) {
    loginLoading.value = loading;
  }

  return {
    $reset,
    authLogin,
    fetchUserInfo,
    fetchAccountInfo,
    loginLoading,
    setLoginLoading,
    logout,
  };
});
