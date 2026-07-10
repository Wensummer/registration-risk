import { useAppConfig } from '@udp/hooks';
import { useAccessStore } from '@udp/stores';

import { requestClient } from '#/api/request';

import type {
  LlmCallLog,
  LlmCallLogQuery,
  LlmChatRequest,
  LlmChatResponse,
  LlmKey,
  LlmKeyQuery,
  LlmProvider,
  LlmProviderQuery,
  PageParam,
  PageResult,
} from './types';

const PROVIDER_URL = '/api/llm/provider';
const KEY_URL = '/api/llm/key';
const LOG_URL = '/api/llm/log';
const CHAT_URL = '/api/llm';
const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD);

const buildApiUrl = (url: string) => {
  const base = apiURL.replace(/\/$/, '');
  const path = url.startsWith('/') ? url : `/${url}`;
  return `${base}${path}`;
};

export const getLlmProviderPage = (
  params: PageParam<LlmProviderQuery>,
): Promise<PageResult<LlmProvider>> =>
  requestClient.post(`${PROVIDER_URL}/page`, params);

export const listEnabledLlmProviders = (): Promise<LlmProvider[]> =>
  requestClient.post(`${PROVIDER_URL}/list-enabled`, {});

export const createLlmProvider = (params: LlmProvider): Promise<string> =>
  requestClient.post(`${PROVIDER_URL}/create`, params);

export const updateLlmProvider = (params: LlmProvider): Promise<boolean> =>
  requestClient.post(`${PROVIDER_URL}/update`, params);

export const deleteLlmProvider = (id: string): Promise<boolean> =>
  requestClient.post(`${PROVIDER_URL}/delete`, { id });

export const getLlmKeyPage = (
  params: PageParam<LlmKeyQuery>,
): Promise<PageResult<LlmKey>> => requestClient.post(`${KEY_URL}/page`, params);

export const listEnabledLlmKeys = (): Promise<LlmKey[]> =>
  requestClient.post(`${KEY_URL}/list-enabled`, {});

export const createLlmKey = (params: LlmKey): Promise<string> =>
  requestClient.post(`${KEY_URL}/create`, params);

export const updateLlmKey = (params: LlmKey): Promise<boolean> =>
  requestClient.post(`${KEY_URL}/update`, params);

export const deleteLlmKey = (id: string): Promise<boolean> =>
  requestClient.post(`${KEY_URL}/delete`, { id });

export const enableLlmKey = (id: string): Promise<boolean> =>
  requestClient.post(`${KEY_URL}/enable`, { id });

export const disableLlmKey = (id: string): Promise<boolean> =>
  requestClient.post(`${KEY_URL}/disable`, { id });

export const testLlmKey = (params: {
  id?: string;
  keyCode?: string;
  prompt?: string;
}): Promise<LlmChatResponse> => requestClient.post(`${KEY_URL}/test`, params);

export const getLlmCallLogPage = (
  params: PageParam<LlmCallLogQuery>,
): Promise<PageResult<LlmCallLog>> =>
  requestClient.post(`${LOG_URL}/page`, params);

export const chatWithLlm = (
  params: LlmChatRequest,
): Promise<LlmChatResponse> => requestClient.post(`${CHAT_URL}/chat`, params);

export const streamChatWithLlm = async (
  params: LlmChatRequest,
  onChunk: (chunk: string) => void,
) => {
  const accessStore = useAccessStore();
  const response = await fetch(buildApiUrl(`${CHAT_URL}/stream-chat`), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Satoken: accessStore.accessToken || '',
    },
    body: JSON.stringify({
      ...params,
      stream: true,
    }),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  const reader = response.body?.getReader();
  if (!reader) return;

  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value);
    chunk.split('\n').forEach((line) => {
      const text = line.trimEnd();
      if (text.startsWith('data:')) {
        const data = text.replace(/^data:\s?/, '');
        if (data !== '[DONE]') onChunk(data);
      }
    });
  }
};
