<script setup lang="ts">
import type { ElTable } from 'element-plus';

import type { TableColumn, TableData, TableProps } from './types';

import { computed, ref, unref, watch } from 'vue';

import { useAccess } from '@udp/access';

import { Delete } from '@element-plus/icons-vue';

import { Card } from '../../card';
import { Icon } from '../../icon';
import ColumnSetting from './column-setting.vue';

defineOptions({
  name: 'Table',
});

const props = withDefaults(defineProps<TableProps>(), {
  data: () => [],
  columns: () => [],
  height: '100%',
  loading: false,
  border: false,
  stripe: true,
  fit: true,
  showHeader: true,
  highlightCurrentRow: false,
  size: 'default',
  emptyText: '暂无数据',
  emptyImage: '',
  tooltipEffect: 'dark',
  showSummary: false,
  sumText: '合计',
  selectOnIndeterminate: true,
  indent: 16,
  lazy: false,
  headerCellClassName: 'table-header-cell-class',

  // 功能配置
  selection: false,
  selectionWidth: 55,
  selectionFixed: false,

  showBatchDelete: false,
  showIndex: false,
  indexLabel: '序号',
  indexWidth: 60,
  indexFixed: false,

  showExpand: false,

  showAction: false,
  actionLabel: '操作',
  actionWidth: undefined,
  actionMinWidth: 120,
  actionFixed: 'right',
  actionAlign: 'left',

  // 操作列按钮配置
  columnActionBtns: () => [],
  maxVisibleActionBtns: 3,

  showEdit: true,
  showView: false,
  showDelete: true,

  showTopActions: true,
  showToolbar: false,
  showRefresh: true,
  showSetting: true,
  showLayout: true,
  layoutType: 'table',

  showPagination: false,

  virtual: false,
});

const emit = defineEmits<{
  cellClick: [row: TableData, column: any, cell: HTMLElement, event: Event];
  cellDblclick: [row: TableData, column: any, cell: HTMLElement, event: Event];
  cellMouseEnter: [
    row: TableData,
    column: any,
    cell: HTMLElement,
    event: Event,
  ];
  cellMouseLeave: [
    row: TableData,
    column: any,
    cell: HTMLElement,
    event: Event,
  ];
  currentChange: [currentRow: TableData, oldCurrentRow: TableData];
  currentPageChange: [page: number];
  dataLayout: [value: string];
  expandChange: [row: TableData, expandedRows: TableData[]];
  filterChange: [filters: any];
  headerClick: [column: any, event: Event];
  headerContextmenu: [column: any, event: Event];
  headerDragend: [
    newWidth: number,
    oldWidth: number,
    column: any,
    event: Event,
  ];
  refresh: [];
  rowClick: [row: TableData, column: any, event: Event];
  rowContextmenu: [row: TableData, column: any, event: Event];
  rowDblclick: [row: TableData, column: any, event: Event];
  select: [selection: TableData[], row: TableData];
  selectAll: [selection: TableData[]];
  selectionChange: [selection: TableData[]];
  setting: [];
  sizeChange: [size: number];
  sortChange: [data: { column: any; order: string; prop: string }];
}>();

const currentLayoutType = ref(props.layoutType);

const tableRef = ref<InstanceType<typeof ElTable>>();
const selectedRows = ref<TableData[]>([]);
const showColumnSetting = ref(false);
const currentColumns = ref<TableColumn[]>([]);

// 初始化当前列数据
watch(
  () => props.columns,
  (newColumns) => {
    if (newColumns.length > 0) {
      currentColumns.value = [...newColumns];
    }
  },
  { immediate: true, deep: true },
);

// 计算属性
const normalizedColumns = computed(() => {
  return currentColumns.value
    .filter((column) => column !== null && column !== undefined) // 过滤掉 null 和 undefined
    .map((column) => ({
      showOverflowTooltip: true,
      align: 'left',
      headerAlign: 'left',
      resizable: true,
      ...column,
    }));
});

