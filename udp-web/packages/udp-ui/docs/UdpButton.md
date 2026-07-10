# UdpButton 按钮组件

基于 Element Plus ElButton 封装的按钮组件，集成 UDP 设计 Token 系统。

## 基础用法

使用 `type` 属性定义按钮类型。

```vue
<template>
  <div class="button-demo">
    <UdpButton>默认按钮</UdpButton>
    <UdpButton type="primary">主要按钮</UdpButton>
    <UdpButton type="success">成功按钮</UdpButton>
    <UdpButton type="warning">警告按钮</UdpButton>
    <UdpButton type="danger">危险按钮</UdpButton>
  </div>
</template>

<script setup lang="ts">
import { UdpButton } from '@udp/ui';
</script>
```

## 禁用状态

使用 `disabled` 属性禁用按钮。

```vue
<template>
  <UdpButton disabled>禁用按钮</UdpButton>
  <UdpButton type="primary" disabled>禁用主要按钮</UdpButton>
</template>
```

## 加载状态

使用 `loading` 属性显示加载状态。

```vue
<template>
  <UdpButton loading>加载中...</UdpButton>
  <UdpButton type="primary" :loading="isLoading" @click="handleClick">
    点击加载
  </UdpButton>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { UdpButton } from '@udp/ui';

const isLoading = ref(false);

const handleClick = () => {
  isLoading.value = true;
  setTimeout(() => {
    isLoading.value = false;
  }, 2000);
};
</script>
```

## 尺寸

使用 `size` 属性设置按钮尺寸。

```vue
<template>
  <UdpButton size="large">大型按钮</UdpButton>
  <UdpButton>默认按钮</UdpButton>
  <UdpButton size="small">小型按钮</UdpButton>
</template>
```

## 圆角按钮

使用 `round` 属性设置圆角按钮。

```vue
<template>
  <UdpButton round>圆角按钮</UdpButton>
  <UdpButton type="primary" round>主要圆角按钮</UdpButton>
</template>
```

## 圆形按钮

使用 `circle` 属性设置圆形按钮，通常用于图标按钮。

```vue
<template>
  <UdpButton circle>
    <Search />
  </UdpButton>
  <UdpButton type="primary" circle>
    <Plus />
  </UdpButton>
</template>

<script setup lang="ts">
import { Search, Plus } from '@element-plus/icons-vue';
</script>
```

## 文字按钮

使用 `text` 属性设置文字按钮。

```vue
<template>
  <UdpButton text>文字按钮</UdpButton>
  <UdpButton type="primary" text>主要文字按钮</UdpButton>
</template>
```

## 链接按钮

使用 `link` 属性设置链接按钮。

```vue
<template>
  <UdpButton link>链接按钮</UdpButton>
  <UdpButton type="primary" link>主要链接按钮</UdpButton>
</template>
```

## 朴素按钮

使用 `plain` 属性设置朴素按钮。

```vue
<template>
  <UdpButton type="primary" plain>朴素主要按钮</UdpButton>
  <UdpButton type="success" plain>朴素成功按钮</UdpButton>
</template>
```

## 自定义颜色

使用 `color` 属性自定义按钮颜色。

```vue
<template>
  <UdpButton color="#626aef">自定义颜色</UdpButton>
  <UdpButton color="linear-gradient(to right, #626aef, #b486ff)">渐变色</UdpButton>
</template>
```

## 图标按钮

使用 `icon` 属性或默认插槽添加图标。

```vue
<template>
  <UdpButton type="primary" :icon="Search">搜索</UdpButton>
  <UdpButton type="success">
    <Check style="margin-right: 8px" />
    确认
  </UdpButton>
</template>

<script setup lang="ts">
import { Search, Check } from '@element-plus/icons-vue';
</script>
```

## 按钮组

使用按钮组展示一组相关操作。

```vue
<template>
  <UdpButtonGroup>
    <UdpButton type="primary">上一页</UdpButton>
    <UdpButton type="primary">下一页</UdpButton>
  </UdpButtonGroup>
</template>

<script setup lang="ts">
import { UdpButton, UdpButtonGroup } from '@udp/ui';
</script>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| type | `'default' \| 'primary' \| 'success' \| 'warning' \| 'danger' \| 'info'` | `'default'` | 按钮类型 |
| size | `'large' \| 'default' \| 'small'` | `'default'` | 按钮尺寸 |
| disabled | `boolean` | `false` | 是否禁用 |
| loading | `boolean` | `false` | 是否加载中 |
| plain | `boolean` | `false` | 是否朴素按钮 |
| text | `boolean` | `false` | 是否文字按钮 |
| link | `boolean` | `false` | 是否链接按钮 |
| round | `boolean` | `false` | 是否圆角按钮 |
| circle | `boolean` | `false` | 是否圆形按钮 |
| icon | `string \| Component` | - | 图标组件 |
| nativeType | `'button' \| 'submit' \| 'reset'` | `'button'` | 原生 type 属性 |
| color | `string` | - | 自定义颜色 |
| buttonClass | `string \| string[] \| object` | - | 自定义类名 |

### Events

| 事件名 | 类型 | 说明 |
|--------|------|------|
| click | `(event: MouseEvent) => void` | 点击事件 |

### Slots

| 插槽名 | 说明 |
|--------|------|
| default | 按钮内容 |
