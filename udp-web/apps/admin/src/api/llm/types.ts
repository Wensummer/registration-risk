export interface PageParam<T> {
  current: number;
  size: number;
  model?: T;
}

export interface PageResult<T> {
  records: T[];
  total: number;
  size: number;
  current: number;
  pages: number;
}

export interface LlmProvider {
  id?: string;
  providerCode: string;
  providerName: string;
  defaultBaseUrl?: string;
  apiFormat?: string;
  authHeader?: string;
  openaiCompatible?: number;
  status: number;
  recordSort?: number;
  remark?: string;
  createTime?: string;
  updateTime?: string;
}

export interface LlmProviderQuery {
  providerCode?: string;
  providerName?: string;
  status?: number;
}

export interface LlmKey {
  id?: string;
  keyCode: string;
  keyName: string;
  providerCode: string;
  modelName: string;
  sceneCode: string;
  baseUrl?: string;
  apiKey?: string;
  status: number;
  isDefault?: number;
  timeoutSeconds?: number;
  streamTimeoutSeconds?: number;
  lastTestStatus?: number;
  lastTestTime?: string;
  lastTestMessage?: string;
  recordSort?: number;
  remark?: string;
  createTime?: string;
  updateTime?: string;
}

export interface LlmKeyQuery {
  keyCode?: string;
  keyName?: string;
  providerCode?: string;
  sceneCode?: string;
  status?: number;
}

export interface LlmMessage {
  role: string;
  content: string;
}

export interface LlmChatRequest {
  sceneCode?: string;
  keyCode?: string;
  model?: string;
  messages: LlmMessage[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

export interface LlmUsage {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
}

export interface LlmChatResponse {
  providerCode?: string;
  keyCode?: string;
  sceneCode?: string;
  model?: string;
  content?: string;
  durationMs?: number;
  usage?: LlmUsage;
}

export interface LlmCallLog {
  id: string;
  sceneCode?: string;
  keyCode?: string;
  providerCode?: string;
  modelName?: string;
  streamFlag?: number;
  durationMs?: number;
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
  requestSummary?: string;
  responseSummary?: string;
  status?: number;
  errorMessage?: string;
  createTime?: string;
}

export interface LlmCallLogQuery {
  sceneCode?: string;
  keyCode?: string;
  providerCode?: string;
  modelName?: string;
  streamFlag?: number;
  status?: number;
}
