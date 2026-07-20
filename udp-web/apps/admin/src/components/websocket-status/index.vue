<template>
  <div class="websocket-status" :class="statusClass">
    <div class="status-indicator" :class="indicatorClass"></div>
    <span class="status-text">{{ statusText }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue';
import { useWebSocketStore } from '#/store/websocket';

const websocketStore = useWebSocketStore();

// 连接状态（响应式）
const connectionStatus = computed(() => {
  if (websocketStore.isConnected) {
    return 'connected';
  } else if (websocketStore.socket?.readyState === WebSocket.CONNECTING) {
    return 'connecting';
  } else {
    return 'disconnected';
  }
});

// 状态文本
const statusText = computed(() => {
  switch (connectionStatus.value) {
    case 'connected':
      return 'WebSocket已连接';
    case 'connecting':
      return 'WebSocket连接中...';
    case 'disconnected':
      return 'WebSocket未连接';
    default:
      return 'WebSocket状态未知';
  }
});

// 状态样式类
const statusClass = computed(() => {
  return `status-${connectionStatus.value}`;
});

// 指示器样式类
const indicatorClass = computed(() => {
  return `indicator-${connectionStatus.value}`;
});

// 初始化页面可见性监听和自动连接
onMounted(() => {
  websocketStore.initPageVisibilityListener();
  websocketStore.autoConnect();
});

onUnmounted(() => {
  // 组件卸载时不需要特殊处理，store会继续管理连接
});
</script>

<style scoped>


/* 脉冲动画 */
@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.5;
  }
}

.websocket-status {
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 4px 8px;
  font-size: 12px;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.status-text {
  font-weight: 500;
}

/* 连接状态样式 */
.status-connected {
  color: #22c55e;
  background-color: rgb(34 197 94 / 10%);
}

.indicator-connected {
  background-color: #22c55e;
  box-shadow: 0 0 4px rgb(34 197 94 / 50%);
}

/* 连接中状态样式 */
.status-connecting {
  color: #fbbf24;
  background-color: rgb(251 191 36 / 10%);
}

.indicator-connecting {
  background-color: #fbbf24;
  animation: pulse 1.5s infinite;
}

/* 断开连接状态样式 */
.status-disconnected {
  color: #ef4444;
  background-color: rgb(239 68 68 / 10%);
}

.indicator-disconnected {
  background-color: #ef4444;
}
</style>
