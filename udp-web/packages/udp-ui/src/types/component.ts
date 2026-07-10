/**
 * UDP Element UI 组件通用类型定义
 */

import type { ButtonProps as ElButtonProps } from 'element-plus';

// ==================== 基础组件类型 ====================

/**
 * 组件尺寸
 */
export type ComponentSize = 'large' | 'default' | 'small';

/**
 * 按钮类型
 */
export type ButtonType = 'primary' | 'success' | 'warning' | 'danger' | 'info';

/**
 * 按钮原生类型
 */
export type ButtonNativeType = 'button' | 'submit' | 'reset';

/**
 * UDP 按钮组件 Props
 * 扩展自 Element Plus ButtonProps
 */
export interface UdpButtonProps extends Omit<ElButtonProps, 'type'> {
  /**
   * 按钮类型
   * @default 'default'
   */
  type?: ButtonType;
  /**
   * 尺寸
   */
  size?: ComponentSize;
  /**
   * 是否为加载状态
   */
  loading?: boolean;
  /**
   * 是否禁用
   */
  disabled?: boolean;
  /**
   * 是否为朴素按钮
   */
  plain?: boolean;
  /**
   * 是否为文字按钮
   */
  text?: boolean;
  /**
   * 是否为链接按钮
   */
  link?: boolean;
  /**
   * 是否为圆角按钮
   */
  round?: boolean;
  /**
   * 是否为圆形按钮
   */
  circle?: boolean;
  /**
   * 图标组件
   */
  icon?: string | object;
  /**
   * 按钮原生 type 属性
   */
  nativeType?: ButtonNativeType;
  /**
   * 自定义颜色（优先级高于 type）
   */
  color?: string;
  /**
   * 是否为暗色模式（自动检测，通常不需要手动设置）
   */
  dark?: boolean;
}

/**
 * 输入框组件 Props
 */
export interface UdpInputProps {
  /**
   * 绑定值
   */
  modelValue?: string | number;
  /**
   * 输入框类型
   */
  type?: 'text' | 'textarea' | 'password' | 'number';
  /**
   * 尺寸
   */
  size?: ComponentSize;
  /**
   * 是否禁用
   */
  disabled?: boolean;
  /**
   * 是否可清空
   */
  clearable?: boolean;
  /**
   * 是否显示密码切换图标
   */
  showPassword?: boolean;
  /**
   * 是否显示字数统计（仅 textarea 类型有效）
   */
  showWordLimit?: boolean;
  /**
   * 占位文本
   */
  placeholder?: string;
  /**
   * 最大输入长度
   */
  maxlength?: number;
  /**
   * 最小输入长度
   */
  minlength?: number;
  /**
   * 输入框前缀图标
   */
  prefixIcon?: string | object;
  /**
   * 输入框后缀图标
   */
  suffixIcon?: string | object;
  /**
   * 只读
   */
  readonly?: boolean;
}

/**
 * 选择器选项类型
 */
export interface SelectOption {
  /**
   * 选项值
   */
  value: string | number | boolean | object;
  /**
   * 选项标签
   */
  label?: string;
  /**
   * 是否禁用
   */
  disabled?: boolean;
  /**
   * 图标
   */
  icon?: string | object;
  /**
   * 子选项（用于分组）
   */
  children?: SelectOption[];
}

/**
 * 选择器组件 Props
 */
export interface UdpSelectProps {
  /**
   * 绑定值
   */
  modelValue?: string | number | boolean | object | (string | number | boolean | object)[];
  /**
   * 尺寸
   */
  size?: ComponentSize;
  /**
   * 是否禁用
   */
  disabled?: boolean;
  /**
   * 是否可清空
   */
  clearable?: boolean;
  /**
   * 是否多选
   */
  multiple?: boolean;
  /**
   * 是否可搜索
   */
  filterable?: boolean;
  /**
   * 是否允许远程搜索
   */
  remote?: boolean;
  /**
   * 远程搜索方法
   */
  remoteMethod?: (query: string) => void;
  /**
   * 加载中
   */
  loading?: boolean;
  /**
   * 占位文本
   */
  placeholder?: string;
  /**
   * 选项数据
   */
  options?: SelectOption[];
  /**
   * 选项值对应的键字段
   */
  valueKey?: string;
  /**
   * 最多可选数量
   */
  multipleLimit?: number;
}

