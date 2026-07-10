<script setup lang="ts">
import type { BusinessFilterItem, BusinessFilterModel } from './types';

import { computed } from 'vue';

import { RefreshLeft, Search } from '@element-plus/icons-vue';

const props = withDefaults(
  defineProps<{
    items: BusinessFilterItem[];
    loading?: boolean;
    modelValue?: BusinessFilterModel;
    resetText?: string;
    searchText?: string;
  }>(),
  {
    items: () => [],
    modelValue: () => ({}),
    resetText: '重置',
    searchText: '查询',
  },
);

const emit = defineEmits<{
  reset: [model: BusinessFilterModel];
  search: [model: BusinessFilterModel];
  'update:modelValue': [model: BusinessFilterModel];
}>();

const filterModel = computed({
  get: () => props.modelValue || {},
  set: (value) => emit('update:modelValue', value),
});

const setFieldValue = (prop: string, value: any) => {
  emit('update:modelValue', {
    ...filterModel.value,
    [prop]: value,
  });
};

const handleSearch = () => {
  emit('search', { ...filterModel.value });
};

const handleReset = () => {
  const nextModel: BusinessFilterModel = {};
  emit('update:modelValue', nextModel);
  emit('reset', nextModel);
};

const resolveWidth = (item: BusinessFilterItem) => {
  if (!item.width) return undefined;
  return typeof item.width === 'number' ? `${item.width}px` : item.width;
};
</script>

<template>
  <div class="flex w-full flex-wrap items-center gap-3 border-b px-4 py-3">
    <div class="flex min-w-0 flex-1 flex-wrap items-center gap-3">
      <span class="text-sm text-foreground/70">筛选：</span>
      <template v-for="item in items" :key="item.prop">
        <el-input
          v-if="item.type === 'input'"
          :model-value="filterModel[item.prop]"
          :placeholder="item.placeholder"
          :style="{ width: resolveWidth(item) || '220px' }"
          clearable
          @clear="setFieldValue(item.prop, '')"
          @keyup.enter="handleSearch"
          @update:model-value="setFieldValue(item.prop, $event)"
        >
          <template #prefix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-select
          v-else-if="item.type === 'select'"
          :model-value="filterModel[item.prop]"
          :placeholder="item.placeholder || item.label"
          :style="{ width: resolveWidth(item) || '140px' }"
          :clearable="item.clearable !== false"
          @update:model-value="setFieldValue(item.prop, $event)"
        >
          <el-option
            v-for="option in item.options || []"
            :key="option.value"
            :label="option.label"
            :value="option.value"
          />
        </el-select>
        <el-date-picker
          v-else-if="item.type === 'daterange'"
          :model-value="filterModel[item.prop]"
          :type="item.props?.type || 'daterange'"
          :placeholder="item.placeholder || item.label"
          :style="{ width: resolveWidth(item) || '320px' }"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          clearable
          v-bind="item.props || {}"
          @update:model-value="setFieldValue(item.prop, $event)"
        />
      </template>
      <el-button type="primary" :loading="loading" :icon="Search" @click="handleSearch">
        {{ searchText }}
      </el-button>
      <el-button :icon="RefreshLeft" @click="handleReset">
        {{ resetText }}
      </el-button>
    </div>
    <div v-if="$slots.actions" class="ml-auto flex flex-wrap items-center justify-end gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
