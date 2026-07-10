# UdpInput 输入框组件

基于 Element Plus ElInput 封装的输入框组件，集成 UDP 设计 Token 系统。

## 基础用法

```vue
<template>
  <UdpInput v-model="value" placeholder="请输入内容" />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { UdpInput } from '@udp/ui';

const value = ref('');
</script>
```

## 禁用状态

```vue
<template>
  <UdpInput disabled placeholder="禁用状态" />
</template>
```

## 可清空

使用 `clearable` 属性添加清空功能。

```vue
<template>
  <UdpInput v-model="value" clearable placeholder="可清空" />
</template>

<script setup lang="ts">
import { ref } from 'vue';
const value = ref('');
</script>
```

## 密码框

使用 `show-password` 属性添加密码显示/隐藏切换。

```vue
<template>
  <UdpInput v-model="value" type="password" show-password placeholder="请输入密码" />
</template>

<script setup lang="ts">
import { ref } from 'vue';
const value = ref('');
</script>
```

## 带图标的输入框

通过 `prefix-icon` 和 `suffix-icon` 属性添加图标。

```vue
<template>
  <UdpInput v-model="value" prefix-icon="User" placeholder="请输入用户名" />
  <UdpInput v-model="password" suffix-icon="View" type="password" placeholder="请输入密码" />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { User, View } from '@element-plus/icons-vue';

const value = ref('');
const password = ref('');
</script>
```

## 尺寸

```vue
<template>
  <UdpInput v-model="value" size="large" placeholder="大型输入框" />
  <UdpInput v-model="value" placeholder="默认输入框" />
  <UdpInput v-model="value" size="small" placeholder="小型输入框" />
</template>
```

## 字数统计

使用 `show-word-limit` 属性显示字数统计（仅对 textarea 有效）。

```vue
<template>
  <UdpInput
    v-model="value"
    type="textarea"
    :maxlength="100"
    show-word-limit
    placeholder="请输入内容"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
const value = ref('');
</script>
```

## 输入框插槽

使用插槽自定义输入内容。

```vue
<template>
  <UdpInput v-model="value" placeholder="请输入网址">
    <template #prepend>https://</template>
    <template #append>.com</template>
  </UdpInput>

  <UdpInput v-model="search" placeholder="请输入搜索内容">
    <template #prefix>
      <Search />
    </template>
    <template #suffix>
      <Calendar />
    </template>
  </UdpInput>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Search, Calendar } from '@element-plus/icons-vue';

const value = ref('');
const search = ref('');
</script>
```

## 文本域

使用 `type="textarea"` 创建文本域。

```vue
<template>
  <UdpInput
    v-model="value"
    type="textarea"
    :rows="4"
    placeholder="请输入内容"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
const value = ref('');
</script>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| modelValue | `string \| number` | - | 绑定值 |
| type | `'text' \| 'textarea' \| 'password'` | `'text'` | 输入框类型 |
| size | `'large' \| 'default' \| 'small'` | `'default'` | 输入框尺寸 |
| disabled | `boolean` | `false` | 是否禁用 |
| clearable | `boolean` | `false` | 是否可清空 |
| showPassword | `boolean` | `false` | 是否显示密码切换图标 |
| showWordLimit | `boolean` | `false` | 是否显示字数统计 |
| placeholder | `string` | - | 占位文本 |
| maxlength | `number` | - | 最大输入长度 |
| minlength | `number` | - | 最小输入长度 |
| prefixIcon | `string \| Component` | - | 输入框前缀图标 |
| suffixIcon | `string \| Component` | - | 输入框后缀图标 |
| readonly | `boolean` | `false` | 是否只读 |

### Events

| 事件名 | 类型 | 说明 |
|--------|------|------|
| update:modelValue | `(value: string \| number) => void` | 值改变时触发 |
| blur | `(event: FocusEvent) => void` | 失去焦点时触发 |
| focus | `(event: FocusEvent) => void` | 获得焦点时触发 |
| change | `(value: string \| number) => void` | 值改变且失焦后触发 |
| clear | `() => void` | 点击清空按钮时触发 |

### Slots

| 插槽名 | 说明 |
|--------|------|
| prefix | 输入框头部内容 |
| suffix | 输入框尾部内容 |
| prepend | 输入框前置内容 |
| append | 输入框后置内容 |
