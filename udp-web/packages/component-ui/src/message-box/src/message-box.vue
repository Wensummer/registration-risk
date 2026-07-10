<script setup lang="ts">
import { computed } from 'vue';

export interface MessageBoxProps {
  buttonSize?: 'default' | 'large' | 'small';
  cancelButtonText?: string;
  confirmButtonText?: string;
  confirmButtonType?: 'danger' | 'info' | 'primary' | 'success' | 'warning';
  confirmLoading?: boolean;
  message?: string;
  showCancelButton?: boolean;
  showConfirmButton?: boolean;
  subMessage?: string;
  title?: string;
  type?: 'delete' | 'error' | 'info' | 'success' | 'warning';
  visible?: boolean;
}

interface MessageBoxEmits {
  (e: 'update:visible', value: boolean): void;
  (e: 'confirm'): void;
  (e: 'cancel'): void;
}

const props = withDefaults(defineProps<MessageBoxProps>(), {
  visible: false,
  type: 'info',
  title: '操作提示',
  message: '',
  subMessage: '',
  showCancelButton: true,
  showConfirmButton: true,
  cancelButtonText: '取消',
  confirmButtonText: '确定',
  confirmButtonType: 'primary',
  buttonSize: 'default',
  confirmLoading: false,
});

const emit = defineEmits<MessageBoxEmits>();

const visible = computed({
  get: () => props.visible,
  set: (value: boolean) => emit('update:visible', value),
});

// 图标配置（使用文本替代图标）
const iconConfig = computed(() => {
  const configs = {
    success: {
      text: '✓',
      containerClass: 'icon-success',
      iconClass: 'text-success',
    },
    warning: {
      text: '⚠',
      containerClass: 'icon-warning',
      iconClass: 'text-warning',
    },
    error: {
      text: '✕',
      containerClass: 'icon-error',
      iconClass: 'text-error',
    },
    info: {
      text: 'ℹ',
      containerClass: 'icon-info',
      iconClass: 'text-info',
    },
    delete: {
      text: '🗑',
      containerClass: 'icon-delete',
      iconClass: 'text-delete',
    },
  };

  return configs[props.type];
});

const iconText = computed(() => iconConfig.value.text);
const iconContainerClass = computed(() => iconConfig.value.containerClass);
const iconClass = computed(() => iconConfig.value.iconClass);

const handleConfirm = () => {
  emit('confirm');
};

const handleCancel = () => {
  emit('cancel');
  visible.value = false;
};
</script>

<template>
  <el-dialog
    v-model="visible"
    :width="400"
    :show-close="false"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :append-to-body="false"
    align-center
    class="custom-message-box"
    :z-index="20001"
  >
    <!-- 自定义头部 -->
    <template #header>
      <div class="message-header">
        <span class="header-title">{{ title }}</span>
        <button class="close-button" @click="handleCancel">✕</button>
      </div>
    </template>

    <!-- 内容区域 -->
    <div class="message-box-content">
      <!-- 图标区域 -->
      <div class="icon-wrapper">
        <div class="icon-container" :class="iconContainerClass">
          <span class="icon-text" :class="iconClass">{{ iconText }}</span>
        </div>
      </div>

      <!-- 消息内容 -->
      <div class="message-content">
        <div class="message-text" v-html="message"></div>
        <div v-if="subMessage" class="sub-message-text">{{ subMessage }}</div>
      </div>
    </div>

    <!-- 按钮区域 -->
    <template #footer>
      <div class="message-footer">
        <el-button
          v-if="showCancelButton"
          @click="handleCancel"
          :size="buttonSize"
        >
          {{ cancelButtonText }}
        </el-button>
        <el-button
          v-if="showConfirmButton"
          :type="confirmButtonType"
          @click="handleConfirm"
          :size="buttonSize"
          :loading="confirmLoading"
        >
          {{ confirmButtonText }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.custom-message-box {
  // 确保对话框在函数式调用时正确显示
  :deep(.el-dialog) {
    max-width: 90vw;
    margin: 0 !important;
  }

  :deep(.el-dialog__header) {
    padding: 20px 20px 16px;
    margin-right: 0;
    border-bottom: 1px solid #f0f0f0;
  }

  :deep(.el-dialog__body) {
    padding: 24px 20px;
  }

  :deep(.el-dialog__footer) {
    padding: 16px 20px 20px;
    border-top: 1px solid #f0f0f0;
  }

  .message-header {
    display: flex;
    align-items: center;
    justify-content: space-between;

    .header-title {
      font-size: 18px;
      font-weight: 500;
      color: #1f2937;
    }

    .close-button {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      color: #9ca3af;
      cursor: pointer;
      background: none;
      border: none;
      transition: color 0.15s ease-in-out;

      &:hover {
        color: #4b5563;
      }
    }
  }

  .message-box-content {
    display: flex;
    flex-direction: column;
    gap: 20px;
    align-items: center;
    text-align: center;

    .icon-wrapper {
      .icon-container {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 80px;
        height: 80px;
        margin: 0 auto;
        border-radius: 50%;
        transition: all 0.3s ease;

        .icon-text {
          font-size: 32px;
          font-weight: bold;
        }

        &:hover {
          transform: scale(1.05);
        }

        // 成功样式
        &.icon-success {
          background-color: #dcfce7;

          .text-success {
            color: #059669;
          }
        }

        // 警告样式
        &.icon-warning {
          background-color: #fed7aa;

          .text-warning {
            color: #ea580c;
          }
        }

        // 错误样式
        &.icon-error {
          background-color: #fee2e2;

          .text-error {
            color: #dc2626;
          }
        }

        // 信息样式
        &.icon-info {
          background-color: #dbeafe;

          .text-info {
            color: #2563eb;
          }
        }

        // 删除样式
        &.icon-delete {
          background-color: #f3f4f6;

          .text-delete {
            color: #4b5563;
          }
        }
      }
    }

    .message-content {
      .message-text {
        margin-bottom: 8px;
        font-size: 16px;
        font-weight: 500;
        line-height: 1.5;
        color: #333;
      }

      .sub-message-text {
        font-size: 14px;
        line-height: 1.4;
        color: #666;
      }
    }
  }

  .message-footer {
    display: flex;
    gap: 12px;
    justify-content: flex-end;
  }
}

// 深色主题适配
.dark {
  .custom-message-box {
    :deep(.el-dialog__header) {
      border-bottom-color: #3a3a3a;
    }

    :deep(.el-dialog__footer) {
      border-top-color: #3a3a3a;
    }

    .message-header {
      .header-title {
        color: #e5e5e5;
      }

      .close-button {
        color: #a3a3a3;

        &:hover {
          color: #e5e5e5;
        }
      }
    }

    .message-box-content {
      .message-content {
        .message-text {
          color: #e5e5e5;
        }

        .sub-message-text {
          color: #a3a3a3;
        }
      }
    }
  }
}
</style>
