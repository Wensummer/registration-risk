# UdpRadio 单选框组件

用于在一组选项中进行单选的单选框组件。

## 基础用法

### 基础单选框

```vue
<template>
  <UdpRadio v-model="radio" label="1">选项A</UdpRadio>
  <UdpRadio v-model="radio" label="2">选项B</UdpRadio>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const radio = ref('1');
</script>
```

### 禁用状态

```vue
<template>
  <UdpRadio disabled>禁用选项</UdpRadio>
  <UdpRadio v-model="radio" label="1" disabled>选中且禁用</UdpRadio>
</template>
```

### 单选框组

```vue
<template>
  <UdpRadioGroup v-model="radio">
    <UdpRadio label="1">选项A</UdpRadio>
    <UdpRadio label="2">选项B</UdpRadio>
    <UdpRadio label="3">选项C</UdpRadio>
  </UdpRadioGroup>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const radio = ref('1');
</script>
```

### 按钮样式的单选框

```vue
<template>
  <UdpRadioGroup v-model="radio">
    <UdpRadioButton label="1">上海</UdpRadioButton>
    <UdpRadioButton label="2">北京</UdpRadioButton>
    <UdpRadioButton label="3">广州</UdpRadioButton>
    <UdpRadioButton label="4">深圳</UdpRadioButton>
  </UdpRadioGroup>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const radio = ref('1');
</script>
```

### 带边框的单选框

```vue
<template>
  <div>
    <UdpRadio v-model="radio" label="1" border>选项A</UdpRadio>
    <UdpRadio v-model="radio" label="2" border>选项B</UdpRadio>
    <UdpRadio v-model="radio" label="3" border>选项C</UdpRadio>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const radio = ref('1');
</script>
```

### 垂直排列

```vue
<template>
  <UdpRadioGroup v-model="radio" style="display: flex; flex-direction: column; gap: 12px;">
    <UdpRadio label="1">选项A</UdpRadio>
    <UdpRadio label="2">选项B</UdpRadio>
    <UdpRadio label="3">选项C</UdpRadio>
  </UdpRadioGroup>
</template>
```

### 不同尺寸

```vue
<template>
  <UdpRadioGroup v-model="radio" size="large">
    <UdpRadio label="1">大号</UdpRadio>
    <UdpRadio label="2">选项</UdpRadio>
  </UdpRadioGroup>

  <UdpRadioGroup v-model="radio2" size="default">
    <UdpRadio label="1">默认</UdpRadio>
    <UdpRadio label="2">选项</UdpRadio>
  </UdpRadioGroup>

  <UdpRadioGroup v-model="radio3" size="small">
    <UdpRadio label="1">小号</UdpRadio>
    <UdpRadio label="2">选项</UdpRadio>
  </UdpRadioGroup>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const radio = ref('1');
const radio2 = ref('1');
const radio3 = ref('1');
</script>
```

### 自定义颜色

```vue
<template>
  <UdpRadioGroup
    v-model="radio"
    fill="#2270EF"
    text-color="#ffffff"
  >
    <UdpRadioButton label="1">选项A</UdpRadioButton>
    <UdpRadioButton label="2">选项B</UdpRadioButton>
    <UdpRadioButton label="3">选项C</UdpRadioButton>
  </UdpRadioGroup>
</template>
```

## API

### UdpRadio Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| modelValue | `string \| number \| boolean` | - | 绑定值 |
| label | `string \| number \| boolean` | - | 单选框的值 |
| disabled | `boolean` | `false` | 是否禁用 |
| name | `string` | - | 原生 name 属性 |
| border | `boolean` | `false` | 是否显示边框 |
| size | `'large' \| 'default' \| 'small'` | `'default'` | 尺寸 |
| customClass | `string` | `''` | 自定义类名 |
| customStyle | `Record<string, string>` | `{}` | 自定义样式 |

### UdpRadio Events

| 事件名 | 类型 | 说明 |
|--------|------|------|
| update:modelValue | `(value: string \| number \| boolean) => void` | 值改变时触发 |
| change | `(value: string \| number \| boolean) => void` | 选项改变时触发 |

### UdpRadioGroup Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| modelValue | `string \| number \| boolean` | - | 绑定值 |
| disabled | `boolean` | `false` | 是否禁用 |
| size | `'large' \| 'default' \| 'small'` | `'default'` | 尺寸 |
| textSize | `string` | - | 按钮样式时的文字大小 |
| fill | `string` | - | 按钮样式时的填充色 |
| textColor | `string` | - | 按钮样式时的文字颜色 |
| tag | `string` | `'div'` | 容器标签 |
| validateEvent | `boolean` | `true` | 是否触发表单验证 |
| customClass | `string` | `''` | 自定义类名 |
| customStyle | `Record<string, string>` | `{}` | 自定义样式 |

