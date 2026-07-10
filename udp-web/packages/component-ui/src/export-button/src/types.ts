export type LoadingType = 'spinner' | 'progress' | 'pulse' | 'dots' | 'custom';

export type ButtonType = 'primary' | 'default' | 'text';

export type ButtonSize = 'small' | 'default' | 'large';

// 基础导出参数接口
export interface BaseExportParams {
  columns: string[];
  fileName: string;
  filter: any;
  [key: string]: any;
}

// 用户模块特有的导出参数（包含扩展字段）
export interface UserExportParams extends BaseExportParams {
  extendFieldIds: string[];
}

// 角色模块的导出参数
export interface RoleExportParams extends BaseExportParams {
  model?: {
    nameCode?: string;
    roleStatus?: number;
    roleType?: number;
    selectedFields?: string[];
  };
  current?: number;
}

// 账户模块的导出参数
export interface AccountExportParams extends BaseExportParams {
  // 账户模块无特殊字段，使用基础参数即可
}

// 租户模块的导出参数
export interface TenantExportParams extends BaseExportParams {
  queryCondition?: any; // 租户查询条件
  selectedFields?: string[]; // 选中的字段，覆盖基础的 columns
}

// 菜单模块的导出参数（使用 queryCondition 和 selectedFields，不继承 BaseExportParams）
export interface MenuExportParams {
  queryCondition: any;
  selectedFields: string[];
  extendFieldIds?: string[];
  fileName: string;
}
// 应用模块的导出参数
export interface ApplicationExportParams extends BaseExportParams {
  extendFieldIds?: string[];
}
// 泛型导出参数接口，默认为基础参数
export type ExportParams<T = BaseExportParams> = T;

// 导出API函数类型
export type ExportApi<T = BaseExportParams> = (
  params: T,
  onProgress?: (progress: number) => void,
) => Promise<Blob>;

// 组件Props接口
export interface ExportButtonProps<T = BaseExportParams> {
  // 基础配置
  exportApi: ExportApi<T>;
  params: T;

  // UI配置
  type?: ButtonType;
  size?: ButtonSize;
  text?: string;
  icon?: string;

  // Loading配置
  loadingType?: LoadingType;
  loadingText?: string;
  minLoadingTime?: number;

  // 功能配置
  disabled?: boolean;
  showProgress?: boolean;
  progressFormat?: (percent: number) => string;

  // 回调事件
  onStart?: () => void;
  onProgress?: (percent: number) => void;
  onSuccess?: (result: any) => void;
  onError?: (error: any) => void;
  onFinally?: () => void;

  // 消息配置
  successMessage?: string;
  errorMessage?: string;

  // 高级配置
  concurrent?: boolean; // 是否允许并发导出
  cache?: boolean; // 是否缓存结果
}

// 组件内部状态
export interface ExportState {
  loading: boolean;
  progress: number;
  error: Error | null;
  success: boolean;
}