// 获取每一行可见的操作按钮
const getVisibleActionButtons = (row: TableData, _index: number) => {
  if (!props.columnActionBtns || props.columnActionBtns.length === 0) {
    return { mainButtons: [], moreButtons: [] };
  }

  // 过滤出可见的按钮
  const visibleButtons = props.columnActionBtns.filter(
    (btn) =>
      btn.show === undefined ||
      (typeof btn.show === 'function' ? btn.show(row) : btn.show),
  );

  // 过滤出有权限的按钮
  const { hasAccessByCodes } = useAccess();
  const accessButtons = visibleButtons.filter((btn) => {
    if (btn.access) {
      return hasAccessByCodes(btn.access);
    }
    return true;
  });

  // 如果可见按钮数量小于等于最大显示数量，则全部显示在主区域
  if (accessButtons.length <= props.maxVisibleActionBtns) {
    return { mainButtons: accessButtons, moreButtons: [] };
  }

  // 否则分为主按钮和更多按钮
  return {
    mainButtons: accessButtons.slice(0, props.maxVisibleActionBtns - 1),
    moreButtons: accessButtons.slice(props.maxVisibleActionBtns - 1),
  };
};

// 处理可能的 Ref 类型的 pagination
const normalizedPagination = computed(() => {
  return props.pagination ? unref(props.pagination) : undefined;
});

// 处理可能的 Ref 类型的 data 和 loading
const normalizedData = computed(() => unref(props.data));
const normalizedLoading = computed(() => unref(props.loading));

// 方法
const handleRefresh = () => {
  emit('refresh');
};

const handleSetting = () => {
  showColumnSetting.value = true;
  emit('setting');
};

const handleColumnSettingSave = (newColumns: TableColumn[]) => {
  if (props.saveColumnConfig) {
    console.log(12_112_121, typeof props.saveColumnConfig);
    const columnProps = newColumns.map((column, index) => {
      return {
        prop: column.prop,
        sort: index,
        hidden: column.hidden,
      };
    });
    props.saveColumnConfig(columnProps).then((res: boolean) => {
      if (res) {
        currentColumns.value = [...newColumns];
        showColumnSetting.value = false;
      }
    });
  } else {
    currentColumns.value = [...newColumns];
    showColumnSetting.value = false;
  }
};

const handleLayout = (value: string) => {
  emit('dataLayout', value);
};

const handleBatchDelete = () => {
  if (props.onBatchDelete) {
    props.onBatchDelete(selectedRows.value);
  }
};

const handleSelect = (selection: TableData[], row: TableData) => {
  selectedRows.value = selection;
  emit('select', selection, row);
};

const handleSelectAll = (selection: TableData[]) => {
  selectedRows.value = selection;
  emit('selectAll', selection);
};

const handleSelectionChange = (selection: TableData[]) => {
  selectedRows.value = selection;
  emit('selectionChange', selection);
};

const handleCellMouseEnter = (
  row: TableData,
  column: any,
  cell: HTMLElement,
  event: Event,
) => {
  emit('cellMouseEnter', row, column, cell, event);
};

const handleCellMouseLeave = (
  row: TableData,
  column: any,
  cell: HTMLElement,
  event: Event,
) => {
  emit('cellMouseLeave', row, column, cell, event);
};

const handleCellClick = (
  row: TableData,
  column: any,
  cell: HTMLElement,
  event: Event,
) => {
  emit('cellClick', row, column, cell, event);
};

const handleCellDblclick = (
  row: TableData,
  column: any,
  cell: HTMLElement,
  event: Event,
) => {
  emit('cellDblclick', row, column, cell, event);
};

const handleRowClick = (row: TableData, column: any, event: Event) => {
  emit('rowClick', row, column, event);
};

const handleRowContextmenu = (row: TableData, column: any, event: Event) => {
  emit('rowContextmenu', row, column, event);
};

const handleRowDblclick = (row: TableData, column: any, event: Event) => {
  emit('rowDblclick', row, column, event);
};

const handleHeaderClick = (column: any, event: Event) => {
  emit('headerClick', column, event);
};

const handleHeaderContextmenu = (column: any, event: Event) => {
  emit('headerContextmenu', column, event);
};

const handleSortChange = (data: {
  column: any;
  order: string;
  prop: string;
}) => {
  emit('sortChange', data);
};

