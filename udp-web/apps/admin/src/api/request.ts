/**
 * 该文件可自行根据业务逻辑进行调整
 */
import type { RequestClientOptions } from '@udp/request';

import { useAppConfig } from '@udp/hooks';
import { preferences } from '@udp/preferences';
import {
  authenticateResponseInterceptor,
  decryptSm2,
  defaultResponseInterceptor,
  encryptSm2,
  errorMessageResponseInterceptor,
  RequestClient,
} from '@udp/request';
import { useAccessStore, useSystemStore } from '@udp/stores';

import { ElMessage } from 'element-plus';

import { useAuthStore } from '#/store';

import { refreshTokenApi } from './login';

const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD);

// fjl modify
// 环境判断
const env = (window as any)['$env'] ? (window as any)['$env'] : import.meta.env.MODE;

// 运营平台服务 (yygl)
const origin = typeof window !== 'undefined' ? window.location.origin : '';
export const baseUrlUseCenter =
  env === 'development'
    ? `${import.meta.env.VITE_SUB_APP_BASE_URL}/micro-service/udp-admin`
    : `${origin}/micro-service/udp-admin`;

export const baseUrlComponent =
  env === 'development'
    ? `${import.meta.env.VITE_SUB_APP_BASE_URL}/micro-service/yg-component`
    : `${origin}/micro-service/yg-component`;

// 附件地址 (filehub → yg-component)
export const baseUrlFile =
  env === 'development'
    ? `${import.meta.env.VITE_SUB_APP_BASE_URL}/micro-service/yg-component`
    : `${origin}/micro-service/yg-component`;

function createRequestClient(baseURL: string, options?: RequestClientOptions) {
  const client = new RequestClient({
    ...options,
    baseURL,
  });

  /**
   * 重新认证逻辑
   */
  async function doReAuthenticate() {
    console.warn('Access token or refresh token is invalid or expired. ');
    const accessStore = useAccessStore();
    const authStore = useAuthStore();
    accessStore.setAccessToken(null);
    if (
      preferences.app.loginExpiredMode === 'modal' &&
      accessStore.isAccessChecked
    ) {
      accessStore.setLoginExpired(true);
    } else {
      await authStore.logout(true, true);
    }
  }

  /**
   * 刷新token逻辑
   */
  async function doRefreshToken() {
    const accessStore = useAccessStore();
    const resp = await refreshTokenApi();
    const newToken = resp.data;
    accessStore.setAccessToken(newToken);
    return newToken;
  }

  function formatToken(token: null | string) {
    // return token ? `Bearer ${token}` : null;
    return token || null;
  }

  function dataFormat(str: string) {
    try {
      const decrypResult = decryptSm2(str);
      if (decrypResult) {
        return JSON.parse(decrypResult);
      }
      return null;
    } catch (error) {
      console.log(error);
    }
  }

  function stringToBytes(str) {
    return new TextEncoder().encode(str);
  }

  // 请求头处理
  client.addRequestInterceptor({
    fulfilled: async (config) => {
      const systemStore = useSystemStore();
      const accessStore = useAccessStore();
      config.headers.Satoken = formatToken(accessStore.accessToken);
      config.headers['Accept-Language'] = preferences.app.locale;
      // 链路加密
      if (
        systemStore.openLinkEncrypt &&
        config.data?.responseReturn !== 'body' &&
        config.headers['Content-Type']?.toString().includes('application/json')
      ) {
        config.headers['IS-ENCRYPT'] = 1;
        if (config.data) {
          console.log(`${config.url}加密前的数据`, config.data);
          config.data = encryptSm2(stringToBytes(JSON.stringify(config.data)));
          console.log(`${config.url}加密后的数据`, config.data);
        }
      }
      return config;
    },
  });

  // 处理返回的响应数据格式
  client.addResponseInterceptor({
    fulfilled: (response) => {
      const systemStore = useSystemStore();
      systemStore.setOpenLinkEncrypt(+response.headers['is-encrypt'] === 1);
      if (
        systemStore.openLinkEncrypt &&
        response.config.responseReturn !== 'body'
      ) {
        // 链路加密
        response.data = dataFormat(response.data);
        console.log(`${response.config.url}解密后的数据(成功)`, response.data); // 解密后的数据
      }
      // fjl modify
      const { fulfilled } = defaultResponseInterceptor({
        codeField: 'code',
        dataField: (data) => data['data'] || data,
        successCode: (code) => code === 0 || code === 200 || code === undefined,
      }) as { fulfilled: any };
      return fulfilled(response);
    },
  });

  // token过期的处理
  client.addResponseInterceptor(
    authenticateResponseInterceptor({
      client,
      doReAuthenticate,
      doRefreshToken,
      enableRefreshToken: preferences.app.enableRefreshToken,
      formatToken,
    }),
  );

  // 通用的错误处理,如果没有进入上面的错误处理逻辑，就会进入这里
  client.addResponseInterceptor({
    rejected: (error) => {
      const systemStore = useSystemStore();
      systemStore.setOpenLinkEncrypt(
        +error?.response?.headers['is-encrypt'] === 1,
      );
      if (
        systemStore.openLinkEncrypt &&
        error?.response?.data &&
        typeof error?.response?.data === 'string'
      ) {
        // 链路加密
        error.response.data = dataFormat(error.response.data);
        console.log(
          `${error.config.url}解密后的数据(失败)`,
          error.response.data,
        ); // 解密后的数据
      }
      const { rejected } = errorMessageResponseInterceptor(
        (msg: string, error) => {
          // 这里可以根据业务进行定制,你可以拿到 error 内的信息进行定制化处理，根据不同的 code 做不同的提示，而不是直接使用 message.error 提示 msg
          // 当前mock接口返回的错误字段是 error 或者 message
          const responseData = error?.response?.data ?? {};
          const errorMessage = responseData?.message ?? '';
          // 如果没有错误信息，则会根据状态码进行提示
          ElMessage.error(errorMessage || msg);
        },
      ) as { rejected: any };
      return rejected(error);
    },
  });

  return client;
}

export const requestClient = createRequestClient(apiURL, {
  responseReturn: 'data',
  timeout: 30_000,
});

export const baseRequestClient = createRequestClient(apiURL, {
  responseReturn: 'raw',
  timeout: 30_000,
});

// fjl modify
// 附件服务客户端 (yg-component)
export const requestFile = createRequestClient(baseUrlFile, {
  responseReturn: 'data',
  timeout: 30_000,
});

// 运营平台服务客户端 (yygl)
export const requestYygl = createRequestClient(baseUrlUseCenter, {
  responseReturn: 'data',
  timeout: 30_000,
});

export const requestUserCenter = createRequestClient(baseUrlUseCenter, {
  responseReturn: 'data',
  timeout: 30_000,
});
