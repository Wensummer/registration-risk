import { acceptHMRUpdate, defineStore } from 'pinia';

export interface IconPrefixOption {
  label: string;
  value: string;
}

interface IconState {
  customOptions: IconPrefixOption[];
}

export const useIconStore = defineStore('core-icon', {
  state: (): IconState => ({
    // 后端返回的自定义图标集合（动态）
    customOptions: [],
  }),
  actions: {
    setCustomPrefixes(prefixes: IconPrefixOption[]) {
      this.customOptions = prefixes;
    },
  },
  persist: true,
});

const hot = import.meta.hot;
if (hot) {
  hot.accept(acceptHMRUpdate(useIconStore, hot));
}
