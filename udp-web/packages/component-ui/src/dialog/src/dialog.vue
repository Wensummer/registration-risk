<script setup lang="ts">
import type { DialogProps } from './types';

import { computed } from 'vue';

import { Close } from '@element-plus/icons-vue';
import { useDebounceFn } from '@vueuse/core';

import { Icon } from '../../icon';
import {ICON_TYPE_MAP} from "../../constant";

defineOptions({
  name: 'Dialog',
});

const props = withDefaults(defineProps<DialogProps>(), {
  width: '518px',
  bodyClass: '',
  headerClass: '',
  title: '',
  icon: '',
  showIcon: true,
  showClose: true,
  closeOnClickModal: true,
  closeOnPressEscape: true,
  modal: true,
  showCancelButton: true,
  showConfirmButton: true,
  showFooter: true, // 2026年6月10日 fjl modify
  cancelText: '取消',
  confirmText: '确定',
  cancelLoading: false,
  confirmLoading: false,
  cancelDisabled: false,
  confirmDisabled: false,
  center: false,
  draggable: false,
  destroyOnClose: true,
  fullscreen: false,
  appendToBody: false,
  iconSize: 14,
  iconColor: '#FFFFFF',
  customClass: '',
  top: '',
  zIndex: 2000,
  type: 'page',
  beforeClose: undefined,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'close'): void;
  (e: 'cancel'): void;
  (e: 'confirm'): void;
  (e: 'opened'): void;
  (e: 'closed'): void;
  (e: 'open'): void;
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
  <el-dialog
    class="upd-dialog"
    :model-value="modelValue"
    :title="title"
    :width="width"
    :header-class="headerClass"
    :body-class="bodyClass"
    :fullscreen="fullscreen"
    :show-close="false"
    :close-on-click-modal="closeOnClickModal"
    :close-on-press-escape="closeOnPressEscape"
    :modal="modal"
    :center="center"
    :draggable="draggable"
    :destroy-on-close="destroyOnClose"
    :append-to-body="appendToBody"
    :custom-class="customClass"
    :top="top"
    :z-index="zIndex"
    :before-close="handleBeforeClose"
    @update:model-value="$emit('update:modelValue', $event)"
    @opened="$emit('opened')"
    @closed="$emit('closed')"
    @open="$emit('open')"
    v-bind="$attrs"
  >
    <!-- 自定义头部 -->
    <template #header>
      <div class="flex w-full items-center justify-between">
        <div class="flex items-center gap-3">
          <!-- 图标 -->
          <div
            v-if="showIcon && headerIcon"
            class="bg-primary flex h-[22px] w-[22px] items-center justify-center rounded-full"
          >
            <Icon :name="headerIcon" :size="iconSize" :color="iconColor" />
          </div>
          <!-- 标题 -->
          <span class="text-foreground text-base font-medium">{{ title }}</span>
        </div>

        <!-- 关闭按钮 -->
        <el-button
          v-if="showClose"
          class="rounded-full !p-1 hover:bg-gray-200"
          link
          @click="handleClose"
        >
          <el-icon class="text-muted-foreground text-lg"><Close /></el-icon>
        </el-button>
      </div>
    </template>

    <!-- 默认插槽内容 -->
    <slot></slot>

    <!-- 自定义底部 -->
    <template v-if="showFooter" #footer>
      <slot name="footer">
        <div v-if="showCancelButton || showConfirmButton" class="flex justify-end gap-3">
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
    </template>
  </el-dialog>
</template>

<style lang="scss">
/* 使用更具体的选择器和 !important 规则来提高样式优先级 */
html body .el-overlay .upd-dialog.el-dialog {
  --el-dialog-border-radius: calc(var(--radius) + 6px);

  @apply absolute left-1/2 top-1/2 m-0 flex max-h-[calc(100vh-136px)] -translate-x-1/2 -translate-y-1/2 flex-col !important;

  padding: 0 !important;

  .el-dialog__header {
    @apply mr-[0] bg-gray-100 p-4 px-5 py-3 dark:border-gray-700 dark:bg-gray-800 !important;

    border-bottom: 1px solid #f0f0f0 !important;
    border-radius: var(--el-dialog-border-radius) var(--el-dialog-border-radius)
      0 0 !important;
  }

  .el-dialog__body {
    @apply flex-1 overflow-y-auto p-5;
  }

  .el-dialog__footer {
    @apply bg-background px-5 py-3 dark:border-gray-700 !important;

    border-top: 1px solid #f0f0f0 !important;
    border-radius: 0 0 var(--el-dialog-border-radius)
      var(--el-dialog-border-radius) !important;
  }

  .el-dialog__headerbtn {
    display: none !important;
  }
}

html body .el-overlay .upd-dialog.el-dialog.is-fullscreen {
  max-height: unset !important;
}
</style>
