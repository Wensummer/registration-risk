import { ref, reactive, computed, watch } from 'vue';
import type { UseSearchOptions, SearchParams } from './types';

/**
 * 搜索 Hook
 * 用于管理搜索状态和逻辑
 */
export function useSearch(options: UseSearchOptions = {}) {
  const {
    initialParams = {},
    immediate = false,
    beforeSearch,
    afterSearch,
    afterReset,
  } = options;

  // 搜索参数
  const searchParams = ref<SearchParams>({ ...initialParams });

  // 搜索状态
  const searchState = reactive({
    loading: false,
    searched: false,
    lastSearchParams: {} as SearchParams,
  });

  // 计算属性
  const isSearched = computed(() => searchState.searched);
  const isLoading = computed(() => searchState.loading);
  const hasParams = computed(() => Object.keys(searchParams.value).length > 0);

  // 设置搜索参数
  const setSearchParams = (params: SearchParams) => {
    searchParams.value = { ...params };
  };

  // 更新搜索参数
  const updateSearchParams = (params: Partial<SearchParams>) => {
    searchParams.value = { ...searchParams.value, ...params };
  };

  // 清空搜索参数
  const clearSearchParams = () => {
    searchParams.value = { ...initialParams };
  };

  // 获取当前搜索参数
  const getSearchParams = (): SearchParams => {
    return { ...searchParams.value };
  };

  // 获取有效的搜索参数（过滤空值）
  const getValidSearchParams = (): SearchParams => {
    const params: SearchParams = {};

    Object.keys(searchParams.value).forEach((key) => {
      const value = searchParams.value[key];
      if (value !== undefined && value !== null && value !== '') {
        params[key] = value;
      }
    });

    return params;
  };

  // 执行搜索
  const search = async (customParams?: SearchParams): Promise<SearchParams> => {
    const finalParams = customParams || getValidSearchParams();

    // 搜索前处理
    const processedParams = beforeSearch
      ? beforeSearch(finalParams)
      : finalParams;

    try {
      searchState.loading = true;
      searchState.lastSearchParams = { ...processedParams };

      // 这里可以执行实际的搜索逻辑
      // 通常会调用 API 接口

      searchState.searched = true;

      // 搜索后处理
      if (afterSearch) {
        afterSearch(processedParams, null); // result 参数可以传入 API 返回结果
      }

      return processedParams;
    } catch (error) {
      console.error('搜索失败:', error);
      throw error;
    } finally {
      searchState.loading = false;
    }
  };

  // 重置搜索
  const reset = async (): Promise<SearchParams> => {
    clearSearchParams();
    searchState.searched = false;
    searchState.lastSearchParams = {};

    const params = getValidSearchParams();

    // 重置后处理
    if (afterReset) {
      afterReset(params);
    }

    return params;
  };

  // 重新搜索（使用上次的参数）
  const reSearch = async (): Promise<SearchParams> => {
    if (Object.keys(searchState.lastSearchParams).length > 0) {
      return search(searchState.lastSearchParams);
    }
    return search();
  };

  // 监听搜索参数变化
  const watchSearchParams = (
    callback: (params: SearchParams) => void,
    options?: { immediate?: boolean },
  ) => {
    return watch(() => searchParams.value, callback, {
      deep: true,
      ...options,
    });
  };

  // 创建搜索函数（防抖版本）
  const createDebouncedSearch = (delay = 300) => {
    let timer: NodeJS.Timeout | null = null;

    return (params?: SearchParams) => {
      if (timer) {
        clearTimeout(timer);
      }

      timer = setTimeout(() => {
        search(params);
      }, delay);
    };
  };

  // 初始化时是否立即搜索
  if (immediate && hasParams.value) {
    search();
  }

  return {
    // 状态
    searchParams,
    searchState,

    // 计算属性
    isSearched,
    isLoading,
    hasParams,

    // 方法
    search,
    reset,
    reSearch,
    setSearchParams,
    updateSearchParams,
    clearSearchParams,
    getSearchParams,
    getValidSearchParams,
    watchSearchParams,
    createDebouncedSearch,
  };
}

/**
 * 创建搜索配置项的辅助函数
 */
export function createSearchItem(config: {
  prop: string;
  label: string;
  type: string;
  showInCollapsed?: boolean;
  options?: any[];
  placeholder?: string;
  defaultValue?: any;
  searchKey?: string;
  [key: string]: any;
}) {
  return {
    showInCollapsed: true,
    ...config,
  };
}

/**
 * 批量创建搜索配置项
 */
export function createSearchItems(
  configs: Parameters<typeof createSearchItem>[0][],
) {
  return configs.map((config) => createSearchItem(config));
}
