# UdpLink 链接组件

用于创建超链接的组件，支持多种类型和样式。

## 基础用法

### 链接类型

```vue
<template>
  <div>
    <UdpLink href="https://example.com">默认链接</UdpLink>
    <UdpLink type="primary" href="https://example.com">主要链接</UdpLink>
    <UdpLink type="success" href="https://example.com">成功链接</UdpLink>
    <UdpLink type="warning" href="https://example.com">警告链接</UdpLink>
    <UdpLink type="danger" href="https://example.com">危险链接</UdpLink>
    <UdpLink type="info" href="https://example.com">信息链接</UdpLink>
  </div>
</template>
```

### 下划线样式

```vue
<template>
  <UdpLink href="#" underline>带下划线的链接</UdpLink>
</template>
```

### 禁用状态

```vue
<template>
  <UdpLink disabled>禁用的链接</UdpLink>
  <UdpLink href="#" disabled>禁用的外部链接</UdpLink>
</template>
```

### 打开新窗口

```vue
<template>
  <UdpLink href="https://example.com" target="_blank">
    打开新窗口
  </UdpLink>
</template>
```

### 带图标的链接

```vue
<template>
  <div>
    <UdpLink href="#" :icon="ArrowRight" icon-position="right">
      查看详情
    </UdpLink>

    <UdpLink href="#" :icon="Download">
      下载文件
    </UdpLink>
  </div>
</template>

<script setup lang="ts">
import { ArrowRight, Download } from '@element-plus/icons-vue';
</script>
```

### 点击事件

```vue
<template>
  <UdpLink @click="handleClick">
    点击触发事件
  </UdpLink>
</template>

<script setup lang="ts">
const handleClick = () => {
  console.log('Link clicked');
};
</script>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| type | `'default' \| 'primary' \| 'success' \| 'warning' \| 'danger' \| 'info'` | `'default'` | 链接类型 |
| href | `string` | - | 链接地址 |
| target | `'_blank' \| '_self' \| '_parent' \| '_top'` | - | 目标（同 HTML target 属性） |
| disabled | `boolean` | `false` | 是否禁用 |
| underline | `boolean` | `false` | 是否显示下划线 |
| icon | `string \| object \| boolean` | `false` | 图标组件或名称 |
| iconPosition | `'left' \| 'right'` | `'right'` | 图标位置 |
| customStyle | `Record<string, string>` | `{}` | 自定义样式 |

### Events

| 事件名 | 类型 | 说明 |
|--------|------|------|
| click | `(event: MouseEvent) => void` | 点击事件（禁用状态下不触发） |

### 图标支持

当 `icon` 为 `true` 时，默认显示右箭头图标。也可以指定具体的图标名称或组件：

```vue
<template>
  <!-- 使用默认箭头图标 -->
  <UdpLink href="#" :icon="true">查看详情</UdpLink>

  <!-- 使用 Element Plus Icons -->
  <UdpLink href="#" :icon="ArrowRight" :icon-position="'right'">查看详情</UdpLink>

  <!-- 使用自定义图标 -->
  <UdpLink href="#" :icon="CustomIcon">自定义</UdpLink>
</template>
```
