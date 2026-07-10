import { watch } from 'vue';

import { preferences, usePreferences } from '@udp/preferences';
import { convertToRgb, updateCSSVariables } from '@udp/utils';

/**
 * 用于适配Element Plus 框架的设计系统
 */
export function useElementPlusDesignTokens() {
  const { isDark } = usePreferences();
  const rootStyles = getComputedStyle(document.documentElement);

  const getCssVariableValueRaw = (variable: string) => {
    return rootStyles.getPropertyValue(variable);
  };

  const getCssVariableValue = (variable: string, isColor: boolean = true) => {
    const value = getCssVariableValueRaw(variable);
    return isColor ? convertToRgb(`hsl(${value})`) : value;
  };

  watch(
    () => preferences.theme,
    () => {
      const background = getCssVariableValue('--background');
      const border = getCssVariableValue('--border');
      const accent = getCssVariableValue('--accent');

      console.log('getCssVariableValue(\'--destructive-500\')', getCssVariableValue('--destructive-500'))

      const variables: Record<string, string> = {
        '--el-bg-color': `${background}`,
        '--el-bg-color-overlay': `${getCssVariableValue('--popover')}`,
        '--el-bg-color-page': `${getCssVariableValue('--background-deep')}`,
        '--el-border-color': `${border}`,
        '--el-border-color-dark': `${border}`,
        '--el-border-color-extra-light': `${border}`,
        '--el-border-color-hover': `${accent}`,
        '--el-border-color-light': `${border}`,
        '--el-border-color-lighter': `${border}`,

        '--el-border-radius-base': `${getCssVariableValue('--radius', false)}`,
        '--el-color-danger': `${getCssVariableValue('--destructive-500')}`,
        '--el-color-danger-dark-2': `${getCssVariableValue('--destructive-active')}`,
        '--el-color-danger-light-3': `${getCssVariableValue('--destructive-400')}`,
        '--el-color-danger-light-5': `${getCssVariableValue('--destructive-300')}`,
        '--el-color-danger-light-7': `${getCssVariableValue('--destructive-200')}`,
        '--el-color-danger-light-8': `${getCssVariableValue('--destructive-100')}`,
        '--el-color-danger-light-9': `${getCssVariableValue('--destructive-50')}`,

        '--el-color-error': `${getCssVariableValue('--destructive')}`,
        '--el-color-error-dark-2': `${getCssVariableValue('--destructive-active')}`,
        '--el-color-error-light-3': `${getCssVariableValue('--destructive-400')}`,
        '--el-color-error-light-5': `${getCssVariableValue('--destructive-300')}`,
        '--el-color-error-light-7': `${getCssVariableValue('--destructive-200')}`,
        '--el-color-error-light-8': `${getCssVariableValue('--destructive-100')}`,
        '--el-color-error-light-9': `${getCssVariableValue('--destructive-50')}`,

        // '--el-color-info-light-5': `${border}`,
        // '--el-color-info-light-8': `${border}`,
        // '--el-color-info-light-9': `${getCssVariableValue('--info')}`, // getCssVariableValue('--secondary'),

        '--el-color-info': `${getCssVariableValue('--info')}`,
        '--el-color-info-dark-2': `${getCssVariableValue('--info-active')}`,
        '--el-color-info-light-3': `${getCssVariableValue('--info-400')}`,
        '--el-color-info-light-5': `${getCssVariableValue('--info-300')}`,
        '--el-color-info-light-7': `${getCssVariableValue('--info-200')}`,
        '--el-color-info-light-8': `${getCssVariableValue('--info-100')}`,
        '--el-color-info-light-9': `${getCssVariableValue('--info-50')}`,

        '--el-color-primary': `${getCssVariableValue('--primary')}`,
        '--el-color-primary-dark-2': `${getCssVariableValue('--primary-active')}`,
        '--el-color-primary-light-3': `${getCssVariableValue('--primary-400')}`,
        '--el-color-primary-light-5': `${getCssVariableValue('--primary-300')}`,
        '--el-color-primary-light-7': `${getCssVariableValue('--primary-200')}`,
        '--el-color-primary-light-8': `${getCssVariableValue('--primary-100')}`,
        '--el-color-primary-light-9': `${getCssVariableValue('--primary-50')}`,

        '--el-color-success': getCssVariableValue('--success'),
        '--el-color-success-dark-2': `${getCssVariableValue('--success-active')}`,
        '--el-color-success-light-3': `${getCssVariableValue('--success-400')}`,
        '--el-color-success-light-5': `${getCssVariableValue('--success-300')}`,
        '--el-color-success-light-7': `${getCssVariableValue('--success-200')}`,
        '--el-color-success-light-8': `${getCssVariableValue('--success-100')}`,
        '--el-color-success-light-9': `${getCssVariableValue('--success-50')}`,

        '--el-color-warning': getCssVariableValue('--warning'),
        '--el-color-warning-dark-2': `${getCssVariableValue('--warning-active')}`,
        '--el-color-warning-light-3': `${getCssVariableValue('--warning-400')}`,
        '--el-color-warning-light-5': `${getCssVariableValue('--warning-300')}`,
        '--el-color-warning-light-7': `${getCssVariableValue('--warning-200')}`,
        '--el-color-warning-light-8': `${getCssVariableValue('--warning-100')}`,
        '--el-color-warning-light-9': `${getCssVariableValue('--warning-50')}`,

        '--el-fill-color': `${getCssVariableValue('--accent')}`,
        '--el-fill-color-blank': `${background}`,
        '--el-fill-color-light': `${getCssVariableValue('--accent')}`,
        '--el-fill-color-lighter': `${getCssVariableValue('--accent-lighter')}`,

        '--el-fill-color-dark': `${getCssVariableValue('--accent-dark')}`,
        '--el-fill-color-darker': `${getCssVariableValue('--accent-darker')}`,

        // 解决ElLoading背景色问题
        '--el-mask-color': isDark.value
          ? 'rgba(0,0,0,.8) '
          : 'rgba(255,255,255,.9) ',

        // '--el-font-size-base': `${fontSize}`,
      };

      updateCSSVariables(variables, `__vben_design_styles__`);
    },
    { immediate: true },
  );
}
