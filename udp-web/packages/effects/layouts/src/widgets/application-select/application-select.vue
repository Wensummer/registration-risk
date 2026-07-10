<script setup lang="tsx">
import type { RouteRecordStringComponent } from '@udp/types';
import type { CSSProperties } from 'vue';

import { computed } from 'vue';

defineOptions({
  name: 'ApplicationSelect',
});

const props = withDefaults(
  defineProps<{
    active?: string;
    menus?: RouteRecordStringComponent[];
    textStyle?: CSSProperties;
  }>(),
  {
    menus: () => [],
    active: '',
    textStyle: () => ({}),
  },
);

const emit = defineEmits<{
  select: [key: string, mode?: string];
}>();

const activeMenu = computed(() => {
  const menu = props.menus.find((item) => item?.path === props.active);
  return menu;
});

const buttonStyle = computed<CSSProperties>(() => {
  const color = props.textStyle?.color;
  if (!color || typeof color !== 'string') return {};
  return {
    backgroundColor: `hsl(from ${color} h s l / 10%)`,
  };
});

const openApp = (row: RouteRecordStringComponent) => {
  emit('select', row.path, 'horizontal');
};
</script>
<template>
  <el-popover placement="bottom">
    <template #reference>
      <el-button
        type="info"
        size="small"
        text
        bg
        class="mr-1 sm:mr-4"
        :style="buttonStyle"
      >
        <span :style="textStyle">{{ activeMenu?.meta?.title }}</span>
      </el-button>
    </template>
    <div
      v-for="item in menus"
      :key="item.path"
      class="app-select-item cursor-pointer rounded-md py-2 text-center"
      @click="openApp(item)"
    >
      {{ item.name }}
    </div>
  </el-popover>
</template>

<style scoped>
.app-select-item {
  color: hsl(var(--foreground));
  background-color: hsl(var(--background));
}

.app-select-item:hover {
  color: hsl(var(--primary));
  background-color: hsl(var(--primary) / 8%);
}
</style>