const handleFilterChange = (filters: any) => {
  emit('filterChange', filters);
};

const handleCurrentChange = (
  currentRow: TableData,
  oldCurrentRow: TableData,
) => {
  emit('currentChange', currentRow, oldCurrentRow);
};

const handleHeaderDragend = (
  newWidth: number,
  oldWidth: number,
  column: any,
  event: Event,
) => {
  emit('headerDragend', newWidth, oldWidth, column, event);
};

const handleExpandChange = (row: TableData, expandedRows: TableData[]) => {
  emit('expandChange', row, expandedRows);
};

const handleSizeChange = (size: number) => {
  emit('sizeChange', size);
};

const handleCurrentPageChange = (page: number) => {
  emit('currentPageChange', page);
};

// 2026年6月5日 fjl modify 序号根据分页自动计算
const defaultIndexMethod = (index: number) => {
  const pagination = normalizedPagination.value;
  if (pagination) {
    return (pagination.currentPage - 1) * pagination.pageSize + index + 1;
  }
  return index + 1;
};

// 暴露方法
const clearSelection = () => {
  tableRef.value?.clearSelection();
  selectedRows.value = [];
};

const toggleRowSelection = (row: TableData, selected?: boolean) => {
  tableRef.value?.toggleRowSelection(row, selected);
};

const toggleAllSelection = () => {
  tableRef.value?.toggleAllSelection();
};

const setCurrentRow = (row: TableData) => {
  tableRef.value?.setCurrentRow(row);
};

const clearSort = () => {
  tableRef.value?.clearSort();
};

const clearFilter = (columnKey?: string[]) => {
  tableRef.value?.clearFilter(columnKey);
};

const doLayout = () => {
  console.warn('🚀 ~ file: table.vue:315 ~ doLayout ~ tableRef.value:');
  tableRef.value?.doLayout();
};

const sort = (prop: string, order: string) => {
  tableRef.value?.sort(prop, order);
};

const scrollTo = (options: number | ScrollToOptions, yCoord?: number) => {
  tableRef.value?.scrollTo(options, yCoord);
};

const setScrollTop = (top: number) => {
  tableRef.value?.setScrollTop(top);
};

const setScrollLeft = (left: number) => {
  tableRef.value?.setScrollLeft(left);
};

defineExpose({
  tableRef,
  selectedRows,
  clearSelection,
  toggleRowSelection,
  toggleAllSelection,
  setCurrentRow,
  clearSort,
  clearFilter,
  doLayout,
  sort,
  scrollTo,
  setScrollTop,
  setScrollLeft,
  openColumnSetting: handleSetting,
  normalizedColumns,
});
</script>

