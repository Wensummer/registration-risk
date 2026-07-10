<script setup lang="ts">
import type { SearchBoxProps, SearchParams } from './types';

import { computed, onMounted, ref, watch } from 'vue';

import { ArrowDown, ArrowUp, Search } from '@element-plus/icons-vue';
import { useDebounceFn } from '@vueuse/core';

import { Form } from '../../form';

defineOptions({
  name: 'SearchBox',
});

const props = withDefaults(defineProps<SearchBoxProps>(), {
  items: () => [],
  modelValue: () => ({}),
  showReset: true,
  showCollapse: false,
  defaultCollapsed: true,
  collapsedRows: 1,
  columns: 3,
  gridCols: 3,
  searchText: '查询',
  resetText: '重置',
  expandText: '展开',
  collapseText: '收起',
  immediate: false,
  loading: false,
  buttonAlign: 'left',
  isSingleFilter: false, // 是否单条件过滤
});

const emit = defineEmits<{
  fieldChange: [key: string, value: any, params: SearchParams];
  reset: [params: SearchParams];
  search: [params: SearchParams];
  'update:modelValue': [value: SearchParams];
}>();

// 表单引用
const formRef = ref();

// 收缩状态
const collapsed = ref(props.defaultCollapsed);

// 搜索数据模型 - 使用 ref 而不是 computed 来确保响应性
const searchModel = computed(() => {
  if (props.isSingleFilter) {
    return {
      [props.items[0]?.prop || 'param']: singleSearchValue.value,
    };
  }
  return formRef.value?.getValues() || {};
});

// 单一输入框的值
const singleSearchValue = ref('');

// 监听 props.modelValue 变化，同步到 formRef
watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue) {
      formRef.value?.setValues(newValue);
    }
  },
  { immediate: true, deep: true },
);

// 是否有可收缩的项
const hasCollapsibleItems = computed(() => {
  return props.items.some((item) => !item.showInCollapsed);
});

// 计算可见的搜索项
const visibleItems = computed(() => {
  if (!props.showCollapse || !collapsed.value) {
    return [...props.items];
  }

  // 收缩状态下只显示指定的项
  const collapsedItems = props.items.filter((item) => item.showInCollapsed);
  const maxItems = props.collapsedRows * props.columns;

  return collapsedItems.slice(0, maxItems);
});

// 字段变化处理
const handleFieldChange = (prop: string, value: any) => {
  formRef.value?.setValue(prop, value);
  // 同时向父组件发射更新事件
  const newModel = { ...searchModel.value };

  emit('update:modelValue', newModel);
  emit('fieldChange', prop, value, newModel);

  // 如果设置了立即搜索，则触发搜索
  if (props.immediate) {
    handleSearchDebounced();
  }
};

// 单一输入框变化处理
const handleSingleInputChange = (value: string) => {
  // 更新第一个表单项的值（通常用于单一搜索）
  if (props.items.length > 0) {
    const firstItem = props.items[0];
    if (firstItem) {
      const newModel = {
        [firstItem.prop]: value,
      };
      emit('update:modelValue', newModel);
      emit('fieldChange', firstItem.prop, value, newModel);

      // 如果设置了立即搜索，则触发搜索
      if (props.immediate) {
        handleSearchDebounced();
      }
    }
  }
};

// 搜索处理
const handleSearchDebounced = useDebounceFn(() => {
  const params = buildSearchParams();
  emit('search', params);
}, 500);

// 重置处理
const handleReset = () => {
  // 获取默认值
  const defaultValues: SearchParams = {};
  props.items.forEach((item) => {
    if (item.defaultValue !== undefined) {
      defaultValues[item.prop] = item.defaultValue;
    }
  });

  console.log('defaultValues', defaultValues);

  // 重置单个搜索条件的值
  singleSearchValue.value = '';

  // 重置表单
  formRef.value?.resetFields();

  // 更新 searchModel
  formRef.value?.setValues(defaultValues);

  // 更新模型
  emit('update:modelValue', defaultValues);
  emit('reset', defaultValues);

  // 如果设置了立即搜索，则触发搜索
  if (props.immediate) {
    handleSearchDebounced();
  }
};

