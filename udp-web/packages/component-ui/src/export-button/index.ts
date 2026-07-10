import type { App } from 'vue';
import ExportButton from './src/export-button.vue';

// 导出组件
export { ExportButton };

// 导出类型
export * from './src/types';
export type {
  BaseExportParams,
  UserExportParams,
  RoleExportParams,
  AccountExportParams,
  TenantExportParams,
  MenuExportParams,
  ApplicationExportParams,
  ExportParams,
  ExportApi,
  ExportButtonProps,
  ExportState,
  LoadingType,
  ButtonType,
  ButtonSize,
} from './src/types';

// 安装函数
export const install = (app: App) => {
  app.component('ExportButton', ExportButton);
};

// 默认导出
export default {
  install,
};