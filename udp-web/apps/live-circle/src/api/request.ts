/**
 * 该文件可自行根据业务逻辑进行调整
 */
import type { RequestClientOptions } from '@udp/request';

import { preferences } from '@udp/preferences';
import {
  authenticateResponseInterceptor,
  decryptSm2,
  defaultResponseInterceptor,
  encryptSm2,
  errorMessageResponseInterceptor,
  RequestClient,
} from '@udp/request';
import { useSystemStore } from '@udp/stores';

import { ElMessage } from 'element-plus';

// 基础 URL 配置函数
const getBaseUrl = (path: string) => {
  return `${import.meta.env.VITE_GLOB_API_URL}${path}`;
};

// ==================== 各服务基础地址配置 ====================
export const baseUrlFile = getBaseUrl('/micro-service/yg-component');
export const baseUrlComponent = getBaseUrl('/micro-service/yg-component');
export const baseUrlMsgCenter = getBaseUrl('/micro-service/msg-center');
export const baseUrlAI = getBaseUrl('/ai-function');
export const baseUrlYgSjcz = getBaseUrl('/micro-service/yg-sjcz/');
export const baseUrlUdpAdmin = getBaseUrl('/micro-service/udp-admin');
export const baseUrlYgYkzshq = getBaseUrl('/micro-service/yg-ykzshq');
export const baseUrlLocal = import.meta.env.VITE_GLOB_API_URL;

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
    ElMessage.error('登录已过期，请重新登录');
    if (window.$wujie || window.__WUJIE) {
      const bus = (window.$wujie || window.__WUJIE).bus;
      bus.$emit('sub-app-401', {});
    }
  }

  /**
   * 刷新token逻辑
   */
  async function doRefreshToken() {
    return '';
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

  function stringToBytes(str: string) {
    return new TextEncoder().encode(str);
  }

  // 请求头处理
  client.addRequestInterceptor({
    fulfilled: async (config) => {
      const systemStore = useSystemStore();
      config.headers.Satoken = localStorage.getItem('sub-app-token');
      config.headers['Accept-Language'] = preferences.app.locale;
      // 链路加密
      if (
        systemStore.openLinkEncrypt &&
        config.data?.responseReturn !== 'body'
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
      const { fulfilled } = defaultResponseInterceptor({
        codeField: 'code',
        dataField: 'data',
        successCode: (code: any) => code === 0 || code === 200,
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

export const requestClient = createRequestClient(baseUrlYgSjcz, {
  responseReturn: 'data',
  timeout: 30_000,
});

export const baseRequestClient = new RequestClient({ baseURL: baseUrlYgSjcz });

// 创建不同服务的请求客户端
export const requestClientFile = createRequestClient(baseUrlFile, {
  responseReturn: 'data',
  timeout: 30_000,
});
export const requestClientAI = createRequestClient(baseUrlAI, {
  responseReturn: 'data',
  timeout: 30_000,
});
export const requestClientComponent = createRequestClient(baseUrlComponent, {
  responseReturn: 'data',
  timeout: 30_000,
});
export const requestClientHome = createRequestClient(baseUrlYgSjcz, {
  responseReturn: 'body',
  timeout: 30_000,
});
export const requestClientUdpAdmin = createRequestClient(baseUrlUdpAdmin, {
  responseReturn: 'data',
  timeout: 30_000,
});
export const requestClientYgYkzshq = createRequestClient(baseUrlYgYkzshq, {
  responseReturn: 'data',
  timeout: 30_000,
});
export const requestClientLocal = createRequestClient(baseUrlLocal, {
  responseReturn: 'data',
  timeout: 30_000,
});
