import { ElNotification, type NotificationParams, type NotificationHandle } from 'element-plus';

/**
 * UDP 通知组件
 * 基于 Element Plus ElNotification 封装
 */

interface NotificationConfig extends Omit<NotificationParams, 'icon'> {
  /**
   * 标题
   */
  title?: string;
  /**
   * 消息内容
   */
  message: string | any;
  /**
   * 消息类型
   */
  type?: 'success' | 'warning' | 'info' | 'error';
  /**
   * 自定义位置
   */
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  /**
   * 显示时间，单位毫秒
   */
  duration?: number;
  /**
   * 是否可手动关闭
   */
  closable?: boolean;
  /**
   * 是否显示关闭按钮
   */
  showClose?: boolean;
  /**
   * 文字是否居中
   */
  center?: boolean;
  /**
   * 是否将 message 属性作为 HTML 片段处理
   */
  dangerouslyUseHTMLString?: boolean;
  /**
   * 自定义类名
   */
  customClass?: string;
  /**
   * 偏移距离
   */
  offset?: number;
  /**
   * 自定义位置
   */
  zIndex?: number;
}

/**
 * 通知提示
 * @param config 通知配置
 * @returns NotificationHandle
 */
const notification = (config: NotificationConfig): NotificationHandle => {
  return ElNotification(config);
};

/**
 * 成功通知
 * @param title 标题
 * @param message 消息内容
 * @param config 其他配置
 * @returns NotificationHandle
 */
const success = (title: string, message: string, config?: Omit<NotificationConfig, 'type' | 'title' | 'message'>): NotificationHandle => {
  return ElNotification.success({ title, message, ...config });
};

/**
 * 警告通知
 * @param title 标题
 * @param message 消息内容
 * @param config 其他配置
 * @returns NotificationHandle
 */
const warning = (title: string, message: string, config?: Omit<NotificationConfig, 'type' | 'title' | 'message'>): NotificationHandle => {
  return ElNotification.warning({ title, message, ...config });
};

/**
 * 信息通知
 * @param title 标题
 * @param message 消息内容
 * @param config 其他配置
 * @returns NotificationHandle
 */
const info = (title: string, message: string, config?: Omit<NotificationConfig, 'type' | 'title' | 'message'>): NotificationHandle => {
  return ElNotification.info({ title, message, ...config });
};

/**
 * 错误通知
 * @param title 标题
 * @param message 消息内容
 * @param config 其他配置
 * @returns NotificationHandle
 */
const error = (title: string, message: string, config?: Omit<NotificationConfig, 'type' | 'title' | 'message'>): NotificationHandle => {
  return ElNotification.error({ title, message, ...config });
};

/**
 * 关闭所有通知
 */
const closeAll = () => {
  ElNotification.closeAll();
};

export const UdpNotification = {
  notification,
  success,
  warning,
  info,
  error,
  closeAll,
};

export default UdpNotification;