/**
 * 表单项规则
 */
export interface FormRule {
  /**
   * 是否必填
   */
  required?: boolean;
  /**
   * 验证消息
   */
  message?: string;
  /**
   * 触发方式
   */
  trigger?: 'blur' | 'change' | ['blur', 'change'];
  /**
   * 验证函数
   */
  validator?: (rule: FormRule, value: any, callback: (error?: Error) => void) => void;
  /**
   * 正则表达式
   */
  pattern?: RegExp;
  /**
   * 最小长度
   */
  min?: number;
  /**
   * 最大长度
   */
  max?: number;
  /**
   * 类型
   */
  type?: 'string' | 'number' | 'boolean' | 'method' | 'regexp' | 'integer' | 'float' | 'array' | 'object' | 'enum' | 'date' | 'url' | 'hex' | 'email';
}

/**
 * 表单项规则集合
 */
export type FormRules = Record<string, FormRule | FormRule[]>;

/**
 * 表单组件 Props
 */
export interface UdpFormProps {
  /**
   * 表单数据对象
   */
  model: Record<string, any>;
  /**
   * 验证规则
   */
  rules?: FormRules;
  /**
   * 行内表单模式
   */
  inline?: boolean;
  /**
   * 表单域标签的位置
   */
  labelPosition?: 'left' | 'right' | 'top';
  /**
   * 表单域标签的宽度
   */
  labelWidth?: string | number;
  /**
   * 表单域标签的后缀
   */
  labelSuffix?: string;
  /**
   * 是否显示必填字段的标签旁边的红色星号
   */
  hideRequiredAsterisk?: boolean;
  /**
   * 是否显示校验错误信息
   */
  showMessage?: boolean;
  /**
   * 是否以行内形式展示校验信息
   */
  inlineMessage?: boolean;
  /**
   * 是否在输入框显示校验结果
   */
  statusIcon?: boolean;
  /**
   * 是否禁用该表单内的所有组件
   */
  disabled?: boolean;
  /**
   * 尺寸
   */
  size?: ComponentSize;
}

/**
 * 表格列类型
 */
export type TableColumnTypes = 'selection' | 'index' | 'expand';

/**
 * 表格对齐方式
 */
export type TableAlign = 'left' | 'center' | 'right';

/**
 * 表格列配置
 */
export interface TableColumn {
  /**
   * 列对应的键名
   */
  prop?: string;
  /**
   * 列标题
   */
  label?: string;
  /**
   * 列宽度
   */
  width?: string | number;
  /**
   * 列最小宽度
   */
  minWidth?: string | number;
  /**
   * 列是否固定
   */
  fixed?: boolean | 'left' | 'right';
  /**
   * 列对齐方式
   */
  align?: TableAlign;
  /**
   * 列类型
   */
  type?: TableColumnTypes;
  /**
   * 自定义渲染模板
   */
  slot?: string;
  /**
   * 是否可排序
   */
  sortable?: boolean | 'custom';
  /**
   * 自定义排序方法
   */
  sortMethod?: (a: any, b: any) => number;
  /**
   * 格式化函数
   */
  formatter?: (row: any, column: TableColumn, cellValue: any, index: number) => string;
  /**
   * 是否显示列
   */
  visible?: boolean;
  /**
   * 列 className
   */
  className?: string;
  /**
   * 列头 className
   */
  headerClassName?: string;
  /**
   * 列头样式
   */
  headerStyle?: Record<string, any>;
  /**
   * 单元格样式
   */
  cellStyle?: Record<string, any> | ((row: any, column: TableColumn, cellValue: any, index: number) => Record<string, any>);
}

