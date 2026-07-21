/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APP_CODE: string;
  readonly VITE_APP_NAMESPACE: string;
  readonly VITE_APP_TITLE: string;
  readonly VITE_APP_VERSION: string;
  readonly VITE_BASE: string;
  readonly VITE_ENABLE_REMOTE_ICONS: string;
  readonly VITE_GLOB_API_URL: string;
  readonly VITE_PORT: string;
  readonly VITE_ROUTER_HISTORY: 'hash' | 'history';
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
