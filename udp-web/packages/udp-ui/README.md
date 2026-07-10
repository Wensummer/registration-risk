# @udp/ui

基于 Element Plus 的 UDP UI 组件库，提供统一风格、完全可控的 Element Plus 组件封装。

## 特性

- 基于 Element Plus 进行二次封装
- 集成 UDP 设计 Token 系统
- 支持亮色/暗色主题
- 完整的 TypeScript 类型支持
- 按需导入支持

## 安装

```bash
pnpm add @udp/ui
```

## 使用

### 完整引入

```typescript
import { createApp } from 'vue';
import UDPUI from '@udp/ui';
// 样式会自动导入，无需手动引入

const app = createApp(App);
app.use(UDPUI);
```

### 按需引入

```vue
<script setup lang="ts">
import { UdpButton } from '@udp/ui';
</script>

<template>
  <UdpButton type="primary">点击我</UdpButton>
</template>
```

### 主题配置

组件库会自动适配 UDP 主题系统，无需额外配置。主题切换会自动应用到所有组件。

## 组件列表

### 基础组件

- `UdpButton` - 按钮组件
- `UdpInput` - 输入框
- `UdpSelect` - 选择器

### 表单组件

- `UdpForm` - 表单容器
- `UdpFormItem` - 表单项

### 数据展示

- `UdpTable` - 表格

### 反馈组件

- `UdpDialog` - 对话框
- `UdpMessage` - 消息提示

## 开发

```bash
# 安装依赖
pnpm install

# 构建
pnpm build
```

## License

MIT
