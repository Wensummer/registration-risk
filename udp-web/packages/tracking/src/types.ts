/*
 * @Author: hx
 * @Date: 2025-12-16
 * @Description: 埋点 SDK 类型定义
 */

/**
 * 埋点事件类型
 */
export enum TrackingEventType {
  /** 页面访问 */
  PAGE_VIEW = 'page_view',
  /** 页面离开 */
  PAGE_LEAVE = 'page_leave',
  /** 按钮点击 */
  BUTTON_CLICK = 'button_click',
  /** 链接点击 */
  LINK_CLICK = 'link_click',
  /** 表单提交 */
  FORM_SUBMIT = 'form_submit',
  /** 表单输入 */
  FORM_INPUT = 'form_input',
  /** 自定义事件 */
  CUSTOM = 'custom',
}

/**
 * 埋点事件数据
 */
export interface TrackingEvent {
  /** 事件类型 */
  type: TrackingEventType | string;
  /** 事件名称 */
  name: string;
  /** 事件参数 */
  params?: Record<string, any>;
  /** 页面路径 */
  path?: string;
  /** 页面标题 */
  title?: string;
  /** 时间戳 */
  timestamp: number;
  /** 用户信息 */
  userInfo?: {
    userId?: string | number;
    userName?: string;
    [key: string]: any;
  };
  /** 设备信息 */
  deviceInfo?: {
    userAgent?: string;
    screenWidth?: number;
    screenHeight?: number;
    [key: string]: any;
  };
}

/**
 * 埋点配置选项
 */
export interface TrackingOptions {
  /** 是否启用埋点 */
  enabled?: boolean;
  /** 是否打印到控制台 */
  consoleLog?: boolean;
  /** 是否自动拦截路由 */
  autoTrackRoute?: boolean;
  /** 是否自动拦截点击事件 */
  autoTrackClick?: boolean;
  /** 是否自动拦截表单事件 */
  autoTrackForm?: boolean;
  /** 需要忽略的选择器（不进行自动埋点） */
  ignoreSelectors?: string[];
  /** 自定义事件处理器 */
  onEvent?: (event: TrackingEvent) => void;
  /** 获取用户信息的方法 */
  getUserInfo?: () => Promise<Record<string, any>> | Record<string, any>;
  /** 是否在开发环境启用 */
  enableInDev?: boolean;
  /** 是否为开发环境（如果未提供，会自动检测） */
  isDev?: boolean;
}

/**
 * 埋点实例方法
 */
export interface TrackingInstance {
  /** 手动触发埋点 */
  track: (name: string, params?: Record<string, any>) => void;
  /** 页面访问埋点 */
  trackPageView: (path: string, title?: string) => void;
  /** 页面离开埋点 */
  trackPageLeave: (path: string, title?: string) => void;
  /** 按钮点击埋点 */
  trackClick: (name: string, params?: Record<string, any>) => void;
  /** 表单提交埋点 */
  trackFormSubmit: (formName: string, params?: Record<string, any>) => void;
  /** 设置用户信息 */
  setUserInfo: (userInfo: Record<string, any>) => void;
  /** 获取所有事件记录 */
  getEvents: () => TrackingEvent[];
  /** 清空事件记录 */
  clearEvents: () => void;
  /** 启用/禁用埋点 */
  setEnabled: (enabled: boolean) => void;
}
