import type { RequestClientOptions } from '@udp/request';

import { preferences } from '@udp/preferences';
import {
  authenticateResponseInterceptor,
  defaultResponseInterceptor,
  errorMessageResponseInterceptor,
  RequestClient,
} from '@udp/request';

import { ElMessage } from 'element-plus';

function createRequestClient(
  baseURL: string,
  options?: RequestClientOptions,
): RequestClient {
  const client = new RequestClient({
    ...options,
    baseURL,
  });

  async function doReAuthenticate(): Promise<void> {
    ElMessage.error('登录已过期，请重新登录');
    window.$wujie?.bus?.$emit('sub-app-401', {});
  }

  async function doRefreshToken(): Promise<string> {
    return '';
  }

  function formatToken(token: null | string): null | string {
    return token || null;
  }

  client.addRequestInterceptor({
    fulfilled: async (config) => {
      config.headers.Satoken = localStorage.getItem('sub-app-token');
      config.headers['Accept-Language'] = preferences.app.locale;
      return config;
    },
  });

  client.addResponseInterceptor(
    defaultResponseInterceptor({
      codeField: 'code',
      dataField: 'data',
      successCode: (code: unknown) => code === 0 || code === 200,
    }),
  );

  client.addResponseInterceptor(
    authenticateResponseInterceptor({
      client,
      doReAuthenticate,
      doRefreshToken,
      enableRefreshToken: preferences.app.enableRefreshToken,
      formatToken,
    }),
  );

  client.addResponseInterceptor(
    errorMessageResponseInterceptor((message: string, error) => {
      const responseData = error?.response?.data;
      const responseMessage =
        responseData && typeof responseData === 'object'
          ? Reflect.get(responseData, 'message')
          : '';
      ElMessage.error(responseMessage || message);
    }),
  );

  return client;
}

export const requestClient = createRequestClient(
  import.meta.env.VITE_GLOB_API_URL,
  {
    responseReturn: 'data',
    timeout: 30_000,
  },
);

export const baseRequestClient = new RequestClient({
  baseURL: import.meta.env.VITE_GLOB_API_URL,
});
