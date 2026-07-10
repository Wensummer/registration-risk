import type { RouteRecordRaw } from 'vue-router';

import type {
  MenuRecordRaw,
  RouteRecordStringComponent,
} from '@udp-core/typings';

import { acceptHMRUpdate, defineStore } from 'pinia';

type AccessToken = null | string;

// fjl modify
interface AccessState {
  /**
   * 权限码（合并所有应用的权限码，用于全局权限判断）
   */
  accessCodes: string[];
  /**
   * 按应用存储的权限码（以 applicationId 为 key）
   */
  rawAccessCodes: Record<string, string[]>;
  /**
   * 可访问的菜单列表
   */
  accessMenus: MenuRecordRaw[];
  /**
   * 原始菜单数据（包含隐藏菜单，用于传递给子应用）
   * 以 applicationId 为 key 存储每个应用的菜单
   */
  rawAccessMenus: Record<string, MenuRecordRaw[]>;
  /**
   * 可访问的路由列表
   */
  accessRoutes: RouteRecordRaw[];
  /**
   * 可访问的系统导航
   */
  accessSystemNavs: RouteRecordStringComponent[];
  /**
   * 登录 accessToken
   */
  accessToken: AccessToken;
  /**
   * 是否已经检查过权限
   */
  isAccessChecked: boolean;
  /**
   * 是否锁屏状态
   */
  isLockScreen: boolean;
  /**
   * 锁屏密码
   */
  lockScreenPassword?: string;
  /**
   * 登录是否过期
   */
  loginExpired: boolean;
  /**
   * 登录 loginId
   */
  loginId: AccessToken;
  /**
   * 登录 accessToken
   */
  refreshToken: AccessToken;
}

/**
 * @zh_CN 访问权限相关
 */
export const useAccessStore = defineStore('core-access', {
  actions: {
    getMenuByPath(path: string) {
      function findMenu(
        menus: MenuRecordRaw[],
        path: string,
      ): MenuRecordRaw | undefined {
        for (const menu of menus) {
          if (menu.path === path) {
            return menu;
          }
          if (menu.children) {
            const matched = findMenu(menu.children, path);
            if (matched) {
              return matched;
            }
          }
        }
      }
      return findMenu(this.accessMenus, path);
    },
    lockScreen(password: string) {
      this.isLockScreen = true;
      this.lockScreenPassword = password;
    },
    setAccessCodes(codes: string[]) {
      this.accessCodes = codes;
    },
    setRawAccessCodes(applicationId: string, codes: string[]) {
      this.rawAccessCodes = {
        ...this.rawAccessCodes,
        [applicationId]: codes,
      };
    },
    getRawAccessCodes(applicationId: string): string[] {
      return this.rawAccessCodes[applicationId] || [];
    },
    setAccessMenus(menus: MenuRecordRaw[]) {
      this.accessMenus = menus;
    },
    setRawAccessMenus(applicationId: string, menus: MenuRecordRaw[]) {
      this.rawAccessMenus = {
        ...this.rawAccessMenus,
        [applicationId]: menus,
      };
    },
    getRawAccessMenus(applicationId: string): MenuRecordRaw[] | undefined {
      return this.rawAccessMenus[applicationId];
    },
    setAccessRoutes(routes: RouteRecordRaw[]) {
      this.accessRoutes = routes;
    },
    setAccessToken(token: AccessToken) {
      this.accessToken = token;
      localStorage.setItem('accessToken', token as string);
    },
    setLoginId(loginId: AccessToken) {
      this.loginId = loginId;
    },
    setIsAccessChecked(isAccessChecked: boolean) {
      this.isAccessChecked = isAccessChecked;
    },
    setLoginExpired(loginExpired: boolean) {
      this.loginExpired = loginExpired;
    },
    setRefreshToken(token: AccessToken) {
      this.refreshToken = token;
    },
    setAccessSystemNavs(applications: RouteRecordStringComponent[]) {
      this.accessSystemNavs = applications;
    },
    unlockScreen() {
      this.isLockScreen = false;
      this.lockScreenPassword = undefined;
    },
  },
  persist: {
    // 持久化
    pick: [
      'accessToken',
      'loginId',
      'refreshToken',
      'isLockScreen',
      'lockScreenPassword',
    ],
  },
  state: (): AccessState => ({
    accessCodes: [],
    rawAccessCodes: {},
    accessMenus: [],
    rawAccessMenus: {},
    accessRoutes: [],
    accessSystemNavs: [],
    accessToken: null,
    loginId: null,
    isAccessChecked: false,
    isLockScreen: false,
    lockScreenPassword: undefined,
    loginExpired: false,
    refreshToken: null,
  }),
});

// 解决热更新问题
const hot = import.meta.hot;
if (hot) {
  hot.accept(acceptHMRUpdate(useAccessStore, hot));
}
