import type { MenuRecordRaw } from '@udp/types';

import { computed, onBeforeMount, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import { preferences, usePreferences } from '@udp/preferences';
import { useAccessStore } from '@udp/stores';
import { findRootMenuByPath } from '@udp/utils';

import { useNavigation } from './use-navigation';

function useMixedMenu() {
  const { navigation, willOpenedByWindow } = useNavigation();
  const accessStore = useAccessStore();
  const route = useRoute();
  const splitSideMenus = ref<MenuRecordRaw[]>([]);
  const rootMenuPath = ref<string>('');
  const mixedRootMenuPath = ref<string>('');
  const mixExtraMenus = ref<MenuRecordRaw[]>([]);
  /** 记录当前顶级菜单下哪个子菜单最后激活 */
  const defaultSubMap = new Map<string, string>();
  const { isHeaderMixedNav, isHeaderNav, isHeaderSidebarNav } =
    usePreferences();
  const isSingleApplicationSidebarNav = computed(() => {
    return (
      isHeaderSidebarNav.value &&
      preferences.header.hasSystemNav &&
      accessStore.accessSystemNavs?.length === 1 &&
      accessStore.accessMenus?.length === 1 &&
      accessStore.accessMenus[0]?.path === accessStore.accessSystemNavs[0]?.path
    );
  });

  const showSystemNav = computed(
    () =>
      !isHeaderSidebarNav.value &&
      preferences.header.hasSystemNav &&
      accessStore.accessSystemNavs?.length > 0,
  );

  // fjl modify
  const sidebarVisible = computed(() => {
    const enableSidebar = preferences.sidebar.enable;
    // 当前路由是否设置了隐藏侧边栏
    const hideSidebar = route.meta?.hideSidebar as boolean;
    if (hideSidebar) {
      return false;
    }
    return enableSidebar;
  });
  const menus = computed(() => accessStore.accessMenus);

  /**
   * 头部菜单
   */
  const headerMenus = computed(() => {
    if (isHeaderNav.value) {
      return sidebarMenus.value;
    }
    if (!showSystemNav.value) {
      return menus.value;
    }
    return menus.value.map((item) => {
      return {
        ...item,
        children: [],
      };
    });
  });

  /**
   * 侧边菜单
   */
  const sidebarMenus = computed(() => {
    if (isSingleApplicationSidebarNav.value) {
      return menus.value[0]?.children ?? [];
    }
    return showSystemNav.value ? splitSideMenus.value : menus.value;
  });

  const mixHeaderMenus = computed(() => {
    return isHeaderMixedNav.value ? sidebarMenus.value : headerMenus.value;
  });

  /**
   * 侧边菜单激活路径
   */
  const sidebarActive = computed(() => {
    return (route?.meta?.activePath as string) ?? route.path;
  });

  /**
   * 头部菜单激活路径
   */
  const headerActive = computed(() => {
    if (!showSystemNav.value || isHeaderNav.value) {
      return route.meta?.activePath ?? route.path;
    }
    return rootMenuPath.value;
  });

  /**
   * 应用项激活路径
   */
  const appActive = computed(() => rootMenuPath.value);

  /**
   * 菜单点击事件处理
   * @param key 菜单路径
   * @param _mode 菜单模式
   */
  const handleMenuSelect = (key: string, _mode?: string) => {
    // 如果点击的是当前已激活的菜单，直接返回
    const currentPath = route.meta?.activePath ?? route.path;
    if (key === currentPath) {
      return;
    }
    if (!showSystemNav.value) {
      navigation(key);
      return;
    }
    const rootMenu = menus.value.find((item) => item.path === key);
    const _splitSideMenus = rootMenu?.children ?? [];

    if (!willOpenedByWindow(key)) {
      rootMenuPath.value = rootMenu?.path ?? '';
    }
    if (_splitSideMenus?.length) {
      splitSideMenus.value = _splitSideMenus;
    }

    if (_splitSideMenus.length === 0) {
      navigation(key);
    } else if (rootMenu && preferences.sidebar.autoActivateChild) {
      navigation(
        defaultSubMap.has(rootMenu.path)
          ? (defaultSubMap.get(rootMenu.path) as string)
          : rootMenu.path,
      );
    }
  };

  /**
   * 侧边菜单展开事件
   * @param key 路由路径
   * @param parentsPath 父级路径
   */
  const handleMenuOpen = (key: string, parentsPath: string[]) => {
    if (parentsPath.length <= 1 && preferences.sidebar.autoActivateChild) {
      navigation(
        defaultSubMap.has(key) ? (defaultSubMap.get(key) as string) : key,
      );
    }
  };

  /**
   * 计算侧边菜单
   * @param path 路由路径
   */
  // fjl modify
  function calcSideMenus(path: string = route.path) {
    // 首页特殊处理：不关联任何应用，清空侧边菜单
    if (path === '/home') {
      rootMenuPath.value = '';
      splitSideMenus.value = [];
      mixedRootMenuPath.value = '';
      mixExtraMenus.value = [];
      return;
    }

    let { rootMenu } = findRootMenuByPath(menus.value, path);
    if (!rootMenu) {
      rootMenu = menus.value.find((item) => item.path === path);
    }
    if (rootMenu) {
      const result = findRootMenuByPath(rootMenu?.children || [], path, 1);
      mixedRootMenuPath.value = result.rootMenuPath ?? '';
      mixExtraMenus.value = result.rootMenu?.children ?? [];
      rootMenuPath.value = rootMenu?.path ?? '';
      splitSideMenus.value = rootMenu?.children ?? [];
    } else if (splitSideMenus.value.length === 0) {
      // 初始加载且路径不在菜单树中时，默认展示第一个有子菜单的应用
      const firstWithChildren = menus.value.find(
        (item) => item.children && item.children.length > 0,
      );
      if (firstWithChildren) {
        rootMenuPath.value = firstWithChildren.path ?? '';
        splitSideMenus.value = firstWithChildren.children ?? [];
      }
    }
    // 当 splitSideMenus 已有内容时（如用户点击首页 tab），保持当前侧边栏不变
  }

  watch(
    () => route.path,
    (path) => {
      const currentPath = route?.meta?.activePath ?? route?.meta?.link ?? path;
      if (willOpenedByWindow(currentPath)) {
        return;
      }
      calcSideMenus(currentPath);
      if (rootMenuPath.value)
        defaultSubMap.set(rootMenuPath.value, currentPath);
    },
    { immediate: true },
  );

  // 初始化计算侧边菜单
  onBeforeMount(() => {
    calcSideMenus(route.meta?.activePath || route.path);
  });

  return {
    appActive,
    handleMenuSelect,
    handleMenuOpen,
    headerActive,
    headerMenus,
    sidebarActive,
    sidebarMenus,
    mixHeaderMenus,
    mixExtraMenus,
    sidebarVisible,
  };
}

export { useMixedMenu };