/**
 * 表格组件 Props
 */
export interface UdpTableProps {
  /**
   * 数据列表
   */
  data: any[];
  /**
   * 列配置
   */
  columns: TableColumn[];
  /**
   * 高度
   */
  height?: string | number;
  /**
   * 最大高度
   */
  maxHeight?: string | number;
  /**
   * 是否带边框
   */
  border?: boolean;
  /**
   * 是否显示斑马纹
   */
  stripe?: boolean;
  /**
   * 尺寸
   */
  size?: ComponentSize;
  /**
   * 行的 className 的回调方法
   */
  rowClassName?: string | ((row: any, rowIndex: number) => string);
  /**
   * 行的 style 的回调方法
   */
  rowStyle?: Record<string, any> | ((row: any, rowIndex: number) => Record<string, any>);
  /**
   * 单元格 className 的回调方法
   */
  cellClassName?: string | ((row: any, column: TableColumn, cellValue: any, index: number) => string);
  /**
   * 是否显示合计行
   */
  showSummary?: boolean;
  /**
   * 合计行第一列的文本
   */
  sumText?: string;
  /**
   * 合计行计算方法
   */
  summaryMethod?: (columns: TableColumn[], data: any[]) => string[];
  /**
   * 是否合并行或列
   */
  spanMethod?: (row: any, column: TableColumn, rowIndex: number, columnIndex: number) => number | { rowspan: number; colspan: number };
  /**
   * 展开行
   */
  expandRowKeys?: any[];
  /**
   * 默认排序
   */
  defaultSort?: { prop: string; order: 'ascending' | 'descending' };
}

/**
 * 对话框组件 Props
 */
export interface UdpDialogProps {
  /**
   * 对话框是否可见
   */
  modelValue: boolean;
  /**
   * 对话框标题
   */
  title?: string;
  /**
   * 对话框宽度
   */
  width?: string | number;
  /**
   * 是否全屏
   */
  fullscreen?: boolean;
  /**
   * 对话框顶部距离
   */
  top?: string;
  /**
   * 是否显示关闭按钮
   */
  showClose?: boolean;
  /**
   * 是否可以通过点击 modal 关闭 Dialog
   */
  closeOnClickModal?: boolean;
  /**
   * 是否可以通过按下 ESC 关闭 Dialog
   */
  closeOnPressEscape?: boolean;
  /**
   * 是否显示遮罩层
   */
  modal?: boolean;
  /**
   * 自定义遮罩层类名
   */
  modalClass?: string;
  /**
   * 是否在遮罩层上关闭 Dialog
   */
  appendToBody?: boolean;
  /**
   * 是否锁定屏幕滚动
   */
  lockScroll?: boolean;
  /**
   * Dialog 自定义类名
   */
  customClass?: string;
  /**
   * 是否开启拖拽
   */
  draggable?: boolean;
  /**
   * 是否在关闭时销毁元素
   */
  destroyOnClose?: boolean;
}

/**
 * 消息类型
 */
export type MessageType = 'success' | 'warning' | 'info' | 'error';

/**
 * 消息配置
 */
export interface MessageConfig {
  /**
   * 消息内容
   */
  message: string | VNode;
  /**
   * 消息类型
   */
  type?: MessageType;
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
   * 自定义图标
   */
  icon?: string | object;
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
  /**
   * 是否在组件挂载时显示
   */
  appendTo?: string | HTMLElement;
}

/**
 * 通知配置
 */
export interface NotificationConfig extends Omit<MessageConfig, 'offset'> {
  /**
   * 标题
   */
  title?: string;
  /**
   * 自定义位置
   */
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  /**
   * 自定义类名
   */
  customClass?: string;
}

/**
 * 迷你消息提示（PopupMessage）配置
 */
export interface PopupMessageConfig {
  /**
   * 消息内容
   */
  content: string | VNode;
  /**
   * 自动关闭延迟时间（毫秒）
   */
  duration?: number;
}
