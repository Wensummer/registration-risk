import type { TableData, TablePagination } from './types';

import { computed, onMounted, reactive, ref } from 'vue';

import { useDebounceFn } from '@vueuse/core';
import { ElMessage, ElMessageBox } from 'element-plus';

// API 配置接口
export interface TableApiConfig {
  batchDelete?: (ids: string[]) => Promise<any>;
  delete?: (id: string) => Promise<any>;
  list?: (params: any) => Promise<any>;
}

// 查询参数接口
export interface QueryParams {
  [key: string]: any;
  page?: number;
  pageSize?: number;
}

// useTable Hook 配置
export interface UseTableOptions {
  // 请求后处理数据
  afterRequest?: (data: any) => void;

  // API 配置
  api?: TableApiConfig;

  // 请求前处理参数
  beforeRequest?: (params: QueryParams) => QueryParams;

  // 数据转换函数
  dataTransform?: (data: any) => { list: TableData[]; total: number };

  // 是否立即请求数据
  immediate?: boolean;

  // 初始查询参数
  initParams?: QueryParams;

  // 错误处理
  onError?: (error: any) => void;

  // 分页配置
  pagination?: Partial<TablePagination>;

  // 行键
  rowKey?: string;

  // 是否使用 model 包裹查询参数，默认 true fjl-modify
  useModelWrap?: boolean;
}

export function useTable(options: UseTableOptions = {}) {
  const {
    rowKey = 'id',
    api = {},
    initParams = {},
    immediate = true,
    pagination: paginationConfig = {},
    dataTransform,
    beforeRequest,
    afterRequest,
    onError,
    useModelWrap = true,
  } = options;

  const searchParams = ref<QueryParams>(initParams);

  // 状态管理
  const loading = ref(false);
  const data = ref<TableData[]>([]);
  const selectedRows = ref<TableData[]>([]);

  // 分页配置
  const pagination = reactive<TablePagination>({
    currentPage: 1,
    pageSize: 10,
    total: 0,
    pageSizes: [10, 20, 50, 100],
    layout: 'total, ->, sizes, prev, pager, next, jumper',
    background: true,
    small: false,
    hideOnSinglePage: false,
    ...paginationConfig,
  });

  // 计算属性
  const hasData = computed(() => data.value.length > 0);
  const hasSelected = computed(() => selectedRows.value.length > 0);
  const selectedIds = computed(() => {
    return selectedRows.value.map(
      (row) => row[rowKey] || row.id || row._id || row.key,
    );
  });

  // 获取列表数据
  const getList = async (_params: QueryParams = {}) => {
    if (!api.list) {
      console.warn('未配置 list API');
      return;
    }

    try {
      loading.value = true;

      // 合并查询参数
      const requestParams = useModelWrap
        ? {
            model: {
              ...searchParams.value,
            },
            current: pagination.currentPage,
            size: pagination.pageSize,
          }
        : {
            ...searchParams.value,
            current: pagination.currentPage,
            size: pagination.pageSize,
          };

      // 请求前处理参数
      const finalParams = beforeRequest
        ? beforeRequest(requestParams)
        : requestParams;

      const response = await api.list(finalParams);

      let result = response;

      // 数据转换
      if (dataTransform) {
        result = dataTransform(response);
      } else if (response.data) {
        // 默认数据结构 { data: { list: [], total: 0 } }
        result = response.data;
      }

      data.value =
        result.records ||
        result.list ||
        result.data ||
        (Array.isArray(result) ? result : []) ||
        [];
      pagination.total = result.total || 0;

      // 请求后处理
      if (afterRequest) {
        afterRequest(result);
      }
    } catch (error) {
      console.error('获取列表数据失败:', error);

      if (onError) {
        onError(error);
      }
    } finally {
      loading.value = false;
    }
  };

  // 刷新数据
  const refresh = () => {
    getList();
  };

  // 重置并刷新
  const reset = () => {
    pagination.currentPage = 1;
    searchParams.value = {
      ...initParams,
    };
    getList();
  };

  // 搜索
  const search = (params: QueryParams = {}) => {
    pagination.currentPage = 1;
    searchParams.value = {
      ...params,
    };
    getList();
  };

  // 删除单条数据
  const deleteRow = useDebounceFn(
    async (row: TableData, showConfirm = true) => {
      if (!api.delete) {
        console.warn('未配置 delete API');
        return;
      }

      try {
        if (showConfirm) {
          await ElMessageBox.confirm(
            '确定要删除这条数据吗？',
            '提示',
            {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning',
            },
          );
        }

        await api.delete(row[rowKey] || row.id || row._id || row.key);
        ElMessage.success('删除成功');

        // 如果当前页只有一条数据且不是第一页，则跳转到上一页
        if (data.value.length === 1 && pagination.currentPage > 1) {
          pagination.currentPage--;
        }

        await getList();
      } catch (error) {
        console.error('删除失败:', error);
      }
    },
    300,
  );

  // 批量删除
  const batchDelete = async (rows?: TableData[], showConfirm = true) => {
    if (!api.batchDelete) {
      console.warn('未配置 batchDelete API');
      return;
    }

    const deleteRows = rows || selectedRows.value;
    if (deleteRows.length === 0) {
      ElMessage.warning('请选择要删除的数据');
      return;
    }

    try {
      if (showConfirm) {
        await ElMessageBox.confirm(
          '确定要删除这些数据吗？',
          '提示',
          {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
          },
        );
      }

      const ids = deleteRows.map(
        (row) => row[rowKey] || row.id || row._id || row.key,
      );
      await api.batchDelete(ids);
      ElMessage.success('删除成功');

      // 清空选择
      selectedRows.value = [];

      await getList();
    } catch (error) {
      if (error !== 'cancel') {
        console.error('批量删除失败:', error);
        ElMessage.error('删除失败');
      }
    }
  };

  // 分页处理
  const handleSizeChange = (size: number) => {
    pagination.pageSize = size;
    pagination.currentPage = 1;
    getList();
  };

  const handleCurrentPageChange = (page: number) => {
    pagination.currentPage = page;
    getList();
  };

  // 选择处理
  const handleSelectionChange = (selection: TableData[]) => {
    selectedRows.value = selection;
  };

  // 清空选择
  const clearSelection = () => {
    selectedRows.value = [];
  };

  // 初始化
  onMounted(() => {
    if (immediate) {
      getList();
    }
  });

  return {
    // 状态 - 直接返回 ref，Vue 会在模板中自动解包
    loading,
    data,
    selectedRows,
    pagination,

    // 计算属性
    hasData,
    hasSelected,
    selectedIds,

    // 方法
    getList,
    refresh,
    reset,
    search,
    deleteRow,
    batchDelete,
    handleSizeChange,
    handleCurrentPageChange,
    handleSelectionChange,
    clearSelection,
  };
}
