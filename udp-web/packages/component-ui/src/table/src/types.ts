import type { Component, Ref } from 'vue';

import type { CardOptions } from '../../card';

// 表格数据类型
export type TableData = Record<string, any>;

// 操作按钮类型
export interface ActionButton {
  // 其他任意属性
  [key: string]: any;
  // 按钮权限
  access?: string[];
  // 是否禁用
  disabled?: ((row: TableData) => boolean) | boolean;
  // 按钮图标
  icon?: any;
  // 是否为链接按钮
  link?: boolean;
  // 点击事件
  onClick?: (row: TableData, index?: number) => void;
  // 是否显示
  show?: ((row: TableData) => boolean) | boolean;
  // 按钮文本
  text: string;
  // 按钮类型
  type?:
    | 'danger'
    | 'default'
    | 'info'
    | 'primary'
    | 'success'
    | 'text'
    | 'warning';
}

// 表格列配置
export interface TableColumn {
  align?: 'center' | 'left' | 'right';
  className?: string;
  filteredValue?: any[];
  filterMethod?: Function;
  filterMultiple?: boolean;
  filterPlacement?: string;
  filters?: Array<{ text: string; value: any }>;
  fixed?: 'left' | 'right' | boolean;
  formatter?: Function;
  headerAlign?: 'center' | 'left' | 'right';
  headerSlot?: string;
  hidden?: boolean;
  label?: string;
  labelClassName?: string;
  minWidth?: number | string;
  prop?: string;
  render?: Component | Function;
  renderHeader?: Function;
  resizable?: boolean;
  showOverflowTooltip?: boolean;
  slot?: string;
  sort?: number;
  sortable?: 'custom' | boolean;
  sortBy?: Function | string | string[];
  sortMethod?: Function;
  sortOrders?: Array<'ascending' | 'descending' | null>;
  type?: 'expand' | 'index' | 'selection' | string;
  width?: number | string;
}

// 分页配置
export interface TablePagination {
  background?: boolean;
  currentPage: number;
  hideOnSinglePage?: boolean;
  layout?: string;
  pageSize: number;
  pageSizes?: number[];
  small?: boolean;
  total: number;
}

// 表格属性
export interface TableProps {
  actionAlign?: 'center' | 'left' | 'right';
  actionFixed?: 'left' | 'right' | boolean;
  actionLabel?: string;
  actionMinWidth?: number | string;
  actionWidth?: number | string;

  border?: boolean;
  cardOptions?: CardOptions;

  cellClassName?: Function | string;
  cellStyle?: Function | object;
  // 操作列按钮配置
  columnActionBtns?: ActionButton[];
  columns: TableColumn[];
  currentRowKey?: string;
  // 基础数据
  data: Ref<TableData[]> | TableData[];
  defaultExpandAll?: boolean;
  defaultSort?: object;
  emptyImage?: string;
  emptyText?: string;
  expandRowKeys?: any[];
  fit?: boolean;
  headerCellClassName?: Function | string;
  headerCellStyle?: Function | object;
  headerRowClassName?: Function | string;
  headerRowStyle?: Function | object;
  // 表格样式
  height?: number | string;
  highlightCurrentRow?: boolean;
  indent?: number;
  indexFixed?: 'left' | 'right' | boolean;
  indexLabel?: string;
  indexMethod?: Function;
  indexWidth?: number;
  layoutType?: 'card' | 'table';
  lazy?: boolean;
  load?: Function;
  loading?: boolean | Ref<boolean>;
  maxHeight?: number | string;
  // 最大可见操作按钮数量，超出后显示"更多"下拉菜单
  maxVisibleActionBtns?: number;
  onBatchDelete?: (rows: TableData[]) => void;
  onDelete?: (row: TableData, showConfirm: boolean) => void;
  onEdit?: (row: TableData, index: number) => void;

  onView?: (row: TableData, index: number) => void;
  pagination?: Ref<TablePagination> | TablePagination;
  rowClassName?: Function | string;
  rowKey?: Function | string;

  rowStyle?: Function | object;
  saveColumnConfig?: Function;
  selectable?: Function;
  // 选择功能
  selection?: boolean;
  selectionFixed?: 'left' | 'right' | boolean;

  selectionWidth?: number;
  selectOnIndeterminate?: boolean;
  showAction?: boolean;
  // 操作列功能
  showBatchDelete?: boolean;
  showDelete?: boolean;
  // 操作按钮
  showEdit?: boolean;
  // 展开功能
  showExpand?: boolean;
  showHeader?: boolean;

  // 序号功能
  showIndex?: boolean;
  showLayout?: boolean;
  // 分页功能
  showPagination?: boolean;
  showRefresh?: boolean;
  showSetting?: boolean;

  showSummary?: boolean;
  // 工具栏功能
  showToolbar?: boolean;
  showTopActions?: boolean;

  showView?: boolean;
  size?: 'default' | 'large' | 'small';
  spanMethod?: Function;
  stripe?: boolean;
  summaryMethod?: Function;

  sumText?: string;
  tooltipEffect?: 'dark' | 'light';

  treeProps?: object;

  virtual?: boolean;
}