<template>
  <div class="base-table flex w-full flex-1 flex-col overflow-y-hidden">
    <!-- 表格工具栏 -->
    <div
      v-if="showTopActions || showToolbar"
      class="table-toolbar mb-4 mt-3 flex items-center justify-between"
    >
      <div v-if="showTopActions" class="left-tools flex-1">
        <slot name="top-actions"></slot>
        <el-button
          v-if="selection && showBatchDelete"
          type="danger"
          :icon="Delete"
          @click="handleBatchDelete"
        >
          删除
        </el-button>
      </div>
      <div
        v-if="showToolbar"
        class="right-tools flex items-center gap-2 pr-[2px] pt-[1px]"
      >
        <button
          v-if="showSetting"
          class="bg-background pointer group/button relative flex h-[var(--base-height)] w-[var(--base-height)] cursor-pointer items-center justify-center overflow-hidden rounded-lg border-[1px] border-[#E6E6E6] duration-300 after:absolute after:scale-0 after:text-nowrap after:text-sm after:text-[hsl(var(--primary))] after:duration-200 after:content-['列设置'] hover:w-[72px] hover:border-[hsl(var(--primary))] hover:after:scale-100 active:scale-90 dark:border-gray-700"
          @click="handleSetting"
        >
          <Icon
            class="delay-50 w-14 text-[#999999] duration-200 group-hover/button:-scale-0"
            name="hx-line-built-in:settings-line"
          />
        </button>
        <button
          v-if="showRefresh"
          class="bg-#ffffff pointer group/button relative flex h-[var(--base-height)] w-[var(--base-height)] cursor-pointer items-center justify-center overflow-hidden rounded-lg border-[1px] border-[#E6E6E6] duration-300 after:absolute after:scale-0 after:text-nowrap after:text-sm after:text-[hsl(var(--primary))] after:duration-200 after:content-['刷新'] hover:w-[72px] hover:border-[hsl(var(--primary))] hover:after:scale-100 active:scale-90 dark:border-gray-700"
          @click="handleRefresh"
        >
          <Icon
            class="delay-50 w-14 text-[#999999] duration-200 group-hover/button:-scale-0"
            name="hx-line-built-in:refresh-line"
          />
        </button>
        <el-radio-group
          v-if="showLayout"
          v-model="currentLayoutType"
          @change="handleLayout"
        >
          <el-radio-button label="table" value="table">
            <Icon name="hx-line-built-in:list-top" size="18" />
          </el-radio-button>
          <el-radio-button label="card" value="card">
            <Icon name="hx-line-built-in:dashboard-line" size="18" />
          </el-radio-button>
        </el-radio-group>
      </div>
    </div>

    <!-- 表格主体 -->
    <section
      v-if="currentLayoutType === 'table'"
      class="w-full flex-1 overflow-y-hidden"
    >
      <el-table
        v-if="!virtual"
        ref="tableRef"
        v-loading="normalizedLoading"
        :data="normalizedData"
        :height="height"
        :max-height="maxHeight"
        :stripe="stripe"
        :border="border"
        :size="size"
        :fit="fit"
        :show-header="showHeader"
        :highlight-current-row="highlightCurrentRow"
        :current-row-key="currentRowKey"
        :row-class-name="rowClassName"
        :row-style="rowStyle"
        :cell-class-name="cellClassName"
        :cell-style="cellStyle"
        :header-row-class-name="headerRowClassName"
        :header-row-style="headerRowStyle"
        :header-cell-class-name="headerCellClassName"
        :header-cell-style="headerCellStyle"
        :row-key="rowKey"
        :empty-text="emptyText"
        :default-expand-all="defaultExpandAll"
        :expand-row-keys="expandRowKeys"
        :default-sort="defaultSort"
        :tooltip-effect="tooltipEffect"
        :show-summary="showSummary"
        :sum-text="sumText"
        :summary-method="summaryMethod"
        :span-method="spanMethod"
        :select-on-indeterminate="selectOnIndeterminate"
        :indent="indent"
        :lazy="lazy"
        :load="load"
        :tree-props="treeProps"
        @select="handleSelect"
        @select-all="handleSelectAll"
        @selection-change="handleSelectionChange"
        @cell-mouse-enter="handleCellMouseEnter"
        @cell-mouse-leave="handleCellMouseLeave"
        @cell-click="handleCellClick"
        @cell-dblclick="handleCellDblclick"
        @row-click="handleRowClick"
        @row-contextmenu="handleRowContextmenu"
        @row-dblclick="handleRowDblclick"
        @header-click="handleHeaderClick"
        @header-contextmenu="handleHeaderContextmenu"
        @sort-change="handleSortChange"
        @filter-change="handleFilterChange"
        @current-change="handleCurrentChange"
        @header-dragend="handleHeaderDragend"
        @expand-change="handleExpandChange"
      >
        <template #empty>
          <slot name="empty">
            <el-empty :description="emptyText" :image="emptyImage" />
          </slot>
        </template>
        <!-- 展开列 -->
        <el-table-column v-if="showExpand" type="expand">
          <template #default="scope">
            <slot name="expand" v-bind="scope"></slot>
          </template>
        </el-table-column>

        <!-- 多选列 -->
        <el-table-column
          v-if="selection"
          type="selection"
          :width="selectionWidth"
          :fixed="selectionFixed"
          :selectable="selectable"
        />

        <!-- 序号列 -->
        <el-table-column
          v-if="showIndex"
          type="index"
          :label="indexLabel"
          :width="indexWidth"
          :fixed="indexFixed"
          :index="indexMethod || defaultIndexMethod"
        />

        <!-- 动态列 -->
        <template v-for="column in normalizedColumns" :key="column.prop">
          <el-table-column
            v-if="!column.hidden"
            :prop="column.prop"
            :label="column.label"
            :width="column.width"
            :min-width="column.minWidth"
            :fixed="column.fixed"
            :render-header="column.renderHeader"
            :sortable="column.sortable"
            :sort-method="column.sortMethod"
            :sort-by="column.sortBy"
            :sort-orders="column.sortOrders"
            :resizable="column.resizable"
            :formatter="column.formatter"
            :show-overflow-tooltip="column.showOverflowTooltip"
            :align="column.align"
            :header-align="column.headerAlign || column.align"
            :class-name="column.className"
            :label-class-name="column.labelClassName"
            :filters="column.filters"
            :filter-placement="column.filterPlacement"
            :filter-multiple="column.filterMultiple"
            :filter-method="column.filterMethod"
            :filtered-value="column.filteredValue"
          >
            <template #default="scope" v-if="column.slot || column.render">
              <!-- 插槽渲染 -->
              <slot
                v-if="column.slot"
                :name="column.slot"
                v-bind="scope"
              ></slot>
              <!-- 自定义渲染函数 -->
              <component
                v-else-if="column.render"
                :is="column.render"
                v-bind="scope"
              />
            </template>

            <template #header="scope" v-if="column.headerSlot">
              <slot :name="column.headerSlot" v-bind="scope"></slot>
            </template>
          </el-table-column>
        </template>

        <!-- 操作列 -->
        <el-table-column
          v-if="showAction"
          :label="actionLabel"
          :width="actionWidth"
          :min-width="actionMinWidth"
          :fixed="actionFixed"
          :align="actionAlign"
          class-name="action-column"
        >
          <template #default="scope">
            <slot name="action" v-bind="scope">
              <!-- 自定义操作按钮列表 -->
              <template v-if="columnActionBtns && columnActionBtns.length > 0">
                <!-- 显示主按钮 -->
                <template
                  v-for="(btn, btnIndex) in getVisibleActionButtons(
                    scope.row,
                    scope.$index,
                  ).mainButtons"
                  :key="btnIndex"
                >
                  <el-button
                    :type="btn.type || 'primary'"
                    :link="btn.link !== false"
                    :icon="btn.icon"
                    :disabled="
                      typeof btn.disabled === 'function'
                        ? btn.disabled(scope.row)
                        : btn.disabled
                    "
                    @click="btn.onClick && btn.onClick(scope.row, scope.$index)"
                  >
                    {{ btn.text }}
                  </el-button>
                </template>

                <!-- 如果有更多按钮，则显示"更多"下拉菜单 -->
                <el-popover
                  v-if="
                    getVisibleActionButtons(scope.row, scope.$index).moreButtons
                      .length > 0
                  "
                  placement="bottom"
                  :width="100"
                  trigger="hover"
                  popper-style="min-width: 100px"
                >
                  <template #reference>
                    <el-button type="primary" link>更多</el-button>
                  </template>
                  <div class="flex flex-col items-center gap-2">
                    <!-- 显示更多按钮 -->
                    <template
                      v-for="(btn, btnIndex) in getVisibleActionButtons(
                        scope.row,
                        scope.$index,
                      ).moreButtons"
                      :key="btnIndex"
                    >
                      <el-button
                        :type="btn.type || 'primary'"
                        :link="btn.link !== false"
                        :icon="btn.icon"
                        :disabled="
                          typeof btn.disabled === 'function'
                            ? btn.disabled(scope.row)
                            : btn.disabled
                        "
                        :class="{ '!ml-0': btnIndex !== 0 }"
                        @click="
                          btn.onClick && btn.onClick(scope.row, scope.$index)
                        "
                      >
                        {{ btn.text }}
                      </el-button>
                    </template>
                  </div>
                </el-popover>
              </template>

              <!-- 默认操作按钮 -->
              <template v-else>
                <el-button
                  v-if="showEdit && onEdit"
                  type="primary"
                  link
                  @click="onEdit(scope.row, scope.$index)"
                >
                  编辑
                </el-button>
                <el-button
                  v-if="showView && onView"
                  type="primary"
                  link
                  @click="onView(scope.row, scope.$index)"
                >
                  查看
                </el-button>
                <el-button
                  v-if="showDelete && onDelete"
                  type="danger"
                  link
                  @click="onDelete(scope.row, true)"
                >
                  删除
                </el-button>
              </template>
            </slot>
          </template>
        </el-table-column>
      </el-table>
      <el-table-v2
        v-else
        ref="tableRef"
        v-loading="normalizedLoading"
        :data="normalizedData"
        :height="height"
        :max-height="maxHeight"
        :stripe="stripe"
        :border="border"
        :size="size"
        :fit="fit"
        :show-header="showHeader"
        :highlight-current-row="highlightCurrentRow"
        :current-row-key="currentRowKey"
        :row-class-name="rowClassName"
        :row-style="rowStyle"
        :cell-class-name="cellClassName"
        :cell-style="cellStyle"
        :header-row-class-name="headerRowClassName"
        :header-row-style="headerRowStyle"
        :header-cell-class-name="headerCellClassName"
        :header-cell-style="headerCellStyle"
        :row-key="rowKey"
        :empty-text="emptyText"
        :default-expand-all="defaultExpandAll"
        :expand-row-keys="expandRowKeys"
        :default-sort="defaultSort"
        :tooltip-effect="tooltipEffect"
        :show-summary="showSummary"
        :sum-text="sumText"
        :summary-method="summaryMethod"
        :span-method="spanMethod"
        :select-on-indeterminate="selectOnIndeterminate"
        :indent="indent"
        :lazy="lazy"
        :load="load"
        :tree-props="treeProps"
        @select="handleSelect"
        @select-all="handleSelectAll"
        @selection-change="handleSelectionChange"
        @cell-mouse-enter="handleCellMouseEnter"
        @cell-mouse-leave="handleCellMouseLeave"
        @cell-click="handleCellClick"
        @cell-dblclick="handleCellDblclick"
        @row-click="handleRowClick"
        @row-contextmenu="handleRowContextmenu"
        @row-dblclick="handleRowDblclick"
        @header-click="handleHeaderClick"
        @header-contextmenu="handleHeaderContextmenu"
        @sort-change="handleSortChange"
        @filter-change="handleFilterChange"
        @current-change="handleCurrentChange"
        @header-dragend="handleHeaderDragend"
        @expand-change="handleExpandChange"
      >
        <template #empty>
          <slot name="empty">
            <el-empty :description="emptyText" :image="emptyImage" />
          </slot>
        </template>
        <!-- 展开列 -->
        <el-table-column v-if="showExpand" type="expand">
          <template #default="scope">
            <slot name="expand" v-bind="scope"></slot>
          </template>
        </el-table-column>

        <!-- 多选列 -->
        <el-table-column
          v-if="selection"
          type="selection"
          :width="selectionWidth"
          :fixed="selectionFixed"
          :selectable="selectable"
        />

        <!-- 序号列 -->
        <el-table-column
          v-if="showIndex"
          type="index"
          :label="indexLabel"
          :width="indexWidth"
          :fixed="indexFixed"
          :index="indexMethod || defaultIndexMethod"
        />

        <!-- 动态列 -->
        <template v-for="column in normalizedColumns" :key="column.prop">
          <el-table-column
            v-if="!column.hidden"
            :prop="column.prop"
            :label="column.label"
            :width="column.width"
            :min-width="column.minWidth"
            :fixed="column.fixed"
            :render-header="column.renderHeader"
            :sortable="column.sortable"
            :sort-method="column.sortMethod"
            :sort-by="column.sortBy"
            :sort-orders="column.sortOrders"
            :resizable="column.resizable"
            :formatter="column.formatter"
            :show-overflow-tooltip="column.showOverflowTooltip"
            :align="column.align"
            :header-align="column.headerAlign || column.align"
            :class-name="column.className"
            :label-class-name="column.labelClassName"
            :filters="column.filters"
            :filter-placement="column.filterPlacement"
            :filter-multiple="column.filterMultiple"
            :filter-method="column.filterMethod"
            :filtered-value="column.filteredValue"
          >
            <template #default="scope" v-if="column.slot || column.render">
              <!-- 插槽渲染 -->
              <slot
                v-if="column.slot"
                :name="column.slot"
                v-bind="scope"
              ></slot>
              <!-- 自定义渲染函数 -->
              <component
                v-else-if="column.render"
                :is="column.render"
                v-bind="scope"
              />
            </template>

            <template #header="scope" v-if="column.headerSlot">
              <slot :name="column.headerSlot" v-bind="scope"></slot>
            </template>
          </el-table-column>
        </template>

        <!-- 操作列 -->
        <el-table-column
          v-if="showAction"
          :label="actionLabel"
          :width="actionWidth"
          :min-width="actionMinWidth"
          :fixed="actionFixed"
          :align="actionAlign"
          class-name="action-column"
        >
          <template #default="scope">
            <slot name="action" v-bind="scope">
              <!-- 自定义操作按钮列表 -->
              <template v-if="columnActionBtns && columnActionBtns.length > 0">
                <!-- 显示主按钮 -->
                <template
                  v-for="(btn, btnIndex) in getVisibleActionButtons(
                    scope.row,
                    scope.$index,
                  ).mainButtons"
                  :key="btnIndex"
                >
                  <el-button
                    :type="btn.type || 'primary'"
                    :link="btn.link !== false"
                    :icon="btn.icon"
                    :disabled="
                      typeof btn.disabled === 'function'
                        ? btn.disabled(scope.row)
                        : btn.disabled
                    "
                    @click="btn.onClick && btn.onClick(scope.row, scope.$index)"
                  >
                    {{ btn.text }}
                  </el-button>
                </template>

                <!-- 如果有更多按钮，则显示"更多"下拉菜单 -->
                <el-popover
                  v-if="
                    getVisibleActionButtons(scope.row, scope.$index).moreButtons
                      .length > 0
                  "
                  placement="bottom"
                  :width="100"
                  trigger="hover"
                  popper-style="min-width: 100px"
                >
                  <template #reference>
                    <el-button type="primary" link>更多</el-button>
                  </template>
                  <div class="flex flex-col items-center gap-2">
                    <!-- 显示更多按钮 -->
                    <template
                      v-for="(btn, btnIndex) in getVisibleActionButtons(
                        scope.row,
                        scope.$index,
                      ).moreButtons"
                      :key="btnIndex"
                    >
                      <el-button
                        :type="btn.type || 'primary'"
                        :link="btn.link !== false"
                        :icon="btn.icon"
                        :disabled="
                          typeof btn.disabled === 'function'
                            ? btn.disabled(scope.row)
                            : btn.disabled
                        "
                        :class="{ '!ml-0': btnIndex !== 0 }"
                        @click="
                          btn.onClick && btn.onClick(scope.row, scope.$index)
                        "
                      >
                        {{ btn.text }}
                      </el-button>
                    </template>
                  </div>
                </el-popover>
              </template>

              <!-- 默认操作按钮 -->
              <template v-else>
                <el-button
                  v-if="showEdit && onEdit"
                  type="primary"
                  link
                  @click="onEdit(scope.row, scope.$index)"
                >
                  编辑
                </el-button>
                <el-button
                  v-if="showView && onView"
                  type="primary"
                  link
                  @click="onView(scope.row, scope.$index)"
                >
                  查看
                </el-button>
                <el-button
                  v-if="showDelete && onDelete"
                  type="danger"
                  link
                  @click="onDelete(scope.row, true)"
                >
                  删除
                </el-button>
              </template>
            </slot>
          </template>
        </el-table-column>
      </el-table-v2>
    </section>
    <!-- 卡片主体 -->
    <section
      v-else-if="currentLayoutType === 'card' && cardOptions"
      class="w-full flex-1 overflow-y-auto pt-1"
      v-loading="normalizedLoading"
    >
      <div
        v-if="normalizedData.length > 0"
        class="grid h-full w-full auto-rows-min gap-5 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        <Card
          v-for="(item, index) in normalizedData"
          :key="item.id"
          :card-options="cardOptions"
          :data="item"
          :index="index"
        >
          <template #card-item>
            <slot name="card-item" v-bind="{ row: item, $index: index }"></slot>
          </template>
          <template #card-title>
            <slot
              name="card-title"
              v-bind="{ row: item, $index: index }"
            ></slot>
          </template>
          <template #card-icon>
            <slot name="card-icon" v-bind="{ row: item, $index: index }"></slot>
          </template>
          <template #card-actions="{ isHover }">
            <slot
              name="card-actions"
              v-bind="{ row: item, $index: index, isHover }"
            ></slot>
          </template>
        </Card>
      </div>
      <el-empty
        v-else
        class="h-full w-full leading-[60px]"
        :description="emptyText"
        :image="emptyImage"
      />
    </section>

    <!-- 分页 -->
    <el-pagination
      v-if="showPagination && normalizedPagination"
      v-model:current-page="normalizedPagination.currentPage"
      v-model:page-size="normalizedPagination.pageSize"
      :page-sizes="normalizedPagination.pageSizes"
      :total="normalizedPagination.total"
      :layout="normalizedPagination.layout"
      :background="normalizedPagination.background"
      :small="normalizedPagination.small"
      :hide-on-single-page="normalizedPagination.hideOnSinglePage"
      class="mt-4"
      @size-change="handleSizeChange"
      @current-change="handleCurrentPageChange"
    />

    <!-- 列设置组件 -->
    <ColumnSetting
      v-model="showColumnSetting"
      :columns="currentColumns"
      @save="handleColumnSettingSave"
    />
  </div>
