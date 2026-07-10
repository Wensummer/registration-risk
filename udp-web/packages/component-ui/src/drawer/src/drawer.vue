<script setup lang="ts">
import { computed } from 'vue';

import { useDebounceFn } from '@vueuse/core';

import { Icon } from '../../icon';

import {ICON_TYPE_MAP, type IconType} from '../../constant'

interface Props {
  // 关闭前的回调
  beforeClose?: (done: () => void) => void;
  // 取消按钮禁用状态
  cancelDisabled?: boolean;
  // 取消按钮加载状态
  cancelLoading?: boolean;
  // 取消按钮文本
  cancelText?: string;
  // 确认按钮禁用状态
  confirmDisabled?: boolean;
  // 确认按钮加载状态
  confirmLoading?: boolean;
  // 确认按钮文本
  confirmText?: string;
  // 关闭时销毁内容
  destroyOnClose?: boolean;
  // 抽屉方向
  direction?: 'btt' | 'ltr' | 'rtl' | 'ttb';
  // 隐藏底部
  hideFooter?: boolean;
  // 隐藏头部
  hideHeader?: boolean;
  // 头部图标，支持iconify字符串
  icon?: string;
  // 图标颜色
  iconColor?: string;
  // 图标大小
  iconSize?: number | string;
  // v-model绑定
  modelValue: boolean;
  // 显示取消按钮
  showCancelButton?: boolean;
  // 显示关闭图标
  showCloseIcon?: boolean;
  // 显示确认按钮
  showConfirmButton?: boolean;
  // 显示头部图标
  showIcon?: boolean;
  // 抽屉尺寸
  size?: number | string;
  // 抽屉标题
  title?: string;
  // 类型
  type?: IconType;
}

const props = withDefaults(defineProps<Props>(), {
  direction: 'rtl',
  size: '500px',
  destroyOnClose: true,
  hideHeader: false,
  showCloseIcon: true,
  hideFooter: false,
  showCancelButton: true,
  showConfirmButton: true,
  cancelText: '取消',
  confirmText: '确定',
  cancelLoading: false,
  confirmLoading: false,
  cancelDisabled: false,
  confirmDisabled: false,
  showIcon: true,
  iconSize: 14,
  iconColor: '#FFFFFF',
  type: 'add',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'close'): void;
  (e: 'cancel'): void;
  (e: 'confirm'): void;
  (e: 'opened'): void;
  (e: 'closed'): void;
}>();

const headerIcon = computed(() => {
  if (props.icon) return props.icon;
  return ICON_TYPE_MAP[props.type] ?? '';
});

// 处理关闭
const handleClose = () => {
  emit('update:modelValue', false);
  emit('close');
};

// 处理取消
const handleCancel = () => {
  emit('cancel');
  if (!props.cancelLoading) {
    handleClose();
  }
};

// 处理确认
const handleConfirmDebounced = useDebounceFn(() => {
  emit('confirm');
}, 500);

// 处理关闭前回调
const handleBeforeClose = (done: () => void) => {
  if (props.beforeClose) {
    props.beforeClose(done);
  } else {
    done();
  }
};
</script>

<template>
  <el-drawer
    :model-value="modelValue"
    :direction="direction"
    :size="size"
    :with-header="false"
    :destroy-on-close="destroyOnClose"
    :before-close="handleBeforeClose"
    body-class="!p-[0]"
    @update:model-value="$emit('update:modelValue', $event)"
    @opened="$emit('opened')"
    @closed="$emit('closed')"
    v-bind="$attrs"
  >
    <div class="flex h-full w-full flex-col overflow-y-hidden">
      <!-- 自定义头部 -->
      <div
        class="flex items-center justify-between bg-gray-100 p-4 dark:bg-gray-800"
        v-if="!hideHeader"
      >
        <div class="flex items-center gap-3">
          <!-- 图标 -->
          <div
            v-if="showIcon && headerIcon"
            class="bg-primary flex h-[22px] w-[22px] items-center justify-center rounded-full"
          >
            <Icon :name="headerIcon" :size="iconSize" :color="iconColor" />
          </div>
          <!-- 自定义头部组件插槽 -->
          <slot name="header" :icon="icon">
            <span class="text-foreground text-base font-medium">{{
              title
            }}</span>
          </slot>
        </div>
        <!-- 关闭按钮 -->
        <Icon
          v-if="showCloseIcon"
          name="material-symbols:close"
          :size="16"
          class="flex-shrink-0 cursor-pointer text-gray-400 transition-colors duration-300 hover:text-gray-600"
          clickable
          hover-color="#666"
          @click="handleClose"
        />
      </div>

      <!-- 内容区域 -->
      <div class="flex-1 overflow-y-auto p-5">
        <slot></slot>
      </div>

      <!-- 底部按钮区域 -->
      <div
        class="border-t border-gray-200 bg-white px-5 py-4 dark:border-gray-700 dark:bg-gray-800"
        v-if="!hideFooter"
      >
        <slot name="footer">
          <div class="flex justify-end gap-3">
            <el-button
              v-if="showCancelButton"
              @click="handleCancel"
              :loading="cancelLoading"
              :disabled="cancelDisabled"
            >
              {{ cancelText }}
            </el-button>
            <el-button
              v-if="showConfirmButton"
              type="primary"
              @click="handleConfirmDebounced"
              :loading="confirmLoading"
              :disabled="confirmDisabled"
            >
              {{ confirmText }}
            </el-button>
          </div>
        </slot>
      </div>
    </div>
  </el-drawer>
</template>

