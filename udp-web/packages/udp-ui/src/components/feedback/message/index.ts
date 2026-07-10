import { ElMessage, type MessageParams, type MessageHandler } from 'element-plus';

/**
 * UDP 消息提示组件
 * 基于 Element Plus ElMessage 封装
 */

interface MessageConfig extends Omit<MessageParams, 'icon'> {
  /**
   * 消息类型
   */
  type?: 'success' | 'warning' | 'info' | 'error';
  /**
   * 是否可手动关闭
   */
  closable?: boolean;
  /**
   * 显示时间，单位毫秒
   */
  duration?: number;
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
  /**
   * 合并到相同类型的消息
   */
  grouping?: boolean;
}

/**
 * 消息提示
 * @param config 消息配置
 * @returns MessageHandler
 */
const message = (config: MessageConfig): MessageHandler => {
  return ElMessage(config);
};

/**
 * 成功消息
 * @param message 消息内容
 * @param config 其他配置
 * @returns MessageHandler
 */
const success = (message: string, config?: Omit<MessageConfig, 'type' | 'message'>): MessageHandler => {
  return ElMessage.success({ message, ...config });
};

/**
 * 警告消息
 * @param message 消息内容
 * @param config 其他配置
 * @returns MessageHandler
 */
const warning = (message: string, config?: Omit<MessageConfig, 'type' | 'message'>): MessageHandler => {
  return ElMessage.warning({ message, ...config });
};

/**
 * 信息消息
 * @param message 消息内容
 * @param config 其他配置
 * @returns MessageHandler
 */
const info = (message: string, config?: Omit<MessageConfig, 'type' | 'message'>): MessageHandler => {
  return ElMessage.info({ message, ...config });
};

/**
 * 错误消息
 * @param message 消息内容
 * @param config 其他配置
 * @returns MessageHandler
 */
const error = (message: string, config?: Omit<MessageConfig, 'type' | 'message'>): MessageHandler => {
  return ElMessage.error({ message, ...config });
};

/**
 * 关闭所有消息
 */
const closeAll = () => {
  ElMessage.closeAll();
};

export const UdpMessage = {
  message,
  success,
  warning,
  info,
  error,
  closeAll,
};

export default UdpMessage;
