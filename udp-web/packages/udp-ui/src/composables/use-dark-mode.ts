import { computed, watch } from 'vue';

import { usePreferences } from '@udp/preferences';

/**
 * Element Plus 暗色模式 Composable
 * 协调 UDP 暗色模式与 Element Plus 暗色模式
 */
export function useDarkMode() {
  const { isDark } = usePreferences();

  /**
   * 切换 Element Plus 暗色模式类名
   */
  const updateElementDarkMode = (dark: boolean) => {
    const html = document.documentElement;

    if (dark) {
      html.classList.add('dark');
      // Element Plus 使用特定的暗色模式类
      html.classList.add('el-dark');
    } else {
      html.classList.remove('dark');
      html.classList.remove('el-dark');
    }
  };

  // 监听暗色模式变化
  watch(
    isDark,
    (value) => {
      updateElementDarkMode(value);
    },
    { immediate: true },
  );

  return {
    isDark,
    updateElementDarkMode,
  };
}
