# Icon 图标组件

基于 @iconify/vue 的图标组件，支持动态class绑定。

## 基本用法

```vue
<template>
  <Icon name="ep:star" :size="24" />
</template>

<script setup>
import { Icon } from '@udp/component-ui';
</script>
```

## 属性

| 属性名 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| name | string | - | 图标名称（必填） |
| size | number \| string | 16 | 图标大小 |
| color | string | 'currentColor' | 图标颜色 |
| hoverColor | string | '' | 悬停时的颜色 |
| clickable | boolean | false | 是否可点击 |
| class | string \| object \| array | '' | 自定义类名（支持Vue所有class绑定格式） |

## 动态Class支持

组件支持Vue 3的所有class绑定格式：

### 字符串格式

```vue
<template>
  <Icon name="ep:star" class="text-blue-500 hover:text-blue-700" />
</template>
```

### 对象格式

```vue
<template>
  <Icon
    name="ep:heart"
    :class="{
      'text-red-500': isLiked,
      'text-gray-400': !isLiked,
      'animate-pulse': isLoading,
    }"
  />
</template>

<script setup>
import { ref } from 'vue';

const isLiked = ref(false);
const isLoading = ref(false);
</script>
```

### 数组格式

```vue
<template>
  <Icon
    name="ep:setting"
    :class="[
      'text-gray-600',
      { 'animate-spin': isActive },
      'hover:text-gray-800',
    ]"
  />
</template>

<script setup>
import { ref } from 'vue';

const isActive = ref(false);
</script>
```

### 响应式对象

```vue
<template>
  <Icon name="ep:circle-check" :class="iconClass" />
</template>

<script setup>
import { ref, computed } from 'vue';

const status = ref('pending'); // 'pending' | 'success' | 'error'

const iconClass = computed(() => ({
  'text-yellow-500': status.value === 'pending',
  'text-green-500': status.value === 'success',
  'text-red-500': status.value === 'error',
  'animate-spin': status.value === 'pending',
}));
</script>
```

## 可点击图标

```vue
<template>
  <Icon
    name="ep:delete"
    :clickable="true"
    hover-color="#ff4757"
    class="text-gray-500 hover:text-red-500"
    @click="handleDelete"
  />
</template>

<script setup>
const handleDelete = (event) => {
  console.log('删除按钮被点击', event);
};
</script>
```

## 事件

| 事件名 | 参数                | 说明                                  |
| ------ | ------------------- | ------------------------------------- |
| click  | (event: MouseEvent) | 当 clickable 为 true 时，点击图标触发 |

## 样式定制

组件内置了基础样式类：

- `.iconify` - 基础图标样式
- `.clickable-icon` - 可点击图标样式

可以通过class属性添加自定义样式：

```vue
<template>
  <!-- 使用 Tailwind CSS -->
  <Icon
    name="ep:star"
    class="text-yellow-500 transition-colors hover:text-yellow-600"
  />

  <!-- 使用自定义CSS -->
  <Icon name="ep:heart" class="custom-heart-icon" />
</template>

<style>
.custom-heart-icon {
  color: #e74c3c;
  transition: all 0.3s ease;
}

.custom-heart-icon:hover {
  color: #c0392b;
  transform: scale(1.1);
}
</style>
```

## 注意事项

1. 图标名称格式：`前缀:图标名`，如 `ep:star`、`mdi:home` 等
2. 当使用 Tailwind 颜色类时，会覆盖 color 属性
3. 动态class支持所有Vue 3的class绑定语法
4. 建议在项目中统一图标尺寸，保持界面一致性
