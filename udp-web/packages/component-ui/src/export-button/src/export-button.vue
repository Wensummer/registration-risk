<script lang="ts" setup generic="T = import('./types').BaseExportParams">
import { ref, computed, inject } from 'vue';
import { ElMessage } from 'element-plus';
import { downloadFileFromBlob } from '@udp-core/shared/utils';
import type { ExportButtonProps, ExportState } from './types';
import LoadingAnimation from './loading-animation.vue';
import {Icon} from "../../icon";
import {ICON_TYPE_MAP} from "../../constant";

defineOptions({
  name: 'ExportButton',
});

const props = withDefaults(defineProps<ExportButtonProps<T>>(), {
  type: 'default',
  size: 'default',
  text: '导出',
  loadingType: 'spinner',
  loadingText: '导出中...',
  minLoadingTime: 800,
  disabled: false,
  showProgress: false,
  progressFormat: (percent: number) => `${percent}%`,
  successMessage: '导出成功',
  errorMessage: '导出失败',
  concurrent: false,
  cache: false,
});

const emit = defineEmits<{
  start: [];
  progress: [percent: number];
  success: [result: any];
  error: [error: any];
  finally: [];
}>();

/**
 * 规范化进度值，确保其在有效范围内
 * @param progress 原始进度值
 * @returns 规范化后的进度值（0-100之间的整数）
 */
const normalizeProgress = (progress: number | undefined | null): number => {
  // 处理 undefined、null、NaN、Infinity 等异常值
  if (progress === undefined || progress === null || !Number.isFinite(progress)) {
    return 0;
  }

  // 限制在 0-100 范围内
  const clamped = Math.max(0, Math.min(100, progress));

  // 四舍五入到整数，避免小数显示问题
  return Math.round(clamped);
};

// 组件状态
const state = ref<ExportState>({
  loading: false,
  progress: 0,
  error: null,
  success: false,
});

// 非并发模式下，检查是否有其他导出正在进行
const globalExportingCount = inject('globalExportingCount', ref(0));

// 计算按钮状态
const isDisabled = computed(() => {
  return props.disabled ||
    state.value.loading ||
    (!props.concurrent && globalExportingCount.value > 0);
});

// 计算按钮文本
const buttonText = computed(() => {
  if (state.value.loading) {
    if (props.showProgress) {
      const normalizedProgress = normalizeProgress(state.value.progress);
      if (normalizedProgress > 0) {
        try {
          return props.progressFormat(normalizedProgress);
        } catch (error) {
          console.warn('进度格式化函数执行失败:', error);
          return `${normalizedProgress}%`;
        }
      }
    }
    return props.loadingText;
  }
  return props.text;
});

// 导出逻辑
const handleExport = async () => {
  if (isDisabled.value) return;

  // 重置状态
  state.value = {
    loading: true,
    progress: 0,
    error: null,
    success: false,
  };

  // 记录开始时间
  const startTime = Date.now();

  try {
    // 更新全局导出计数
    globalExportingCount.value++;

    // 触发开始事件
    emit('start');
    props.onStart?.();

    // 模拟进度更新或使用真实进度
    let progressTimer: number | undefined;
    let isRealProgress = false; // 标记是否使用真实进度

    if (props.showProgress) {
      // 启动模拟进度（会被真实进度覆盖）
      progressTimer = window.setInterval(() => {
        if (!isRealProgress && state.value.progress < 30) {
          // 规范化进度值，确保在有效范围内
          const currentProgress = normalizeProgress(state.value.progress);
          const increment = crypto.getRandomValues(new Uint8Array(1))[0] / 255 * 5; // 减小增量，避免跳跃过大
          const newProgress = normalizeProgress(currentProgress + increment);

          // 限制模拟进度最大值为30
          const clampedProgress = Math.min(newProgress, 30);

          state.value.progress = clampedProgress;
          emit('progress', clampedProgress);
          props.onProgress?.(clampedProgress);
        }
      }, 200);
    }

    // 调用导出API，传递真实进度回调
    const response = await props.exportApi(props.params, (realProgress: number) => {
      isRealProgress = true; // 标记收到真实进度
      if (progressTimer) {
        clearInterval(progressTimer); // 清除模拟进度
        progressTimer = undefined;
      }

      // 规范化真实进度值，确保有效性
      const normalizedProgress = normalizeProgress(realProgress);
      state.value.progress = normalizedProgress;
      emit('progress', normalizedProgress);
      props.onProgress?.(normalizedProgress);
    });

    // 清除进度定时器
    if (progressTimer) {
      clearInterval(progressTimer);
    }
    // 确保最终进度为100（规范化处理）
    const finalProgress = normalizeProgress(100);
    state.value.progress = finalProgress;
    emit('progress', finalProgress);
    props.onProgress?.(finalProgress);

    // 确保最小加载时间
    const elapsed = Date.now() - startTime;
    const minTime = props.minLoadingTime || 800; // 默认最小800ms
    const remainingTime = Math.max(0, minTime - elapsed);

    if (remainingTime > 0) {
      await new Promise(resolve => setTimeout(resolve, remainingTime));
    }

    // 使用工具函数下载文件
    downloadFileFromBlob({
      fileName: (props.params as any).fileName || 'export.xlsx',
      source: response,
    });

    // 标记成功
    state.value.success = true;

    // 显示成功消息
    if (props.successMessage) {
      ElMessage.success(props.successMessage);
    }

    // 触发成功事件
    emit('success', response);
    props.onSuccess?.(response);

  } catch (error: any) {
    console.error('导出失败:', error);

    // 记录错误
    state.value.error = error;

    // 显示错误消息
    if (props.errorMessage) {
      ElMessage.error(props.errorMessage);
    }

    // 触发错误事件
    emit('error', error);
    props.onError?.(error);

  } finally {
    // 更新状态
    state.value.loading = false;

    // 更新全局导出计数
    globalExportingCount.value--;

    // 触发完成事件
    emit('finally');
    props.onFinally?.();

    // 延迟重置状态
    setTimeout(() => {
      state.value.progress = 0;
    }, 1000);
  }
};
</script>

<template>
  <ElButton
    :type="type"
    :size="size"
    :disabled="isDisabled"
    :loading="state.loading"
    @click="handleExport"
  >
    <!-- 自定义加载动画 -->
    <template v-if="state.loading && loadingType !== 'spinner'" #loading>
      <LoadingAnimation
        :type="loadingType"
        :text="loadingText"
        :progress="state.progress"
        :progress-format="progressFormat"
      >
        <!-- 自定义loading插槽 -->
        <template v-if="loadingType === 'custom'" #default>
          <slot name="loading">
            <span>{{ loadingText }}</span>
          </slot>
        </template>
      </LoadingAnimation>
    </template>

    <!-- 按钮图标 -->
    <template v-if="!state.loading" #icon>
      <slot name="icon">
        <Icon :name="ICON_TYPE_MAP.export" />
      </slot>
    </template>

    <!-- 按钮文本 -->
    <span v-if="!state.loading || loadingType === 'spinner'">{{ buttonText }}</span>
  </ElButton>
</template>

<style scoped>
/* 按钮在loading状态下的样式调整 */
:deep(.el-button.is-loading) {
  pointer-events: none;
}

/* 确保loading动画在按钮内正确显示 */
:deep(.el-button .el-loading-spinner) {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 6px;
}

/* 进度条在按钮内的样式 */
:deep(.el-button .export-loading-progress) {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 6px;
}

/* 确保按钮文本不被压缩 */
:deep(.el-button span) {
  white-space: nowrap;
}
</style>
