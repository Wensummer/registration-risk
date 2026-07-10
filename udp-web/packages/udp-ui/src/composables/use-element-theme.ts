import { watch, onMounted } from 'vue';

import { convertToRgb } from '@udp-core/shared/color';
import { updateCSSVariables } from '@udp-core/shared/utils';
import { preferences, usePreferences } from '@udp/preferences';

/**
 * Element Plus 主题适配 Composable
 * 将 UDP 设计 Token 映射到 Element Plus CSS 变量
 */
export function useElementTheme() {
  const { isDark } = usePreferences();

  const getCssVariableValueRaw = (variable: string) => {
    const rootStyles = getComputedStyle(document.documentElement);
    return rootStyles.getPropertyValue(variable);
  };

  const getCssVariableValue = (variable: string, isColor = true) => {
    const value = getCssVariableValueRaw(variable);
    return isColor ? convertToRgb(`hsl(${value})`) : value;
  };

  const updateThemeVariables = () => {
    const background = getCssVariableValue('--background');
    const border = getCssVariableValue('--border');
    const accent = getCssVariableValue('--accent');

    const variables: Record<string, string> = {
      // 背景色
      '--el-bg-color': `${background}!important`,
      '--el-bg-color-overlay': `${getCssVariableValue('--popover')}!important`,
      '--el-bg-color-page': `${getCssVariableValue('--background-deep')}!important`,

      // 边框色
      '--el-border-color': `${border}!important`,
      '--el-border-color-dark': `${border}!important`,
      '--el-border-color-extra-light': `${border}!important`,
      '--el-border-color-hover': `${accent}!important`,
      '--el-border-color-light': `${border}!important`,
      '--el-border-color-lighter': `${border}!important`,

      // 圆角
      '--el-border-radius-base': `${getCssVariableValue('--radius', false)}!important`,

      // 填充色
      '--el-fill-color': `${getCssVariableValue('--accent')}!important`,
      '--el-fill-color-blank': `${background}!important`,
      '--el-fill-color-light': `${getCssVariableValue('--accent')}!important`,
      '--el-fill-color-lighter': `${getCssVariableValue('--accent-lighter')}!important`,
      '--el-fill-color-dark': `${getCssVariableValue('--accent-dark')}!important`,
      '--el-fill-color-darker': `${getCssVariableValue('--accent-darker')}!important`,

      // 遮罩（解决 ElLoading 背景色问题）
      '--el-mask-color': isDark.value
        ? 'rgba(0,0,0,.8) !important'
        : 'rgba(255,255,255,.9) !important',

      // 文字色
      '--el-text-color-primary': `${getCssVariableValue('--foreground')}!important`,
    };

    updateCSSVariables(variables, 'udp-ui-theme');
  };

  // 监听主题变化
  watch(
    () => preferences.theme,
    () => {
      updateThemeVariables();
    },
    { immediate: true, deep: true },
  );

  onMounted(() => {
    updateThemeVariables();
  });

  return {
    updateThemeVariables,
  };
}
