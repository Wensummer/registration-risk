/*
 * @Author: hx
 * @Date: 2025-12-16
 * @Description: 埋点 SDK 核心实现
 */
import { TrackingEventType } from './types';
import type { TrackingEvent, TrackingOptions, TrackingInstance } from './types';

class TrackingSDK implements TrackingInstance {
  private readonly options: Required<Omit<TrackingOptions, 'onEvent' | 'getUserInfo' | 'isDev'>> & {
    onEvent?: TrackingOptions['onEvent'];
    getUserInfo?: TrackingOptions['getUserInfo'];
    isDev?: boolean;
  };
  private events: TrackingEvent[] = [];
  private userInfo: Record<string, any> = {};
  private clickHandler?: (e: MouseEvent) => void;
  private formHandler?: (e: SubmitEvent) => void;

  constructor(options: TrackingOptions = {}) {
    // 检测是否为开发环境
    const isDev = options.isDev ?? (typeof import.meta !== 'undefined' && import.meta.env?.DEV) ?? process.env.NODE_ENV === 'development';

    this.options = {
      enabled: options.enabled ?? true,
      consoleLog: options.consoleLog ?? true,
      autoTrackRoute: options.autoTrackRoute ?? true,
      autoTrackClick: options.autoTrackClick ?? true,
      autoTrackForm: options.autoTrackForm ?? true,
      ignoreSelectors: options.ignoreSelectors ?? [],
      enableInDev: options.enableInDev ?? true,
      isDev,
      onEvent: options.onEvent,
      getUserInfo: options.getUserInfo,
    };

    // 检查是否在开发环境
    if (!this.options.enableInDev && isDev) {
      this.options.enabled = false;
    }
  }

  /**
   * 创建基础事件对象
   */
  private createBaseEvent(
    type: TrackingEventType | string,
    name: string,
    params?: Record<string, any>,
  ): TrackingEvent {
    const event: TrackingEvent = {
      type,
      name,
      params,
      timestamp: Date.now(),
      path: typeof window !== 'undefined' ? window.location.pathname + window.location.search : undefined,
      title: typeof document !== 'undefined' ? document.title : undefined,
      deviceInfo: typeof window !== 'undefined' ? {
        userAgent: navigator.userAgent,
        screenWidth: window.screen.width,
        screenHeight: window.screen.height,
      } : undefined,
    };

    if (Object.keys(this.userInfo).length > 0) {
      event.userInfo = this.userInfo;
    }

    return event;
  }

  /**
   * 记录事件
   */
  private recordEvent(event: TrackingEvent): void {
    if (!this.options.enabled) {
      return;
    }

    // 添加到事件列表
    this.events.push(event);

    // 打印到控制台
    if (this.options.consoleLog && typeof console !== 'undefined') {
      const style = 'background: #4CAF50; color: white; padding: 2px 8px; border-radius: 3px; font-weight: bold;';
      const resetStyle = 'background: transparent; color: inherit;';
      console.log(
        `%c[埋点]%c ${event.type} - ${event.name}`,
        style,
        resetStyle,
        event,
      );
    }

    // 调用自定义事件处理器
    if (this.options.onEvent) {
      try {
        this.options.onEvent(event);
      } catch (error) {
        if (typeof console !== 'undefined') {
          console.error('[埋点] 自定义事件处理器执行失败:', error);
        }
      }
    }
  }

  /**
   * 手动触发埋点
   */
  track(name: string, params?: Record<string, any>): void {
    const event = this.createBaseEvent(TrackingEventType.CUSTOM, name, params);
    this.recordEvent(event);
  }

  /**
   * 页面访问埋点
   */
  trackPageView(path: string, title?: string): void {
    const event = this.createBaseEvent(TrackingEventType.PAGE_VIEW, '页面访问', {
      path,
      title: title || (typeof document !== 'undefined' ? document.title : undefined),
    });
    event.path = path;
    event.title = title || (typeof document !== 'undefined' ? document.title : undefined);
    this.recordEvent(event);
  }

  /**
   * 页面离开埋点
   */
  trackPageLeave(path: string, title?: string): void {
    const event = this.createBaseEvent(TrackingEventType.PAGE_LEAVE, '页面离开', {
      path,
      title: title || (typeof document !== 'undefined' ? document.title : undefined),
    });
    event.path = path;
    event.title = title || (typeof document !== 'undefined' ? document.title : undefined);
    this.recordEvent(event);
  }

  /**
   * 按钮点击埋点
   */
  trackClick(name: string, params?: Record<string, any>): void {
    const event = this.createBaseEvent(TrackingEventType.BUTTON_CLICK, name, params);
    this.recordEvent(event);
  }

  /**
   * 表单提交埋点
   */
  trackFormSubmit(formName: string, params?: Record<string, any>): void {
    const event = this.createBaseEvent(TrackingEventType.FORM_SUBMIT, formName, params);
    this.recordEvent(event);
  }

  /**
   * 设置用户信息
   */
  setUserInfo(userInfo: Record<string, any>): void {
    this.userInfo = { ...this.userInfo, ...userInfo };
  }

  /**
   * 获取所有事件记录
   */
  getEvents(): TrackingEvent[] {
    return [...this.events];
  }

  /**
   * 清空事件记录
   */
  clearEvents(): void {
    this.events = [];
  }

