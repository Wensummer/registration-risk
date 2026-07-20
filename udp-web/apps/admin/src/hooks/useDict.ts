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
  
  // 局部请求标记，用于在组件生命周期内防止对同一个空数据重复请求
  // 当组件销毁重建时（如第二次进入页面），此 Set 会重置，从而允许重新请求
  const localRequested = new Set<string>();

  /**
   * 获取字典数据
   * @param code 字典编码
   * @param type 字典类型
   * @returns 字典数据
   */
  const getDict = (code: string, type: DictType): DictItem[] => {
    // 1. 优先从 Store 获取数据
    const dict = dictStore.getDict(code, type);
    
    // 2. 如果有有效数据，直接返回
    if (dict && dict.length > 0) {
      return dict;
    }

    // 3. 如果正在全局加载中，暂时返回空，防止并发请求
    if (dictStore.isLoading(code, type)) {
      return [];
    }

    // 4. 检查当前组件是否已经请求过该字典
    // 如果之前请求过但结果为空（走到了这里），则不再请求，防止组件内的死循环
    if (localRequested.has(`${type}:${code}`)) {
      return [];
    }

    // 5. 发起异步加载
    // 标记当前组件已请求
    localRequested.add(`${type}:${code}`);
    // 标记全局正在加载
    dictStore.markAsLoading(code, type);
    
    loading.value = true;

    (async () => {
      try {
        const result = await getDicItemListByDicCode({
          dicAttr: type,
          dicCode: code,
        });

        // 更新字典数据到store
        // setDict 会自动移除全局 loading 标记
        dictStore.setDict(code, result, type);
        
      } catch (error) {
        console.error('获取字典数据失败:', error);
        // 失败时移除全局 loading 标记，允许其他组件尝试
        dictStore.removeLoading(code, type);
        // 可选：如果希望失败后当前组件也能重试，可以移除 localRequested
        // localRequested.delete(`${type}:${code}`);
      } finally {
        loading.value = false;
      }
    })();

    return [];
  };

  return {
    loading,
    getDict,
  };
}
