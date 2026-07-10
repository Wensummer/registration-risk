// eslint-disable-next-line no-restricted-imports
import type { AccountInfo, UserInfo } from '@udp/types';

import { acceptHMRUpdate, defineStore } from 'pinia';

interface AccessState {
  /**
   * 账号信息
   */
  accountInfo: AccountInfo | null;
  /**
   * 用户信息
   */
  userInfo: null | UserInfo;
}

/**
 * @zh_CN 用户信息相关
 */
export const useUserStore = defineStore('core-user', {
  actions: {
    setUserInfo(userInfo: null | UserInfo) {
      // 设置用户信息
      this.userInfo = userInfo;
    },
    setAccountInfo(accountInfo: AccountInfo | null) {
      // 设置账号信息
      this.accountInfo = accountInfo;
    },
  },
  state: (): AccessState => ({
    accountInfo: null,
    userInfo: null,
  }),
});

// 解决热更新问题
const hot = import.meta.hot;
if (hot) {
  hot.accept(acceptHMRUpdate(useUserStore, hot));
}