  /**
   * 启用/禁用埋点
   */
  setEnabled(enabled: boolean): void {
    this.options.enabled = enabled;
  }

  /**
   * 检查元素是否应该被忽略
   */
  private shouldIgnoreElement(element: HTMLElement): boolean {
    if (!this.options.ignoreSelectors || this.options.ignoreSelectors.length === 0) {
      return false;
    }

    return this.options.ignoreSelectors.some((selector) => {
      try {
        return element.matches(selector) || element.closest(selector) !== null;
      } catch {
        return false;
      }
    });
  }

  /**
   * 获取可点击元素的名称
   */
  private getClickElementName(element: HTMLElement): string {
    // 优先使用 data-tracking 属性
    const trackingName = element.getAttribute('data-tracking');
    if (trackingName) {
      return trackingName;
    }

    // 使用 data-tracking-name 属性
    const trackingNameAttr = element.getAttribute('data-tracking-name');
    if (trackingNameAttr) {
      return trackingNameAttr;
    }

    // 使用 aria-label
    const ariaLabel = element.getAttribute('aria-label');
    if (ariaLabel) {
      return ariaLabel;
    }

    // 使用 title
    const title = element.getAttribute('title');
    if (title) {
      return title;
    }

    // 使用文本内容
    const text = element.textContent?.trim();
    if (text && text.length > 0 && text.length < 50) {
      return text;
    }

    // 使用类名或 ID
    const className = element.className;
    if (className) {
      return className.split(' ')[0];
    }

    const id = element.id;
    if (id) {
      return id;
    }

    // 使用标签名
    return element.tagName.toLowerCase();
  }

  /**
   * 初始化自动拦截点击事件
   */
  initAutoTrackClick(): void {
    if (!this.options.autoTrackClick || this.clickHandler || typeof document === 'undefined') {
      return;
    }

    this.clickHandler = (e: MouseEvent) => {
      if (!this.options.enabled) {
        return;
      }

      const target = e.target as HTMLElement;
      if (!target) {
        return;
      }

      // 检查是否应该忽略
      if (this.shouldIgnoreElement(target)) {
        return;
      }

      // 查找可点击的元素（button, a, 或者有点击事件的元素）
      const clickableElement = target.closest('button, a, [role="button"], [onclick]') as HTMLElement;
      if (!clickableElement) {
        return;
      }

      // 再次检查是否应该忽略
      if (this.shouldIgnoreElement(clickableElement)) {
        return;
      }

      const name = this.getClickElementName(clickableElement);
      const params: Record<string, any> = {
        element: clickableElement.tagName.toLowerCase(),
        className: clickableElement.className || '',
        id: clickableElement.id || '',
      };

      // 如果是链接，记录 href
      if (clickableElement.tagName === 'A') {
        const href = (clickableElement as HTMLAnchorElement).href;
        params.href = href;
      }

      this.trackClick(name, params);
    };

    document.addEventListener('click', this.clickHandler, true);
  }

  /**
   * 初始化自动拦截表单事件
   */
  initAutoTrackForm(): void {
    if (!this.options.autoTrackForm || this.formHandler || typeof document === 'undefined') {
      return;
    }

    this.formHandler = (e: SubmitEvent) => {
      if (!this.options.enabled) {
        return;
      }

      const target = e.target as HTMLFormElement;
      if (!target || target.tagName !== 'FORM') {
        return;
      }

      // 检查是否应该忽略
      if (this.shouldIgnoreElement(target)) {
        return;
      }

      const formName = target.getAttribute('name') || target.getAttribute('id') || '未命名表单';
      const params: Record<string, any> = {
        action: target.action || '',
        method: target.method || 'get',
      };

      this.trackFormSubmit(formName, params);
    };

    document.addEventListener('submit', this.formHandler, true);
  }

  /**
   * 销毁自动拦截
   */
  destroy(): void {
    if (typeof document !== 'undefined') {
      if (this.clickHandler) {
        document.removeEventListener('click', this.clickHandler, true);
        this.clickHandler = undefined;
      }

      if (this.formHandler) {
        document.removeEventListener('submit', this.formHandler, true);
        this.formHandler = undefined;
      }
    }
  }

  /**
   * 初始化所有自动拦截
   */
  init(): void {
    this.initAutoTrackClick();
    this.initAutoTrackForm();
  }
}

// 创建单例实例
let trackingInstance: TrackingSDK | null = null;

/**
 * 创建埋点 SDK 实例
 */
export function createTracking(options?: TrackingOptions): TrackingSDK {
  if (trackingInstance) {
    if (typeof console !== 'undefined') {
      console.warn('[埋点] SDK 实例已存在，将使用现有实例');
    }
    return trackingInstance;
  }

  trackingInstance = new TrackingSDK(options);
  trackingInstance.init();

  return trackingInstance;
}

/**
 * 获取埋点 SDK 实例
 */
export function getTracking(): TrackingSDK | null {
  return trackingInstance;
}

/**
 * 销毁埋点 SDK 实例
 */
export function destroyTracking(): void {
  if (trackingInstance) {
    trackingInstance.destroy();
    trackingInstance = null;
  }
}

export default TrackingSDK;
export type { TrackingEvent, TrackingOptions, TrackingInstance };
export * from './types';
