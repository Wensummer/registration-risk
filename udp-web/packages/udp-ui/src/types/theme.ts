/**
 * UDP Element UI 主题类型定义
 */

/**
 * 主题模式
 */
export type ThemeMode = 'light' | 'dark' | 'auto';

/**
 * 主题预设
 */
export type ThemePreset =
  | 'default'
  | 'violet'
  | 'pink'
  | 'rose'
  | 'sky-blue'
  | 'deep-blue'
  | 'green'
  | 'deep-green'
  | 'orange'
  | 'yellow'
  | 'zinc'
  | 'neutral'
  | 'slate'
  | 'gray';

/**
 * 主题配置
 */
export interface ThemeConfig {
  /**
   * 主题模式
   * @default 'light'
   */
  mode?: ThemeMode;
  /**
   * 主题预设
   * @default 'default'
   */
  preset?: ThemePreset;
  /**
   * 是否启用圆角
   * @default true
   */
  borderRadius?: boolean;
  /**
   * 圆角大小
   * @default 6
   */
  borderRadiusSize?: number;
  /**
   * 是否启用紧凑模式
   * @default false
   */
  compact?: boolean;
  /**
   * 自定义颜色变量
   */
  colors?: ThemeColors;
}

/**
 * 主题颜色变量
 */
export interface ThemeColors {
  /**
   * 主色
   */
  primary?: string;
  /**
   * 危险色
   */
  destructive?: string;
  /**
   * 成功色
   */
  success?: string;
  /**
   * 警告色
   */
  warning?: string;
  /**
   * 信息色
   */
  info?: string;
  /**
   * 背景色
   */
  background?: string;
  /**
   * 前景色（文字）
   */
  foreground?: string;
  /**
   * 边框色
   */
  border?: string;
  /**
   * 输入框背景色
   */
  inputBackground?: string;
  /**
   * 卡片背景色
   */
  card?: string;
  /**
   * 弹出层背景色
   */
  popover?: string;
  /**
   * 强调色
   */
  accent?: string;
}

/**
 * Element Plus CSS 变量映射
 */
export interface ElementPlusVariables {
  /**
   * 主色
   */
  '--el-color-primary': string;
  '--el-color-primary-light-3': string;
  '--el-color-primary-light-5': string;
  '--el-color-primary-light-7': string;
  '--el-color-primary-light-8': string;
  '--el-color-primary-light-9': string;
  '--el-color-primary-dark-2': string;
  /**
   * 成功色
   */
  '--el-color-success': string;
  '--el-color-success-light-3': string;
  '--el-color-success-light-5': string;
  '--el-color-success-light-7': string;
  '--el-color-success-light-8': string;
  '--el-color-success-light-9': string;
  '--el-color-success-dark-2': string;
  /**
   * 警告色
   */
  '--el-color-warning': string;
  '--el-color-warning-light-3': string;
  '--el-color-warning-light-5': string;
  '--el-color-warning-light-7': string;
  '--el-color-warning-light-8': string;
  '--el-color-warning-light-9': string;
  '--el-color-warning-dark-2': string;
  /**
   * 危险色
   */
  '--el-color-danger': string;
  '--el-color-danger-light-3': string;
  '--el-color-danger-light-5': string;
  '--el-color-danger-light-7': string;
  '--el-color-danger-light-8': string;
  '--el-color-danger-light-9': string;
  '--el-color-danger-dark-2': string;
  /**
   * 错误色
   */
  '--el-color-error': string;
  '--el-color-error-light-3': string;
  '--el-color-error-light-5': string;
  '--el-color-error-light-7': string;
  '--el-color-error-light-8': string;
  '--el-color-error-light-9': string;
  '--el-color-error-dark-2': string;
  /**
   * 信息色
   */
  '--el-color-info': string;
  '--el-color-info-light-3': string;
  '--el-color-info-light-5': string;
  '--el-color-info-light-7': string;
  '--el-color-info-light-8': string;
  '--el-color-info-light-9': string;
  '--el-color-info-dark-2': string;
  /**
   * 文字颜色
   */
  '--el-text-color-primary': string;
  '--el-text-color-regular': string;
  '--el-text-color-secondary': string;
  '--el-text-color-placeholder': string;
  '--el-text-color-disabled': string;
  /**
   * 边框颜色
   */
  '--el-border-color': string;
  '--el-border-color-light': string;
  '--el-border-color-lighter': string;
  '--el-border-color-extra-light': string;
  '--el-border-color-dark': string;
  '--el-border-color-darker': string;
  /**
   * 填充颜色
   */
  '--el-fill-color': string;
  '--el-fill-color-light': string;
  '--el-fill-color-lighter': string;
  '--el-fill-color-extra-light': string;
  '--el-fill-color-dark': string;
  '--el-fill-color-darker': string;
  '--el-fill-color-blank': string;
  /**
   * 背景颜色
   */
  '--el-bg-color': string;
  '--el-bg-color-overlay': string;
  '--el-bg-color-page': string;
  /**
   * 圆角
   */
  '--el-border-radius-base': string;
  '--el-border-radius-small': string;
  '--el-border-radius-round': string;
  '--el-border-radius-circle': string;
}
