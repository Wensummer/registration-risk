import type { FormProps as ElFormProps, FormItemRule } from 'element-plus';

import type { ComputedRef, Ref } from 'vue';

// 脱敏类型
export type MaskType =
  | 'bankCard' // 银行卡
  | 'custom' // 自定义
  | 'email' // 邮箱
  | 'idCard' // 身份证
  | 'name' // 姓名
  | 'phone'; // 手机号

// 脱敏配置选项
export interface MaskConfig {
  /**
   * 自定义脱敏规则（当 type 为 'custom' 时使用）
   * @param text 原始文本
   * @param start 保留开始字符数
   * @param end 保留结束字符数
   * @returns 脱敏后的文本
   */
  customRule?: (text: string, start?: number, end?: number) => string;

  /**
   * 保留结束字符数（用于 custom 类型）
   * @default 4
   */
  end?: number;

  /**
   * 脱敏符号
   * @default '*'
   */
  maskChar?: string;

  /**
   * 保留开始字符数（用于 custom 类型）
   * @default 3
   */
  start?: number;

  /**
   * 脱敏类型
   * @default 'phone'
   */
  type?: MaskType;
}

// 表单字段类型
export type FormFieldType =
  | 'cascader'
  | 'checkbox'
  | 'checkbox-single'
  | 'color'
  | 'date'
  | 'daterange'
  | 'datetime'
  | 'icon-picker'
  | 'input'
  | 'input-tag'
  | 'number'
  | 'password'
  | 'radio'
  | 'radio-button'
  | 'rate'
  | 'select'
  | 'select-v2'
  | 'slider'
  | 'switch'
  | 'textarea'
  | 'time'
  | 'transfer'
  | 'tree-select'
  | 'upload';

// 选项接口
export interface FormOption {
  disabled?: boolean;
  label: string;
  value: any;
}

// 表单项配置接口
export interface FormItemConfig {
  // 复选框特有属性
  checkboxLabel?: string;
  // 显示条件函数
  condition?: (values: Record<string, any>) => boolean;
  // 树形选择和穿梭框的数据 - 支持响应式
  data?: any[] | ComputedRef<any[]> | Ref<any[]>;
  // 字段描述
  description?: string;
  endPlaceholder?: string;
  // FormItem的额外属性
  formItemProps?: Record<string, any>;
  gridCols?: number;
  // 是否隐藏
  hidden?: boolean;
  // 字段标签
  label: string;
  // 脱敏配置（仅在 disabled 或 readonly 时生效，适用于 input/textarea 类型）
  mask?: MaskConfig;
  // 选择类字段的选项 - 支持响应式
  options?: ComputedRef<FormOption[]> | FormOption[] | Ref<FormOption[]>;
  // 字段占位符
  placeholder?: string;
  // 字段属性名
  prop: string;
  // 组件的额外属性
  props?: Record<string, any>;

  // 是否必填
  required?: boolean;
  // 验证规则
  rules?: FormItemRule[];

  // 自定义插槽名称
  slot?: string;

  // 日期范围选择器特有属性
  startPlaceholder?: string;
  // 提示信息，显示在label旁边的tooltip中
  tooltip?: string;
  // 是否自动去除首尾空格（适用于 input 和 textarea 类型）
  trim?: boolean;

  // 字段类型
  type?: FormFieldType;

  // 上传组件特有属性
  uploadContent?: any;
}

// 表单属性类型
export type FormProps = ElFormProps;
