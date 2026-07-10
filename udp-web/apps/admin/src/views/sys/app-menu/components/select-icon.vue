<script setup lang="ts">
import { computed, ref } from 'vue';

import { Icon, IconPicker } from '@udp/component-ui';

const props = defineProps<{
  icon?: string;
}>();

const selectedIcon = ref(props.icon || '');

// 处理图标选择
const handleIconSelect = (iconName: string) => {
  selectedIcon.value = iconName;
};

defineExpose({
  getIcon: () => selectedIcon.value,
});
</script>

<template>
  <div class="flex w-full flex-col gap-4">
    <el-input v-model="selectedIcon" placeholder="应用图标" :clearable="true">
      <template #append>
        <el-button>
          <Icon
            v-if="selectedIcon"
            :name="selectedIcon"
            :size="16"
            clickable
            class="text-gray-500"
          />
          <Icon
            v-else
            name="ep:grid"
            :size="16"
            clickable
            class="text-gray-500"
          />
        </el-button>
      </template>
    </el-input>
    <IconPicker
      :model-value="selectedIcon"
      :icon-size="24"
      prefix="hx-fill-built-in"
      :page-size="60"
      :show-prefix="true"
      :show-search="true"
      :show-selected-icon="false"
      :show-total="true"
      @select="handleIconSelect"
    />
  </div>
</template>