### UdpRadioGroup Events

| 事件名 | 类型 | 说明 |
|--------|------|------|
| update:modelValue | `(value: string \| number \| boolean) => void` | 值改变时触发 |
| change | `(value: string \| number \| boolean) => void` | 选项改变时触发 |

## 使用场景

### 性别选择

```vue
<template>
  <UdpFormItem label="性别">
    <UdpRadioGroup v-model="gender">
      <UdpRadio label="male">男</UdpRadio>
      <UdpRadio label="female">女</UdpRadio>
    </UdpRadioGroup>
  </UdpFormItem>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const gender = ref('male');
</script>
```

### 主题切换

```vue
<template>
  <UdpFormItem label="主题">
    <UdpRadioGroup v-model="theme" @change="handleThemeChange">
      <UdpRadio label="light">亮色</UdpRadio>
      <UdpRadio label="dark">暗色</UdpRadio>
      <UdpRadio label="auto">跟随系统</UdpRadio>
    </UdpRadioGroup>
  </UdpFormItem>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const theme = ref('light');

const handleThemeChange = (value: string) => {
  console.log('主题切换：', value);
  // 处理主题切换逻辑
};
</script>
```

### 选项卡切换

```vue
<template>
  <UdpRadioGroup v-model="activeTab" style="margin-bottom: 20px;">
    <UdpRadioButton label="tab1">用户信息</UdpRadioButton>
    <UdpRadioButton label="tab2">修改密码</UdpRadioButton>
    <UdpRadioButton label="tab3">操作日志</UdpRadioButton>
  </UdpRadioGroup>

  <div v-if="activeTab === 'tab1'">
    <!-- 用户信息内容 -->
  </div>
  <div v-if="activeTab === 'tab2'">
    <!-- 修改密码内容 -->
  </div>
  <div v-if="activeTab === 'tab3'">
    <!-- 操作日志内容 -->
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const activeTab = ref('tab1');
</script>
```

### 问卷选项

```vue
<template>
  <div class="question-item">
    <UdpText size="lg">1. 您的年龄段是？</UdpText>
    <UdpRadioGroup v-model="q1Answer" style="margin-top: 12px;">
      <UdpRadio label="18-25">18-25岁</UdpRadio>
      <UdpRadio label="26-35">26-35岁</UdpRadio>
      <UdpRadio label="36-45">36-45岁</UdpRadio>
      <UdpRadio label="46+">46岁以上</UdpRadio>
    </UdpRadioGroup>
  </div>

  <UdpDivider />

  <div class="question-item">
    <UdpText size="lg">2. 您的职业是？</UdpText>
    <UdpRadioGroup v-model="q2Answer" style="margin-top: 12px;">
      <UdpRadio label="student">学生</UdpRadio>
      <UdpRadio label="developer">开发者</UdpRadio>
      <UdpRadio label="designer">设计师</UdpRadio>
      <UdpRadio label="other">其他</UdpRadio>
    </UdpRadioGroup>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const q1Answer = ref('');
const q2Answer = ref('');
</script>
```

### 表单验证

```vue
<template>
  <UdpForm ref="formRef" :model="form" :rules="rules">
    <UdpFormItem label="性别" prop="gender">
      <UdpRadioGroup v-model="form.gender">
        <UdpRadio label="male">男</UdpRadio>
        <UdpRadio label="female">女</UdpRadio>
      </UdpRadioGroup>
    </UdpFormItem>

    <UdpFormItem label="婚姻状况" prop="marital">
      <UdpRadioGroup v-model="form.marital">
        <UdpRadioButton label="single">未婚</UdpRadioButton>
        <UdpRadioButton label="married">已婚</UdpRadioButton>
        <UdpRadioButton label="divorced">离异</UdpRadioButton>
      </UdpRadioGroup>
    </UdpFormItem>

    <UdpFormItem>
      <UdpButton type="primary" @click="handleSubmit">提交</UdpButton>
    </UdpFormItem>
  </UdpForm>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import type { FormRules } from 'element-plus';

const formRef = ref();
const form = reactive({
  gender: '',
  marital: '',
});

const rules = reactive<FormRules>({
  gender: [
    { required: true, message: '请选择性别', trigger: 'change' },
  ],
  marital: [
    { required: true, message: '请选择婚姻状况', trigger: 'change' },
  ],
});

const handleSubmit = async () => {
  await formRef.value?.validate();
  console.log('表单提交：', form);
};
</script>
```
