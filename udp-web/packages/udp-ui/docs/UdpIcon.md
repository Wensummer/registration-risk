# UdpIcon 图标组件

用于显示 Element Plus Icons 或自定义图标的组件。

## 基础用法

### 使用 Element Plus Icons

```vue
<template>
  <div>
    <UdpIcon :icon="Search" />
    <UdpIcon :icon="User" />
    <UdpIcon :icon="Setting" />
    <UdpIcon :icon="Close" />
  </div>
</template>

<script setup lang="ts">
import { UdpIcon } from '@udp/ui';
import { Search, User, Setting, Close } from '@element-plus/icons-vue';
</script>
```

### 自定义图标组件

```vue
<template>
  <UdpIcon :icon="CustomIcon" />
</template>

<script setup lang="ts">
import { UdpIcon } from '@udp/ui';

// 自定义图标组件
const CustomIcon = {
  template: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5z"/></svg>'
};
</script>
```

### 图标尺寸

```vue
<template>
  <div>
    <UdpIcon :icon="Search" size="xs" />
    <UdpIcon :icon="Search" size="sm" />
    <UdpIcon :icon="Search" size="base" />
    <UdpIcon :icon="Search" size="lg" />
    <UdpIcon :icon="Search" size="xl" />
    <UdpIcon :icon="Search" size="xxl" />
    <UdpIcon :icon="Search" size="xxxl" />
  </div>
</template>
```

### 自定义颜色

```vue
<template>
  <div>
    <UdpIcon :icon="Check" color="#11C67E" />
    <UdpIcon :icon="Close" color="#FF674D" />
    <UdpIcon :icon="Warning" color="#FB8A4B" />
  </div>
</template>
```

### 旋转动画

```vue
<template>
  <UdpIcon :icon="Loading" :spin="true" />
</template>
```

### 自定义大小

```vue
<template>
  <UdpIcon :icon="Star" :customSize="32" />
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| icon | `string \| object` | - | 图标名称（Element Plus Icons）或自定义图标组件 |
| size | `'xs' \| 'sm' \| 'base' \| 'lg' \| 'xl' \| 'xxl' \| 'xxxl'` | `'base'` | 图标尺寸 |
| color | `string` | - | 自定义颜色（CSS 颜色值） |
| spin | `boolean` | `false` | 是否旋转 |
| customSize | `number` | - | 自定义图标大小（像素） |

### 尺寸对照表

| 尺寸 | 值（px） |
|------|---------|
| xs | 12 |
| sm | 14 |
| base | 16 |
| lg | 20 |
| xl | 24 |
| xxl | 28 |
| xxxl | 32 |

### Element Plus Icons 常用图标

```typescript
import {
  // 导航类
  Home, Setting, User, Lock, Unlock, Bell,
  // 操作类
  Search, Close, Check, Plus, Minus, Edit, Delete,
  // 方向类
  ArrowRight, ArrowLeft, ArrowUp, ArrowDown,
  // 状态类
  Loading, Success, Warning, Error, Info,
  // 文件类
  Folder, Document, Picture, Video,
  // 其他
  Star, Heart, Share, Download, Upload,
} from '@element-plus/icons-vue';
```

## 最佳实践

### 1. 按钮中使用图标

```vue
<template>
  <UdpButton :icon="Search">搜索</UdpButton>
  <UdpButton type="primary" :icon="Plus">新增</UdpButton>
</template>
```

### 2. 文本中的图标

```vue
<template>
  <UdpText>
    <UdpIcon :icon="Check" size="sm" />
    操作成功
  </UdpText>
</template>
```

### 3. 可点击的图标按钮

```vue
<template>
  <UdpIcon :icon="Edit" @click="handleEdit" style="cursor: pointer" />
</template>
```
