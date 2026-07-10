import type {IconType} from "../../constant";

export interface DialogProps {
  // 是否追加到body
  appendToBody?: boolean;
  // 关闭前的回调
  beforeClose?: (done: () => void) => void;
  // 内容区域自定义类名
  bodyClass?: string;
  // 取消按钮禁用状态
  cancelDisabled?: boolean;
  // 取消按钮加载状态
  cancelLoading?: boolean;
  // 取消按钮文本
  cancelText?: string;
  // 是否居中显示
  center?: boolean;
  // 是否在点击遮罩层时关闭对话框
  closeOnClickModal?: boolean;
  // 是否在按下ESC键时关闭对话框
  closeOnPressEscape?: boolean;
  // 确认按钮禁用状态
  confirmDisabled?: boolean;
  // 确认按钮加载状态
  confirmLoading?: boolean;
  // 确认按钮文本
  confirmText?: string;
  // 自定义类名
  customClass?: string;
  // 关闭时销毁内容
  destroyOnClose?: boolean;
  // 是否将头部和底部固定在顶部和底部
  draggable?: boolean;
  // 是否全屏显示
  fullscreen?: boolean;
  // 头部区域自定义类名
  headerClass?: string;
  // 标题图标，支持iconify字符串
  icon?: string;
  // 图标颜色
  iconColor?: string;
  // 图标大小
  iconSize?: number | string;
  // 是否显示遮罩层
  modal?: boolean;
  // v-model绑定
  modelValue: boolean;
  // 是否显示取消按钮
  showCancelButton?: boolean;
  // 是否显示关闭按钮
  showClose?: boolean;
  // 是否显示确认按钮
  showConfirmButton?: boolean;
  // 2026年6月10日 fjl modify 是否显示底部区域
  showFooter?: boolean;
  // 是否显示图标
  showIcon?: boolean;
  // 对话框标题
  title?: string;
  // 是否为顶层对话框
  top?: string;
  // 类型
  type?: IconType;
  // 宽度
  width?: number | string;
  // z-index
  zIndex?: number;
}
