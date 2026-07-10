<script lang="ts" setup>
import { computed, nextTick, ref } from 'vue';

import { Settings } from '@udp/icons';
import { $t, loadLocaleMessages } from '@udp/locales';
import { preferences, updatePreferences } from '@udp/preferences';
import { useSystemStore } from '@udp/stores';
import { capitalizeFirstLetter } from '@udp/utils';

import { useVbenDrawer } from '@udp-core/popup-ui';
import { VbenButton } from '@udp-core/shadcn-ui';

import { ElMessageBox } from 'element-plus';

import PreferencesDrawer from './preferences-drawer.vue';

const emit = defineEmits<{
  savePreferencesAndClose: [callback: () => void];
}>();

/**
 * 检测有变化
 */
const hasChange = ref(false);

const [Drawer, drawerApi] = useVbenDrawer({
  connectedComponent: PreferencesDrawer,
  onBeforeClose: async () => {
    if (hasChange.value) {
      try {
        await ElMessageBox.confirm('有数据尚未保存，是否确认退出？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
          appendToBody: true,
          zIndex: 3000,
        });
        const preferencesConfig = JSON.parse(systemStore.config);
        preferencesConfig.app.model = systemStore.configType;
        updatePreferences(preferencesConfig);
        nextTick(() => {
          // 延迟更新，避免上面恢复时再次触发hasChange
          hasChange.value = false;
        });
      } catch (error) {
        console.log(error);
        return false;
      }
    }
    return true;
  },
});

const systemStore = useSystemStore();

/**
 * preferences 转成 vue props
 * preferences.widget.fullscreen=>widgetFullscreen
 */
const attrs = computed(() => {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(preferences)) {
    for (const [subKey, subValue] of Object.entries(value)) {
      result[`${key}${capitalizeFirstLetter(subKey)}`] = subValue;
    }
  }
  return result;
});

/**
 * preferences 转成 vue listener
 * preferences.widget.fullscreen=>@update:widgetFullscreen
 */
const listen = computed(() => {
  const result: Record<string, any> = {};
  for (const [key, value] of Object.entries(preferences)) {
    if (typeof value === 'object') {
      for (const subKey of Object.keys(value)) {
        result[`update:${key}${capitalizeFirstLetter(subKey)}`] = (
          val: any,
        ) => {
          // 监听到有变化
          hasChange.value = true;
          console.log('updatePreferences', { [key]: { [subKey]: val } });
          updatePreferences({ [key]: { [subKey]: val } });
          if (key === 'app' && subKey === 'locale') {
            loadLocaleMessages(val);
          }
        };
      }
    } else {
      result[key] = value;
    }
  }
  return result;
});

const savePreferencesAndClose = () => {
  emit('savePreferencesAndClose', () => {
    hasChange.value = false;
    drawerApi.close();
  });
};
</script>
<template>
  <div>
    <Drawer
      v-bind="{ ...$attrs, ...attrs }"
      v-on="listen"
      @cancel="() => drawerApi.close()"
      @save-preferences-and-close="savePreferencesAndClose"
    />

    <div @click="() => drawerApi.open()">
      <slot>
        <VbenButton
          :title="$t('preferences.title')"
          class="bg-primary flex-col-center size-10 cursor-pointer rounded-l-lg rounded-r-none border-none"
        >
          <Settings class="size-5" />
        </VbenButton>
      </slot>
    </div>
  </div>
</template>
