import type { Ref } from 'vue';

import type { DictItem, DictType } from '#/store/dict';

import { ref } from 'vue';

import { getDicItemListByDicCode } from '#/api/dic';
import { useDictStore } from '#/store/dict';

/**
 * 字典数据接口
 */
export interface DictData {
  loading: Ref<boolean>;
  getDict: (code: string, type: DictType) => DictItem[];
}

/**
 * 字典钩子函数
 * @returns 字典数据和加载方法
 */
export default function useDict(): DictData {
  // 加载状态
  const loading = ref<boolean>(false);
  const dictStore = useDictStore();

  /**
   * 获取字典数据
   * @param code 字典编码
   * @param type 字典类型
   * @returns 字典数据
   */
  const getDict = (code: string, type: DictType): DictItem[] => {
    // 先从store中获取缓存的字典数据
    const dict = dictStore.getDict(code, type);
    if (dict && dict.length > 0) {
      return dict;
    }

    // 如果没有缓存数据，则异步加载并返回空数组
    // 异步加载完成后会更新store中的数据，computed或watch会自动重新计算
    loading.value = true;

    // 使用立即执行的异步函数来加载数据
    (async () => {
      try {
        const result = await getDicItemListByDicCode({
          dicAttr: type,
          dicCode: code,
        });

        // 更新字典数据到store
        dictStore.setDict(code, result, type);
      } catch (error) {
        console.error('获取字典数据失败:', error);
      } finally {
        loading.value = false;
      }
    })();

    // 返回空数组，数据加载完成后会通过响应式更新
    return dictStore.getDict(code, type) || [];
  };

  return {
    loading,
    getDict,
  };
}
