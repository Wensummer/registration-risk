<script setup lang="ts">
import type { BuiltinThemePreset } from '@udp/preferences';
import type { BuiltinThemeType } from '@udp/types';

import { computed, ref, watch } from 'vue';

import { UserRoundPen } from '@udp/icons';
import { $t } from '@udp/locales';
import { BUILT_IN_THEME_PRESETS } from '@udp/preferences';
import { convertToHsl, TinyColor } from '@udp/utils';

import { useThrottleFn } from '@vueuse/core';

defineOptions({
  name: 'PreferenceBuiltinTheme',
});

const props = defineProps<{ isDark: boolean }>();

const colorInput = ref();
const modelValue = defineModel<BuiltinThemeType>({ default: 'default' });
const themeColorPrimary = defineModel<string>('themeColorPrimary');

const updateThemeColorPrimary = useThrottleFn(
  (value: string) => {
    themeColorPrimary.value = value;
  },
  300,
  true,
  true,
);

const inputValue = computed(() => {
  return new TinyColor(themeColorPrimary.value || '').toHexString();
});

const builtinThemePresets = computed(() => {
  return [...BUILT_IN_THEME_PRESETS];
});

function typeView(name: BuiltinThemeType) {
  // | 'udp-blue'
  // | 'technology-blue'
  // | 'wisdom-purple'
  // | 'vitality-orange'
  // | 'party-red'
  switch (name) {
    case 'custom': {
      return $t('preferences.theme.builtin.custom');
    }
    case 'deep-blue': {
      return $t('preferences.theme.builtin.deepBlue');
    }
    case 'deep-green': {
      return $t('preferences.theme.builtin.deepGreen');
    }
    case 'default': {
      return $t('preferences.theme.builtin.default');
    }
    case 'gray': {
      return $t('preferences.theme.builtin.gray');
    }
    case 'green': {
      return $t('preferences.theme.builtin.green');
    }
    case 'party-red': {
      return $t('preferences.theme.builtin.partyRed');
    }
    case 'rose': {
      return $t('preferences.theme.builtin.rose');
    }

    case 'sky-blue': {
      return $t('preferences.theme.builtin.skyBlue');
    }
    case 'technology-blue': {
      return $t('preferences.theme.builtin.technologyBlue');
    }
    case 'udp-blue': {
      return $t('preferences.theme.builtin.udpBlue');
    }
    case 'vitality-orange': {
      return $t('preferences.theme.builtin.vitalityOrange');
    }
    case 'wisdom-purple': {
      return $t('preferences.theme.builtin.wisdomPurple');
    }
  }
}

function handleSelect(theme: BuiltinThemePreset) {
  if (theme.type === 'custom') {
    selectColor();
  } else {
    modelValue.value = theme.type;
  }
}

function handleInputChange(e: string) {
  if (!e) return false;
  modelValue.value = 'custom';
  updateThemeColorPrimary(convertToHsl(e));
}

function selectColor() {
  colorInput.value?.[0]?.show?.();
}

watch(
  () => [modelValue.value, props.isDark] as [BuiltinThemeType, boolean],
  ([themeType, isDark]) => {
    const theme = builtinThemePresets.value.find(
      (item) => item.type === themeType,
    );
    if (theme) {
      const primaryColor = isDark
        ? theme.darkPrimaryColor || theme.primaryColor
        : theme.primaryColor;

      themeColorPrimary.value = primaryColor || theme.color;
    }
  },
);
</script>

<template>
  <div class="flex w-full flex-wrap justify-between">
    <template v-for="theme in builtinThemePresets" :key="theme.type">
      <div class="flex cursor-pointer flex-col" @click="handleSelect(theme)">
        <div
          :class="{
            'outline-box-active': theme.type === modelValue,
          }"
          class="outline-box flex-center group cursor-pointer"
        >
          <template v-if="theme.type !== 'custom'">
            <div
              :style="{ backgroundColor: theme.color }"
              class="mx-10 my-2 size-5 rounded-md"
            ></div>
          </template>
          <template v-else>
            <div class="size-full px-10 py-2" @click.stop="selectColor">
              <div class="flex-center relative size-5 rounded-sm">
                <UserRoundPen
                  class="absolute z-10 size-5 opacity-60 group-hover:opacity-100"
                />
                <el-color-picker
                  ref="colorInput"
                  class="absolute inset-0 opacity-0"
                  v-model="inputValue"
                  @change="handleInputChange"
                />
              </div>
            </div>
          </template>
        </div>
        <div class="text-muted-foreground my-2 text-center text-xs">
          {{ typeView(theme.type) }}
        </div>
      </div>
    </template>
  </div>
</template>
