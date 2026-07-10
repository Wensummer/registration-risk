import { acceptHMRUpdate, defineStore } from 'pinia';

export type DictType = 'base' | 'custom' | 'sql' | 'tree';

export type DictItem = {
  id: string;
  itemCode: string;
  itemValue: string;
};

type DictMap = Record<string, DictItem[]>;

interface DictState {
  /**
   * 账号信息
   */
  dictMap: Record<DictType, DictMap>;
  loadingKeys: Set<string>;
}

/**
 * @zh_CN 字典信息相关
 */
export const useDictStore = defineStore('dict', {
  state: (): DictState => ({
    dictMap: {
      base: {},
      custom: {},
      sql: {},
      tree: {},
    },
    // 记录正在加载中的 key (格式: type:code)，防止并发请求
    loadingKeys: new Set<string>(),
  }),
  getters: {
    getDict(state) {
      return (code: string, type: DictType = 'base') => {
        return state.dictMap[type]?.[code] || [];
      };
    },
  },
  actions: {
    setDict(code: string, value: DictItem[], type: DictType = 'base') {
      // 设置字典信息
      this.dictMap[type] = {
        ...this.dictMap[type],
        [code]: value,
      };
      // 加载完成，移除 loading 标记
      this.loadingKeys.delete(`${type}:${code}`);
    },
    markAsLoading(code: string, type: DictType = 'base') {
      this.loadingKeys.add(`${type}:${code}`);
    },
    removeLoading(code: string, type: DictType = 'base') {
      this.loadingKeys.delete(`${type}:${code}`);
    },
    isLoading(code: string, type: DictType = 'base') {
      return this.loadingKeys.has(`${type}:${code}`);
    },
  },
});

// 解决热更新问题
const hot = import.meta.hot;
if (hot) {
  hot.accept(acceptHMRUpdate(useDictStore, hot));
}
