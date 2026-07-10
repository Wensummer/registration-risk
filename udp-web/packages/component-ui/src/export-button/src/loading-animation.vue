<script lang="ts" setup>
import { computed } from 'vue';
import type { LoadingType } from './types';

interface LoadingAnimationProps {
  type: LoadingType;
  text?: string;
  progress?: number;
  progressFormat?: (percent: number) => string;
}

const props = withDefaults(defineProps<LoadingAnimationProps>(), {
  type: 'spinner',
  text: '导出中...',
  progress: 0,
  progressFormat: (percent: number) => `${percent}%`,
});

/**
 * 规范化进度值
 */
const normalizeProgress = (progress: number | undefined | null): number => {
  if (progress === undefined || progress === null || !Number.isFinite(progress)) {
    return 0;
  }
  return Math.max(0, Math.min(100, Math.round(progress)));
};

const progressText = computed(() => {
  const normalizedProgress = normalizeProgress(props.progress);
  if (normalizedProgress > 0) {
    try {
      return props.progressFormat!(normalizedProgress);
    } catch (error) {
      console.warn('进度格式化函数执行失败:', error);
      return `${normalizedProgress}%`;
    }
  }
  return props.text;
});
</script>

<template>
  <!-- 默认旋转点动画 -->
  <div v-if="type === 'spinner'" class="export-loading-spinner">
    <div class="spinner-container">
      <div class="spinner-dots">
        <div v-for="i in 4" :key="i" class="spinner-dot" :style="{ animationDelay: `${(i - 1) * 0.3}s` }"></div>
      </div>
    </div>
    <div class="loading-text">{{ text }}</div>
  </div>

  <!-- 进度条动画 -->
  <div v-else-if="type === 'progress'" class="export-loading-progress">
    <div class="progress-container">
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: `${normalizeProgress(progress)}%` }"></div>
      </div>
      <div class="progress-percent">{{ progressText }}</div>
    </div>
  </div>

  <!-- 脉冲圆环动画 -->
  <div v-else-if="type === 'pulse'" class="export-loading-pulse">
    <div class="pulse-container">
      <div class="pulse-ring"></div>
      <div class="pulse-ring-inner"></div>
    </div>
    <div class="loading-text">{{ text }}</div>
  </div>

  <!-- 跳动点动画 -->
  <div v-else-if="type === 'dots'" class="export-loading-dots">
    <div class="dots-container">
      <div v-for="i in 3" :key="i" class="jumping-dot" :style="{ animationDelay: `${(i - 1) * 0.15}s` }"></div>
    </div>
    <div class="loading-text">{{ text }}</div>
  </div>

  <!-- 自定义插槽 -->
  <div v-else-if="type === 'custom'" class="export-loading-custom">
    <slot>
      <div class="loading-text">{{ text }}</div>
    </slot>
  </div>
</template>

<style scoped>


@keyframes spinner-rotate {
  to { transform: rotate(405deg); }
}

@keyframes spinner-fade {
  to { opacity: 1; }
}

@keyframes pulse-scale {
  0%, 100% { opacity: 1; transform: scale(1); }

  50% { opacity: 0.3; transform: scale(1.3); }
}

@keyframes pulse-inner {
  0%, 100% { transform: translate(-50%, -50%) scale(1); }

  50% { transform: translate(-50%, -50%) scale(0.8); }
}

@keyframes jumping {
  0% { transform: translateY(0); }

  100% { transform: translateY(-12px); }
}

.export-loading-spinner,
.export-loading-progress,
.export-loading-pulse,
.export-loading-dots,
.export-loading-custom {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  justify-content: center;
  min-height: 20px;
}

.loading-text {
  font-size: 12px;
  color: var(--el-text-color-regular);
  white-space: nowrap;
}

/* 旋转点动画 */
.spinner-container {
  position: relative;
  width: 32px;
  height: 32px;
}

.spinner-dots {
  position: relative;
  width: 100%;
  height: 100%;
  transform: rotate(45deg);
  animation: spinner-rotate 1.2s linear infinite;
}

.spinner-dot {
  position: absolute;
  width: 8px;
  height: 8px;
  background: var(--el-color-primary);
  border-radius: 50%;
  opacity: 0.3;
  animation: spinner-fade 1s linear infinite alternate;
}

.spinner-dot:nth-child(1) { top: 0; left: 0; }

.spinner-dot:nth-child(2) { top: 0; right: 0; }

.spinner-dot:nth-child(3) { right: 0; bottom: 0; }

.spinner-dot:nth-child(4) { bottom: 0; left: 0; }

/* 进度条动画 */
.progress-container {
  display: flex;
  gap: 8px;
  align-items: center;
  width: 120px;
}

.progress-bar {
  flex: 1;
  height: 4px;
  overflow: hidden;
  background: var(--el-fill-color-light);
  border-radius: 2px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--el-color-primary), var(--el-color-primary-light-3));
  border-radius: 2px;
  transition: width 0.3s ease;
}

.progress-percent {
  min-width: 30px;
  font-size: 11px;
  color: var(--el-text-color-regular);
  text-align: right;
  white-space: nowrap;
}

/* 脉冲圆环动画 */
.pulse-container {
  position: relative;
  width: 32px;
  height: 32px;
}

.pulse-ring {
  position: absolute;
  width: 100%;
  height: 100%;
  border: 2px solid var(--el-color-primary);
  border-radius: 50%;
  animation: pulse-scale 1.5s ease-in-out infinite;
}

.pulse-ring-inner {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 12px;
  height: 12px;
  background: var(--el-color-primary);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  animation: pulse-inner 1.5s ease-in-out infinite;
}

/* 跳动点动画 */
.dots-container {
  display: flex;
  gap: 4px;
  align-items: center;
}

.jumping-dot {
  width: 8px;
  height: 8px;
  background: var(--el-color-primary);
  border-radius: 50%;
  animation: jumping 0.6s ease-in-out infinite alternate;
}
</style>
