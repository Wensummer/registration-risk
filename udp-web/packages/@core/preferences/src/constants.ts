import type { BuiltinThemeType, TableRowHeightType } from '@udp-core/typings';

interface BuiltinThemePreset {
  color: string;
  darkPrimaryColor?: string;
  primaryColor?: string;
  type: BuiltinThemeType;
}

const BUILT_IN_THEME_PRESETS: BuiltinThemePreset[] = [
  {
    color: 'hsl(217 86% 54%)',
    type: 'udp-blue',
  },
  {
    color: 'hsl(201 99% 50%)',
    type: 'technology-blue',
  },
  {
    color: 'hsl(239 97% 75%)',
    type: 'wisdom-purple',
  },
  {
    color: 'hsl(21 96% 64%)',
    type: 'vitality-orange',
  },
  {
    color: 'hsl(1 83% 47%)',
    type: 'party-red',
  },
  {
    color: '',
    type: 'custom',
  },
];

const TABLE_ROW_HEIGHT_PRESETS: { label: string; value: TableRowHeightType }[] =
  [
    {
      label: '稀疏',
      value: 'sparse',
    },
    {
      label: '正常',
      value: 'normal',
    },
    {
      label: '紧凑',
      value: 'compact',
    },
  ];

export const COLOR_PRESETS = [...BUILT_IN_THEME_PRESETS].slice(0, 5);

export { BUILT_IN_THEME_PRESETS, TABLE_ROW_HEIGHT_PRESETS };

export type { BuiltinThemePreset };
