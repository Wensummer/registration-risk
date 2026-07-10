import type { ButtonType, ButtonSize } from 'element-plus';

export interface DrawerProps {
  // v-model绑定
  modelValue: boolean;
  // 抽屉标题
  title?: string;
  // 头部图标，支持iconify字符串
  icon?: string;
  // 图标大小
  iconSize?: number | string;
  // 图标颜色
  iconColor?: string;
  // 抽屉方向
  direction?: 'ltr' | 'rtl' | 'ttb' | 'btt';
  // 抽屉尺寸
  size?: string | number;
  // 关闭时销毁内容
  destroyOnClose?: boolean;
  // 隐藏头部
  hideHeader?: boolean;
  // 显示关闭图标
  showCloseIcon?: boolean;
  // 隐藏底部
  hideFooter?: boolean;
  // 显示取消按钮
  showCancelButton?: boolean;
  // 显示确认按钮
  showConfirmButton?: boolean;
  // 取消按钮文本
  cancelText?: string;
  // 确认按钮文本
  confirmText?: string;
  // 按钮尺寸
  buttonSize?: ButtonSize;
  // 取消按钮加载状态
  cancelLoading?: boolean;
  // 确认按钮加载状态
  confirmLoading?: boolean;
  // 取消按钮禁用状态
  cancelDisabled?: boolean;
  // 确认按钮禁用状态
  confirmDisabled?: boolean;
  // 关闭前的回调
  beforeClose?: (done: () => void) => void;
}

export interface DrawerEmits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'close'): void;
  (e: 'cancel'): void;
  (e: 'confirm'): void;
  (e: 'opened'): void;
  (e: 'closed'): void;
}

export interface DrawerSlots {
  // 默认插槽 - 抽屉内容
  default?: () => any;
  // 头部插槽
  header?: (props: { icon?: string }) => any;
  // 底部插槽
  footer?: () => any;
}

export interface DrawerInstance {
  // 关闭抽屉
  close: () => void;
  // 打开抽屉
  open: () => void;
}