// 切换收缩状态
const toggleCollapse = () => {
  collapsed.value = !collapsed.value;
};

// 构建搜索参数
const buildSearchParams = (): SearchParams => {
  const params: SearchParams = {};

  Object.keys(searchModel.value).forEach((key) => {
    const value = searchModel.value[key];
    // 过滤空值
    if (value !== undefined && value !== null && value !== '') {
      // 查找对应的配置项
      const item = props.items.find((item) => item.prop === key);
      const searchKey = item?.searchKey || key;
      params[searchKey] = value;
    }
  });

  return params;
};

// 设置搜索参数
const setSearchParams = (params: SearchParams) => {
  const newModel = { ...searchModel.value };

  props.items.forEach((item) => {
    const searchKey = item.searchKey || item.prop;
    if (Object.hasOwn(params, searchKey)) {
      newModel[item.prop] = params[searchKey];
    }
  });

  formRef.value?.setValues(newModel);
  emit('update:modelValue', newModel);
};

// 清空搜索参数
const clearSearchParams = () => {
  const defaultValues: SearchParams = {};
  props.items.forEach((item) => {
    if (item.defaultValue !== undefined) {
      defaultValues[item.prop] = item.defaultValue;
    }
  });

  formRef.value?.setValues(defaultValues);
  emit('update:modelValue', defaultValues);
};

// 获取当前搜索参数
const getSearchParams = (): SearchParams => {
  return buildSearchParams();
};

// 验证表单
const validate = () => {
  return formRef.value?.validate();
};

// 初始化默认值
const initializeDefaultValues = () => {
  let hasDefaultValues = false;

  props.items.forEach((item) => {
    if (
      item.defaultValue !== undefined &&
      formRef.value?.getValue(item.prop) === undefined
    ) {
      formRef.value?.setValue(item.prop, item.defaultValue);
      hasDefaultValues = true;
    }
  });

  if (hasDefaultValues) {
    emit('update:modelValue', { ...searchModel.value });
  }
};

// 组件挂载时处理
onMounted(() => {
  // 初始化默认值
  initializeDefaultValues();

  if (props.immediate) {
    handleSearchDebounced();
  }
});

// 监听 props.items 变化，重新初始化默认值
watch(
  () => props.items,
  () => {
    initializeDefaultValues();
  },
  { deep: true },
);

// 暴露方法
defineExpose({
  search: handleSearchDebounced,
  reset: handleReset,
  setSearchParams,
  clearSearchParams,
  getSearchParams,
  validate,
  toggleCollapse,
  formRef,
  searchModel,
});
</script>

