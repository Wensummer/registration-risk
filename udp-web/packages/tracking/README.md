# @udp/tracking

通用埋点 SDK，支持自动拦截和手动埋点。可以自动记录页面访问、按钮点击、表单提交等用户行为事件，并支持自定义事件处理器。

## 特性

- ✅ **自动拦截路由跳转** - 自动记录页面访问和离开
- ✅ **自动拦截点击事件** - 自动记录按钮、链接等点击行为
- ✅ **自动拦截表单提交** - 自动记录表单提交事件
- ✅ **手动埋点 API** - 支持在代码中手动触发埋点
- ✅ **控制台打印** - 所有事件都会打印到控制台，方便调试
- ✅ **可配置** - 支持自定义配置，包括忽略某些元素、自定义事件处理器等
- ✅ **TypeScript 支持** - 完整的类型定义
- ✅ **框架无关** - 核心功能不依赖任何框架，可独立使用
- ✅ **Vue 插件支持** - 提供 Vue 3 插件，方便集成

## 安装

### 在 monorepo 中使用

```bash
# 在目标应用目录中
pnpm add @udp/tracking
```

### 作为独立包使用

```bash
npm install @udp/tracking
# 或
yarn add @udp/tracking
# 或
pnpm add @udp/tracking
```

## 快速开始

### Vue 3 项目

```typescript
import { createApp } from 'vue';
import { createRouter } from 'vue-router';
import { installTrackingPlugin } from '@udp/tracking/vue';

const app = createApp(App);
const router = createRouter({ /* ... */ });

// 安装埋点插件
installTrackingPlugin(app, router, {
  enabled: true,
  consoleLog: true,
  autoTrackRoute: true,
  autoTrackClick: true,
  autoTrackForm: true,
});

app.use(router);
app.mount('#app');
```

### 非 Vue 项目（纯 JavaScript/TypeScript）

```typescript
import { createTracking, getTracking } from '@udp/tracking';

// 创建埋点实例
const tracking = createTracking({
  enabled: true,
  consoleLog: true,
  autoTrackClick: true,
  autoTrackForm: true,
});

// 手动触发埋点
tracking.track('自定义事件', {
  action: '用户操作',
  data: 'some data',
});
```

## API 文档

### 核心 API

#### `createTracking(options?: TrackingOptions): TrackingSDK`

创建埋点 SDK 实例。

```typescript
import { createTracking } from '@udp/tracking';

const tracking = createTracking({
  enabled: true,              // 是否启用埋点
  consoleLog: true,           // 是否打印到控制台
  autoTrackRoute: true,       // 是否自动拦截路由（需要配合 Vue 插件）
  autoTrackClick: true,       // 是否自动拦截点击
  autoTrackForm: true,        // 是否自动拦截表单
  ignoreSelectors: [          // 忽略的选择器
    '.no-tracking',
  ],
  onEvent: (event) => {       // 自定义事件处理器
    // 发送到服务器
    fetch('/api/tracking', {
      method: 'POST',
      body: JSON.stringify(event),
    });
  },
});
```

#### `getTracking(): TrackingSDK | null`

获取已创建的埋点实例。

```typescript
import { getTracking } from '@udp/tracking';

const tracking = getTracking();
tracking?.track('事件名称');
```

#### `destroyTracking(): void`

销毁埋点实例。

```typescript
import { destroyTracking } from '@udp/tracking';

destroyTracking();
```

### 实例方法

#### `track(name: string, params?: Record<string, any>): void`

手动触发自定义事件。

```typescript
tracking.track('用户操作', {
  action: '点击了某个按钮',
  page: '首页',
});
```

#### `trackPageView(path: string, title?: string): void`

记录页面访问。

```typescript
tracking.trackPageView('/home', '首页');
```

#### `trackPageLeave(path: string, title?: string): void`

记录页面离开。

```typescript
tracking.trackPageLeave('/home', '首页');
```

#### `trackClick(name: string, params?: Record<string, any>): void`

记录按钮点击。

```typescript
tracking.trackClick('提交按钮', {
  formId: 'login-form',
});
```

#### `trackFormSubmit(formName: string, params?: Record<string, any>): void`

记录表单提交。

```typescript
tracking.trackFormSubmit('登录表单', {
  username: 'user123',
});
```

#### `setUserInfo(userInfo: Record<string, any>): void`

设置用户信息，之后的所有事件都会包含用户信息。

```typescript
tracking.setUserInfo({
  userId: '123',
  userName: '张三',
  department: '技术部',
});
```

#### `getEvents(): TrackingEvent[]`

获取所有事件记录。

```typescript
const events = tracking.getEvents();
console.log('所有埋点事件:', events);
```

#### `clearEvents(): void`

清空事件记录。

```typescript
tracking.clearEvents();
```

#### `setEnabled(enabled: boolean): void`

启用/禁用埋点。

