<script setup lang="ts">
import { computed, ref, unref } from 'vue';

import { ElInput, ElPopover } from 'element-plus';

import { Icon } from '../../icon';
import IconPicker from './icon-picker.vue';

interface Props {
  // 是否可清空
  clearable?: boolean;
  // 是否禁用
  disabled?: boolean;
  // 弹出层中图标容器高度
  iconContainerHeight?: string;
  // 图标大小
  iconSize?: number;
  // 当前选中的图标名
  modelValue?: string;
  // 每页显示数量
  pageSize?: number;
  // 输入框占位符
  placeholder?: string;
  // 弹出层宽度
  popoverWidth?: number | string;
  // 图标集合前缀
  prefix?: string;
  // 是否显示图标集合选择
  showPrefix?: boolean;
  // 是否显示搜索框
  showSearch?: boolean;
  // 是否显示已选中图标
  showSelectedIcon?: boolean;
  // 是否显示统计信息
  showTotal?: boolean;
  // 输入框大小
  size?: 'default' | 'large' | 'small';
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: '请选择图标',
  size: 'default',
  disabled: false,
  clearable: false,
  popoverWidth: 500,
  iconContainerHeight: '400px',
  iconSize: 24,
  prefix: 'ep',
  pageSize: 60,
  showPrefix: false,
  showSearch: true,
  showSelectedIcon: false,
  showTotal: true,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'change', value: string): void;
  (e: 'select', iconName: string): void;
}>();

const inputRef = ref<typeof ElInput>();
const popoverRef = ref<typeof ElPopover>();

// 弹出层可见性
const popoverVisible = ref(false);

// 当前选中的图标
const selectedIcon = computed({
  get: () => props.modelValue,
  set: (value: string) => {
    emit('update:modelValue', value);
    emit('change', value);
  },
});

// 显示的完整图标名称（带前缀）
const fullIconName = computed(() => {
  if (!selectedIcon.value) return '';
  if (selectedIcon.value.includes(':')) {
    return selectedIcon.value;
  }
  return `${props.prefix}:${selectedIcon.value}`;
});

// 处理图标选择
const handleIconSelect = (iconName: string) => {
  selectedIcon.value = iconName;
  emit('select', iconName);
  popoverVisible.value = false;
};

const onClickOutside = () => {
  unref(popoverRef)?.popperRef?.delayHide?.();
};

// 处理清空
const handleClear = () => {
  selectedIcon.value = '';
  emit('select', '');
};

// 处理弹出层关闭
const handlePopoverHide = () => {
  popoverVisible.value = false;
};
</script>

<template>
  <el-input
    ref="inputRef"
    v-model="selectedIcon"
    :placeholder="placeholder"
    :size="size"
    :disabled="disabled"
    :clearable="clearable"
    class="icon-picker-input"
    v-click-outside="onClickOutside"
    @clear="handleClear"
  >
    <template #append>
      <el-button>
        <Icon
          v-if="fullIconName"
          :name="fullIconName"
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
  <el-popover
    ref="popoverRef"
    :width="popoverWidth"
    placement="bottom-end"
    trigger="click"
    :virtual-ref="inputRef"
    virtual-triggering
    @hide="handlePopoverHide"
  >
    <!-- 弹出层内容 -->
    <IconPicker
      :model-value="selectedIcon"
      :height="iconContainerHeight"
      :icon-size="iconSize"
      :prefix="prefix"
      :page-size="pageSize"
      :show-prefix="showPrefix"
      :show-search="showSearch"
      :show-selected-icon="showSelectedIcon"
      :show-total="showTotal"
      @select="handleIconSelect"
    />
  </el-popover>
</template>

<style scoped>
.icon-picker-input {
  cursor: pointer;
}

.icon-picker-input :deep(.el-input__inner) {
  cursor: pointer;
}

/* 旋转动画 */
.rotate-180 {
  transform: rotate(180deg);
}
</style>
