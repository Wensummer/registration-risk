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
}

/**
 * @zh_CN 字典信息相关
 */
export const useDictStore = defineStore('dict', {
  actions: {
    setDict(code: string, value: DictItem[], type: DictType = 'base') {
      // 设置字典信息
      this.dictMap[type] = {
        ...this.dictMap[type],
        [code]: value,
      };
    },
  },
  getters: {
    getDict:
      (state) =>
      (code: string, type: DictType = 'base') => {
        return state.dictMap[type]?.[code];
      },
  },
  state: (): DictState => ({
    dictMap: {
      base: {},
      custom: {},
      sql: {},
      tree: {},
    },
  }),
});

// 解决热更新问题
const hot = import.meta.hot;
if (hot) {
  hot.accept(acceptHMRUpdate(useDictStore, hot));
}
