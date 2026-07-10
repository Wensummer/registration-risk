# WebSocket Store 使用指南

## 概述

基于 Pinia 的响应式 WebSocket 状态管理，为 UDP Foundation 提供企业级实时通信能力。

## 核心特性

- 🔄 **智能重连** - 指数退避算法，页面刷新恢复，可见性感知
- 💓 **心跳保活** - 30秒间隔，自动检测连接健康状态  
- 📨 **消息处理** - JSON/文本双格式，支持自定义回调机制
- 💾 **状态持久化** - localStorage 保存，页面刷新无感恢复
- 🎯 **Vue 集成** - 响应式状态，DevTools 调试支持

## 快速开始

### 1. 基础使用

```typescript
import { useWebSocketStore } from '#/store/websocket';

const websocketStore = useWebSocketStore();

// 手动连接
const wsUrl = import.meta.env.VITE_WEBSOCKET_URL;
await websocketStore.connect(wsUrl);

// 响应式状态
const isConnected = computed(() => websocketStore.isConnected);
const statusText = computed(() => websocketStore.connectionStatusText);
```

### 2. 自动连接（推荐）

```typescript
onMounted(() => {
  websocketStore.initPageVisibilityListener(); // 页面可见性监听
  websocketStore.autoConnect();                // 智能自动连接
});
```

### 3. 消息处理

```typescript
// 发送消息
const success = websocketStore.sendMessage({
  type: 'notification',
  content: 'Hello WebSocket'
});

// 监听消息
watch(() => websocketStore.data, (data) => {
  if (data.isDot && data.message) {
    ElMessage.info(data.message);
  }
}, { deep: true });

// 设置回调
websocketStore.setNotificationCallback(() => {
  // 刷新数据或显示通知
  console.log('收到新消息');
});
```

## 认证集成

### 登录时连接

```typescript
// 在 auth store 中
async function authLogin(accessToken: string) {
  // ... 登录逻辑
  
  // 登录成功后建立 WebSocket 连接
  try {
    const wsUrl = import.meta.env.VITE_WEBSOCKET_URL;
    await websocketStore.connect(wsUrl);
    console.log('WebSocket连接建立成功');
  } catch (error) {
    console.error('WebSocket连接建立失败:', error);
  }
}
```

### 登出时断开

```typescript
async function logout() {
  websocketStore.disconnect();
  // ... 其他登出逻辑
}
```

## 实用模式

### 1. 全局状态监控

```vue
<!-- 在布局组件中显示连接状态 -->
<template>
  <div class="header">
    <websocket-status />
    <div :class="{ offline: !websocketStore.isConnected }">
      {{ websocketStore.connectionStatusText }}
    </div>
  </div>
</template>
```

### 2. 消息类型处理

```typescript
// 根据消息类型执行不同操作
websocketStore.setNotificationCallback(() => {
  const { type, data } = websocketStore.data;
  
  switch (type) {
    case 'notification':
      ElNotification.info(data.message);
      break;
    case 'data_update':
      refreshData();
      break;
    case 'user_online':
      updateUserStatus(data.userId, 'online');
      break;
  }
});
```

### 3. 条件连接

```typescript
// 只在特定页面启用 WebSocket
const route = useRoute();
const shouldConnect = computed(() => 
  ['/dashboard', '/chat', '/monitor'].includes(route.path)
);

watch(shouldConnect, (should) => {
  if (should && !websocketStore.isConnected) {
    websocketStore.autoConnect();
  } else if (!should && websocketStore.isConnected) {
    websocketStore.disconnect();
  }
});
```

## 最佳实践

### 1. 错误处理

```typescript
try {
  await websocketStore.connect(wsUrl);
} catch (error) {
  console.error('WebSocket连接失败:', error);
  ElMessage.error('网络连接失败，请检查网络设置');
}
```

### 2. 组件生命周期

```typescript
onMounted(() => {
  websocketStore.initPageVisibilityListener();
  websocketStore.autoConnect();
});

onUnmounted(() => {
  // 移除回调，但不断开连接（全局管理）
  websocketStore.setNotificationCallback(null);
});
```

### 3. 状态监听

```typescript
// 监听连接状态变化
watch(() => websocketStore.isConnected, (connected) => {
  if (connected) {
    console.log('WebSocket已连接，开始接收实时数据');
    startRealTimeUpdates();
  } else {
    console.log('WebSocket已断开，停止实时更新');
    stopRealTimeUpdates();
  }
});
```

## 故障排除

### 连接问题
- 检查 `VITE_WEBSOCKET_URL` 环境变量配置
- 确认用户已登录且有 `accountId`
- 验证网络连接和防火墙设置

### 重连问题  
- 查看 `isPageVisible` 和 `manualDisconnect` 状态
- 检查控制台重连日志和错误信息
- 确认重连次数未超过 `MAX_RECONNECT_ATTEMPTS`

### 消息问题
- 确认 `notificationCallback` 已正确设置
- 检查消息格式是否符合预期
- 查看 `websocketStore.data` 状态变化

## 配置参考

```bash
# .env 文件
VITE_WEBSOCKET_URL=ws://your-server.com:9102
```

```typescript
// 连接参数自动构建
// 无用户: ws://server.com/websocket  
// 有用户: ws://server.com/websocket?accountId=123
```

## API 参考

### 状态属性

- `isConnected: boolean` - 连接状态
- `connectionStatusText: string` - 状态文本
- `canSendMessage: boolean` - 是否可发送消息
- `data: WebSocketMessage` - 接收到的消息
- `reconnectAttempts: number` - 当前重连次数

### 方法

- `connect(url: string): Promise<void>` - 建立连接
- `disconnect(): void` - 断开连接
- `sendMessage(msg: string | object): boolean` - 发送消息
- `setNotificationCallback(callback: Function)` - 设置回调
- `autoConnect(): void` - 自动连接
- `resetState(): void` - 重置状态
