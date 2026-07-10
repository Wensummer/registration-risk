import type { FormItemConfig } from '../../form';

/**
 * 搜索配置项
 */
export interface SearchItemConfig extends Omit<FormItemConfig, 'rules'> {
  /** 默认值 */
  defaultValue?: any;
  /** 搜索时的字段映射，如果不设置则使用 prop */
  searchKey?: string;
  /** 是否在收缩状态下显示 */
  showInCollapsed?: boolean;
  /** 设置查询条件的宽度，支持CSS宽度值，如'300px'、'100%'等 */
  width?: string;
}

/**
 * 搜索框组件属性
 */
export interface SearchBoxProps {
  /** 按钮对齐方式 */
  buttonAlign?: 'left' | 'right';
  /** 收缩状态下显示的最大字段数 */
  collapsedRows?: number;
  /** 收缩按钮文本 */
  collapseText?: string;
  /** 每行显示的字段数 */
  columns?: number;
  /** 默认是否收缩 */
  defaultCollapsed?: boolean;
  /** 展开按钮文本 */
  expandText?: string;
  /** 是否立即搜索 */
  immediate?: boolean;
  /** 是否单条件过滤 */
  isSingleFilter?: boolean;
  /** 搜索项配置 */
  items: SearchItemConfig[];
  /** 标签宽度 */
  labelWidth?: string;
  /** 是否正在搜索 */
  loading?: boolean;
  /** 搜索参数 */
  modelValue?: Record<string, any>;
  /** 重置按钮文本 */
  resetText?: string;
  /** 搜索按钮文本 */
  searchText?: string;
  /** 是否显示收缩展开按钮 */
  showCollapse?: boolean;
  /** 是否显示重置按钮 */
  showReset?: boolean;
  /** 列数 */
  gridCols?: number;
}

/**
 * 搜索参数
 */
export interface SearchParams {
  [key: string]: any;
}

/**
 * useSearch Hook 配置
 */
export interface UseSearchOptions {
  /** 重置后的处理 */
  afterReset?: (params: SearchParams) => void;
  /** 搜索后的处理 */
  afterSearch?: (params: SearchParams, result: any) => void;
  /** 搜索前的参数处理 */
  beforeSearch?: (params: SearchParams) => SearchParams;
  /** 是否立即搜索 */
  immediate?: boolean;
  /** 初始搜索参数 */
  initialParams?: SearchParams;
}