</template>

<style scoped lang="scss">
:deep(.el-table) {
  --el-table-header-bg-color: #f4f6fa;
  --el-table-header-text-color: #6b7280;
  // --el-table-text-color: #111827;
  --el-table-current-row-bg-color: var(--el-color-primary-light-8);
}

:deep(.el-table__header-wrapper),
:deep(.el-table__fixed-header-wrapper),
:deep(.el-table__header),
:deep(.el-table__header thead),
:deep(.el-table__header tr),
:deep(.el-table__header-wrapper th),
:deep(.el-table__fixed-header-wrapper th),
:deep(.el-table-v2__header-cell) {
  background-color: #f4f6fa;
}

:deep(.el-table__header-wrapper th),
:deep(.el-table__header-wrapper th .cell),
:deep(.el-table__fixed-header-wrapper th),
:deep(.el-table__fixed-header-wrapper th .cell),
:deep(.el-table-v2__header-cell) {
  color: #6b7280;
}

:global(.dark) :deep(.el-table) {
  --el-table-header-bg-color: hsl(var(--accent));
  --el-table-header-text-color: hsl(var(--muted-foreground));
  --el-table-text-color: hsl(var(--foreground));
}

:global(.dark) :deep(.el-table__header-wrapper),
:global(.dark) :deep(.el-table__fixed-header-wrapper),
:global(.dark) :deep(.el-table__header),
:global(.dark) :deep(.el-table__header thead),
:global(.dark) :deep(.el-table__header tr),
:global(.dark) :deep(.el-table__header-wrapper th),
:global(.dark) :deep(.el-table__fixed-header-wrapper th),
:global(.dark) :deep(.el-table-v2__header-cell) {
  background-color: hsl(var(--accent));
}

:global(.dark) :deep(.el-table__header-wrapper th),
:global(.dark) :deep(.el-table__header-wrapper th .cell),
:global(.dark) :deep(.el-table__fixed-header-wrapper th),
:global(.dark) :deep(.el-table__fixed-header-wrapper th .cell),
:global(.dark) :deep(.el-table-v2__header-cell) {
  color: hsl(var(--muted-foreground));
}

:global(.dark) :deep(.el-table__body-wrapper td),
:global(.dark) :deep(.el-table__body-wrapper td .cell),
:global(.dark) :deep(.el-table__fixed-body-wrapper td),
:global(.dark) :deep(.el-table__fixed-body-wrapper td .cell),
:global(.dark) :deep(.el-table-v2__row-cell) {
  color: hsl(var(--foreground));
}
</style>