```typescript
tracking.setEnabled(false); // 禁用
tracking.setEnabled(true);  // 启用
```

### Vue 插件 API

#### `installTrackingPlugin(app: App, router: Router, options?: TrackingOptions): void`

安装 Vue 插件，自动集成路由拦截。

```typescript
import { installTrackingPlugin } from '@udp/tracking/vue';
import { createApp } from 'vue';
import { createRouter } from 'vue-router';

const app = createApp(App);
const router = createRouter({ /* ... */ });

installTrackingPlugin(app, router, {
  enabled: true,
  autoTrackRoute: true,
  // ... 其他配置
});
```

## 使用示例

### 在 Vue 组件中使用

```vue
<script setup lang="ts">
import { getTracking } from '@udp/tracking';

const tracking = getTracking();

const handleClick = () => {
  // 业务逻辑
  doSomething();
  
  // 埋点
  tracking?.track('自定义事件', {
    buttonName: '提交',
    timestamp: Date.now(),
  });
};
</script>

<template>
  <button @click="handleClick">提交</button>
</template>
```

### 使用全局实例

SDK 会在 `window` 对象上挂载 `$tracking`（使用 Vue 插件时）：

```typescript
// 在浏览器控制台中使用
window.$tracking?.track('测试事件', { test: true });

// 在非 Vue 组件中使用
const tracking = (window as any).$tracking;
tracking?.trackClick('按钮名称');
```

### 自定义埋点名称

在 HTML 中添加 `data-tracking` 属性：

```html
<button data-tracking="提交订单">提交</button>
```

### 忽略某些元素

添加 `data-no-tracking` 属性：

```html
<button data-no-tracking>不需要埋点的按钮</button>
```

或在配置中设置：

```typescript
createTracking({
  ignoreSelectors: ['.no-tracking', '[data-no-tracking]'],
});
```

## 配置选项

### TrackingOptions

```typescript
interface TrackingOptions {
  /** 是否启用埋点 */
  enabled?: boolean;
  /** 是否打印到控制台 */
  consoleLog?: boolean;
  /** 是否自动拦截路由 */
  autoTrackRoute?: boolean;
  /** 是否自动拦截点击事件 */
  autoTrackClick?: boolean;
  /** 是否自动拦截表单事件 */
  autoTrackForm?: boolean;
  /** 需要忽略的选择器（不进行自动埋点） */
  ignoreSelectors?: string[];
  /** 自定义事件处理器 */
  onEvent?: (event: TrackingEvent) => void;
  /** 获取用户信息的方法 */
  getUserInfo?: () => Promise<Record<string, any>> | Record<string, any>;
  /** 是否在开发环境启用 */
  enableInDev?: boolean;
  /** 是否为开发环境（如果未提供，会自动检测） */
  isDev?: boolean;
}
```

## 事件数据结构

每个埋点事件包含以下信息：

```typescript
interface TrackingEvent {
  type: string;              // 事件类型
  name: string;              // 事件名称
  params?: Record<string, any>;  // 事件参数
  path?: string;             // 页面路径
  title?: string;            // 页面标题
  timestamp: number;         // 时间戳
  userInfo?: {               // 用户信息（如果设置了）
    userId?: string | number;
    userName?: string;
    [key: string]: any;
  };
  deviceInfo?: {             // 设备信息
    userAgent?: string;
    screenWidth?: number;
    screenHeight?: number;
  };
}
```

## 事件类型

- `page_view` - 页面访问
- `page_leave` - 页面离开
- `button_click` - 按钮点击
- `link_click` - 链接点击
- `form_submit` - 表单提交
- `form_input` - 表单输入（暂未实现）
- `custom` - 自定义事件

## 最佳实践

1. **使用 data-tracking 属性**：为重要按钮添加 `data-tracking` 属性，可以自定义埋点名称

2. **忽略不需要埋点的元素**：对于不需要埋点的元素，添加 `data-no-tracking` 属性或使用配置忽略

3. **在关键业务节点手动埋点**：对于重要的业务操作，建议手动添加埋点，确保数据准确

4. **使用自定义事件处理器发送到服务器**：在生产环境中，建议配置 `onEvent` 将事件发送到服务器

```typescript
onEvent: async (event) => {
  try {
    await fetch('/api/tracking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
  } catch (error) {
    console.error('埋点发送失败:', error);
  }
}
```

## 注意事项

1. SDK 使用单例模式，整个应用只有一个实例
2. 自动拦截使用事件捕获（capture phase），可以拦截所有点击事件
3. 控制台打印只在开发环境或配置 `consoleLog: true` 时生效
4. 事件记录存储在内存中，刷新页面后会清空（如需持久化，请使用自定义事件处理器）
5. Vue 插件需要 Vue 3 和 Vue Router 4，但核心功能不依赖任何框架

## 开发

```bash
# 构建
pnpm build

# 开发模式（stub）
pnpm stub
```

## 许可证

MIT