<template>
  <div class="flex items-start gap-4 border-b pb-0">
    <!-- 单一输入框查询模式 -->
    <template v-if="isSingleFilter">
      <div class="mb-4 flex w-full items-center">
        <el-input
          v-model="singleSearchValue"
          class="max-w-[220px] mr-3"
          :placeholder="items[0]?.placeholder || '请输入关键词'"
          clearable
          @keyup.enter="handleSearchDebounced"
          @clear="handleReset"
          @input="handleSingleInputChange"
        >
          <template #prefix>
            <el-icon>
              <Search />
            </el-icon>
          </template>
        </el-input>

        <el-button
          type="primary"
          :loading="loading"
          @click="handleSearchDebounced"
        >
          {{ searchText }}
        </el-button>

        <el-button v-if="showReset" @click="handleReset">
          {{ resetText }}
        </el-button>
      </div>
    </template>

    <!-- 普通表单查询模式 -->
    <template v-else>
      <Form
        ref="formRef"
        :items="visibleItems"
        :show-actions="false"
        :label-width="labelWidth"
        :use-grid="true"
        :grid-cols="gridCols"
        :grid-gutter="24"
        class="search-form mb-0 flex-1"
        @field-change="handleFieldChange"
        @keyup.enter="handleSearchDebounced"
      >
        <!-- 自定义插槽透传 -->
        <template
          v-for="item in items"
          :key="item.prop"
          #[item.slot]="slotProps"
        >
          <slot :name="item.slot" v-bind="slotProps"></slot>
        </template>

        <template #search-actions>
          <!-- 操作按钮 -->
          <div
            class="flex w-full flex-shrink-0 items-center justify-start gap-2 md:w-auto md:justify-start"
          >
            <el-button
              type="primary"
              :loading="loading"
              @click="handleSearchDebounced"
            >
              {{ searchText }}
            </el-button>

            <el-button v-if="showReset" @click="handleReset">
              {{ resetText }}
            </el-button>

            <el-button
              v-if="showCollapse && hasCollapsibleItems"
              link
              @click="toggleCollapse"
            >
              {{ collapsed ? expandText : collapseText }}
              <el-icon class="ml-1">
                <component :is="collapsed ? ArrowDown : ArrowUp" />
              </el-icon>
            </el-button>

            <slot name="extra"></slot>
          </div>
        </template>
      </Form>
      <!-- 操作按钮 -->
      <div
        class="mb-4 flex w-full flex-shrink-0 items-center justify-start gap-2 md:w-auto md:justify-start"
      >
        <el-button
          type="primary"
          :loading="loading"
          @click="handleSearchDebounced"
        >
          {{ searchText }}
        </el-button>

        <el-button v-if="showReset" @click="handleReset">
          {{ resetText }}
        </el-button>

        <el-button
          v-if="showCollapse && hasCollapsibleItems"
          link
          @click="toggleCollapse"
        >
          {{ collapsed ? expandText : collapseText }}
          <el-icon class="ml-1">
            <component :is="collapsed ? ArrowDown : ArrowUp" />
          </el-icon>
        </el-button>

        <slot name="extra"></slot>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* 修复输入框和下拉框样式 */
/* :deep(.search-form .el-form-item) {
  margin-right: 16px;
  margin-bottom: 16px;
}

:deep(.search-form .el-form-item:last-child) {
  margin-right: 0;
} */

/* 调整下拉框宽度 */
/* :deep(.search-form .el-select) {
  width: auto;
  min-width: 180px !important;
} */

/* 支持自定义宽度的查询条件 */
/* :deep(.search-form [data-custom-width]) {
  width: var(--custom-width) !important;
  min-width: var(--custom-width) !important;
}

:deep(.search-form [data-custom-width] .el-input) {
  width: var(--custom-width) !important;
  min-width: var(--custom-width) !important;
}

:deep(.search-form [data-custom-width] .el-select) {
  width: var(--custom-width) !important;
  min-width: var(--custom-width) !important;
}

:deep(.search-form [data-custom-width] .el-date-editor) {
  width: var(--custom-width) !important;
  min-width: var(--custom-width) !important;
}

:deep(.search-form .el-date-editor) {
  width: auto;
  min-width: 200px;
} */

/* 确保表单项有足够的空间 */
:deep(.search-form .el-form-item) {
  min-width: 200px;
  /* margin-right: 20px; */
  margin-bottom: 16px;
}

/* 统一所有输入框的高度 */
:deep(.search-form .el-input),
:deep(.search-form .el-input__wrapper),
:deep(.search-form .el-date-editor),
:deep(.search-form .el-date-editor .el-input__wrapper),
:deep(.search-form .el-date-editor .el-input),
:deep(.search-form .el-select),
:deep(.search-form .el-select__wrapper),
:deep(.search-form .el-select .el-input__wrapper) {
  height: 35px !important;
}

:deep(.search-form .el-input .el-input__inner),
:deep(.search-form .el-date-editor .el-input__inner),
:deep(.search-form .el-date-editor .el-input__wrapper .el-input__inner) {
  height: 35px !important;
  line-height: 35px !important;
}
</style>
