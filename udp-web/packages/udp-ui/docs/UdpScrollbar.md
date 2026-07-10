# UdpScrollbar 滚动条组件

用于替换原生滚动条的自定义滚动条组件。

## 基础用法

### 固定高度滚动

```vue
<template>
  <UdpScrollbar height="400px">
    <div v-for="i in 50" :key="i">
      内容 {{ i }}
    </div>
  </UdpScrollbar>
</template>
```

### 最大高度滚动

```vue
<template>
  <UdpScrollbar max-height="300px">
    <div v-for="i in 30" :key="i">
      内容 {{ i }}
    </div>
  </UdpScrollbar>
</template>
```

### 横向滚动

```vue
<template>
  <UdpScrollbar height="200px">
    <div style="white-space: nowrap;">
      <span v-for="i in 50" :key="i" style="display: inline-block; margin-right: 20px;">
        横向内容 {{ i }}
      </span>
    </div>
  </UdpScrollbar>
</template>
```

### 始终显示滚动条

```vue
<template>
  <UdpScrollbar height="300px" :always="true">
    <p>内容...</p>
  </UdpScrollbar>
</template>
```

### 使用原生滚动条

```vue
<template>
  <UdpScrollbar height="300px" :native="true">
    <p>使用原生滚动条...</p>
  </UdpScrollbar>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| height | `string \| number` | - | 容器高度 |
| maxHeight | `string \| number` | - | 容器最大高度 |
| native | `boolean` | `false` | 是否使用原生滚动条 |
| wrapStyle | `Record<string, string> \| string` | - | 包裹容器的样式 |
| wrapClass | `string` | - | 包裹容器的类名 |
| viewClass | `string` | - | 视图容器的类名 |
| viewStyle | `Record<string, string> \| string` | - | 视图容器的样式 |
| noresize | `boolean` | `false` | 不监听容器大小变化 |
| tag | `string` | `'div'` | 视图容器的标签 |
| always | `boolean` | `false` | 始终显示滚动条 |
| minSize | `number` | `20` | 滚动条最小尺寸 |
| customStyle | `Record<string, string>` | `{}` | 自定义样式 |

### Events

| 事件名 | 类型 | 说明 |
|--------|------|------|
| scroll | `(event: Event) => void` | 滚动时触发 |

### Methods

| 方法名 | 说明 |
|--------|------|
| scrollTo | 滚动到指定位置 |
| setScrollTop | 设置垂直滚动距离 |
| setScrollLeft | 设置水平滚动距离 |
| update | 更新滚动条状态 |

## 使用场景

### 长列表滚动

```vue
<template>
  <UdpScrollbar height="500px">
    <UdpTable :data="tableData" :columns="columns" />
  </UdpScrollbar>
</template>

<script setup lang="ts">
const tableData = ref([
  // 大量数据...
]);
</script>
```

### 卡片内容滚动

```vue
<template>
  <UdpCard>
    <template #header>
      <h3>消息列表</h3>
    </template>
    <UdpScrollbar height="400px">
      <div v-for="msg in messages" :key="msg.id" class="message-item">
        {{ msg.content }}
      </div>
    </UdpScrollbar>
  </UdpCard>
</template>
```

### 日志输出

```vue
<template>
  <div class="log-container">
    <UdpScrollbar height="300px" ref="scrollbarRef">
      <div v-for="(log, index) in logs" :key="index" class="log-item">
        <UdpText :type="log.type">{{ log.time }}</UdpText>
        {{ log.message }}
      </div>
    </UdpScrollbar>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue';

const scrollbarRef = ref();
const logs = ref([]);

const addLog = (message: string, type = 'info') => {
  logs.value.push({
    time: new Date().toLocaleTimeString(),
    message,
    type,
  });

  // 自动滚动到底部
  nextTick(() => {
    const scrollbar = scrollbarRef.value?.scrollbar;
    if (scrollbar) {
      scrollbar.setScrollTop(scrollbar.scrollHeight);
    }
  });
};
</script>

<style scoped>
.log-container {
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
}

.log-item {
  padding: 8px 12px;
  border-bottom: 1px solid var(--el-border-color-lighter);
  font-family: monospace;
  font-size: 13px;
}
</style>
```

### 图片预览滚动

```vue
<template>
  <UdpScrollbar height="400px">
    <div v-for="url in imageUrls" :key="url" class="image-item">
      <img :src="url" alt="preview" />
    </div>
  </UdpScrollbar>
</template>

<script setup lang="ts">
const imageUrls = ref([
  'https://example.com/image1.jpg',
  'https://example.com/image2.jpg',
  // ...
]);
</script>

<style scoped>
.image-item {
  margin-bottom: 16px;
  text-align: center;
}

.image-item img {
  max-width: 100%;
  border-radius: 8px;
}
</style>
```

## 暗色模式

UdpScrollbar 会自动适配暗色模式，滚动条颜色会相应调整。

```vue
<template>
  <!-- 亮色模式 -->
  <UdpScrollbar height="300px">
    <p>亮色模式内容...</p>
  </UdpScrollbar>

  <!-- 暗色模式（自动适配） -->
  <div class="dark">
    <UdpScrollbar height="300px">
      <p>暗色模式内容...</p>
    </UdpScrollbar>
  </div>
</template>
```
