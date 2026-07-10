# UdpDivider 分割线组件

用于分隔内容区域的分割线组件。

## 基础用法

### 水平分割线

```vue
<template>
  <div>
    <p>上方内容</p>
    <UdpDivider />
    <p>下方内容</p>
  </div>
</template>
```

### 带文字的分割线

```vue
<template>
  <div>
    <p>上方内容</p>
    <UdpDivider>文字</UdpDivider>
    <p>下方内容</p>
  </div>
</template>
```

### 文字位置

```vue
<template>
  <div>
    <UdpDivider content-position="left">左对齐</UdpDivider>
    <UdpDivider content-position="center">居中</UdpDivider>
    <UdpDivider content-position="right">右对齐</UdpDivider>
  </div>
</template>
```

### 虚线分割线

```vue
<template>
  <div>
    <UdpDivider border-style="dashed">虚线</UdpDivider>
    <UdpDivider border-style="dotted">点线</UdpDivider>
  </div>
</template>
```

### 垂直分割线

```vue
<template>
  <div>
    <span>左侧</span>
    <UdpDivider direction="vertical" />
    <span>中间</span>
    <UdpDivider direction="vertical" />
    <span>右侧</span>
  </div>
</template>
```

### 自定义样式

```vue
<template>
  <UdpDivider
    border-style="dashed"
    :custom-style="{ borderColor: '#2270EF', margin: '20px 0' }"
  >
    自定义颜色
  </UdpDivider>
</template>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| direction | `'horizontal' \| 'vertical'` | `'horizontal'` | 分割线方向 |
| contentPosition | `'left' \| 'center' \| 'right'` | `'center'` | 内容位置（仅水平方向有效） |
| borderStyle | `'solid' \| 'dashed' \| 'dotted'` | `'solid'` | 边框样式 |
| customStyle | `Record<string, string>` | `{}` | 自定义样式 |

### Slots

| 插槽名 | 说明 |
|--------|------|
| default | 分割线内容（文字） |

## 使用场景

### 文章段落分隔

```vue
<template>
  <article>
    <h2>第一章</h2>
    <p>第一章内容...</p>
    <UdpDivider>第一章结束</UdpDivider>
    <h2>第二章</h2>
    <p>第二章内容...</p>
  </article>
</template>
```

### 表单区域分隔

```vue
<template>
  <UdpForm>
    <UdpFormItem label="基本信息">
      <!-- 基本信息表单项 -->
    </UdpFormItem>
    <UdpDivider>详细设置</UdpDivider>
    <UdpFormItem label="详细配置">
      <!-- 详细配置表单项 -->
    </UdpFormItem>
  </UdpForm>
</template>
```

### 垂直分隔（面包屑等）

```vue
<template>
  <div class="breadcrumb">
    <UdpLink href="/home">首页</UdpLink>
    <UdpDivider direction="vertical" />
    <UdpLink href="/products">产品</UdpLink>
    <UdpDivider direction="vertical" />
    <UdpText>详情</UdpText>
  </div>
</template>
```
