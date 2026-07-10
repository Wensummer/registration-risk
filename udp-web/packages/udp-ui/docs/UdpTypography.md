# UdpText 文字组件

用于展示各种文本内容的组件，支持多种类型、尺寸和样式。

## 基础用法

### 文本类型

```vue
<template>
  <div>
    <UdpText>默认文本</UdpText>
    <UdpText type="primary">主要文本</UdpText>
    <UdpText type="secondary">次要文本</UdpText>
    <UdpText type="success">成功文本</UdpText>
    <UdpText type="warning">警告文本</UdpText>
    <UdpText type="danger">危险文本</UdpText>
    <UdpText type="info">信息文本</UdpText>
  </div>
</template>
```

### 文本尺寸

```vue
<template>
  <div>
    <UdpText size="xs">超小文字 12px</UdpText>
    <UdpText size="sm">小号文字 13px</UdpText>
    <UdpText size="base">基础文字 14px</UdpText>
    <UdpText size="lg">大号文字 16px</UdpText>
    <UdpText size="xl">特大文字 18px</UdpText>
    <UdpText size="xxl">超大文字 20px</UdpText>
    <UdpText size="xxxl">标题文字 24px</UdpText>
  </div>
</template>
```

### 标题样式

```vue
<template>
  <div>
    <h1 class="udp-typography-h1">一级标题</h1>
    <h2 class="udp-typography-h2">二级标题</h2>
    <h3 class="udp-typography-h3">三级标题</h3>
    <h4 class="udp-typography-h4">四级标题</h4>
    <h5 class="udp-typography-h5">五级标题</h5>
    <h6 class="udp-typography-h6">六级标题</h6>
  </div>
</template>
```

### 文本省略

```vue
<template>
  <div>
    <!-- 单行省略 -->
    <UdpText ellipsis>
      这是一段很长的文本内容，超出容器宽度时会显示省略号...
    </UdpText>

    <!-- 多行省略 -->
    <UdpText :rows="2">
      这是一段很长的文本内容，超出两行时会显示省略号。
      这是第二行内容，继续显示更多文本...
    </UdpText>
  </div>
</template>
```

### 文本样式

```vue
<template>
  <div>
    <UdpText class="udp-typography-strong">粗体文字</UdpText>
    <UdpText class="udp-typography-italic">斜体文字</UdpText>
    <UdpText class="udp-typography-underline">下划线文字</UdpText>
    <UdpText class="udp-typography-delete">删除线文字</UdpText>
  </div>
</template>
```

### 代码样式

```vue
<template>
  <div>
    <UdpText>
      这是普通文本，<UdpText tag="code" class="udp-typography-code">inline code</UdpText> 内联代码
    </UdpText>

    <UdpText tag="kbd" class="udp-typography-kbd">Ctrl</UdpText> +
    <UdpText tag="kbd" class="udp-typography-kbd">C</UdpText>
  </div>
</template>
```

### 禁用状态

```vue
<template>
  <UdpText disabled>禁用的文本</UdpText>
</template>
```

### 自定义标签

```vue
<template>
  <div>
    <UdpText tag="h1">H1 标题</UdpText>
    <UdpText tag="h2">H2 标题</UdpText>
    <UdpText tag="p">段落文本</UdpText>
    <UdpText tag="span">行内文本</UdpText>
    <UdpText tag="div">块级文本</UdpText>
  </div>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| type | `'default' \| 'primary' \| 'secondary' \| 'success' \| 'warning' \| 'danger' \| 'info'` | `'default'` | 文本类型 |
| tag | `string` | `'span'` | 渲染的 HTML 标签 |
| size | `'xs' \| 'sm' \| 'base' \| 'lg' \| 'xl' \| 'xxl' \| 'xxxl'` | `'base'` | 文本尺寸 |
| disabled | `boolean` | `false` | 是否禁用 |
| ellipsis | `boolean` | `false` | 是否单行省略 |
| rows | `number` | - | 多行省略的行数 |
| copyable | `boolean` | `false` | 是否可复制 |
| customStyle | `Record<string, string>` | `{}` | 自定义样式 |

### Events

| 事件名 | 类型 | 说明 |
|--------|------|------|
| click | `(event: MouseEvent) => void` | 点击事件 |

### CSS 类名

| 类名 | 说明 |
|------|------|
| `udp-typography-h1` | 一级标题样式 |
| `udp-typography-h2` | 二级标题样式 |
| `udp-typography-h3` | 三级标题样式 |
| `udp-typography-h4` | 四级标题样式 |
| `udp-typography-h5` | 五级标题样式 |
| `udp-typography-h6` | 六级标题样式 |
| `udp-typography-paragraph` | 段落样式 |
| `udp-typography-strong` | 粗体 |
| `udp-typography-italic` | 斜体 |
| `udp-typography-underline` | 下划线 |
| `udp-typography-delete` | 删除线 |
| `udp-typography-code` | 代码样式 |
| `udp-typography-kbd` | 键盘样式 |
