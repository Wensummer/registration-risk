# UdpInputNumber 计数器组件

用于输入数字的计数器组件，支持步进和精度控制。

## 基础用法

### 基础计数器

```vue
<template>
  <UdpInputNumber v-model="value" />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value = ref(1);
</script>
```

### 禁用状态

```vue
<template>
  <UdpInputNumber v-model="value" disabled />
</template>
```

### 步数设置

```vue
<template>
  <UdpInputNumber v-model="value" :step="5" />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value = ref(10);
</script>
```

### 严格步数

```vue
<template>
  <UdpInputNumber v-model="value" :step="2" step-strictly />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value = ref(2);
</script>
```

### 范围限制

```vue
<template>
  <UdpInputNumber v-model="value" :min="1" :max="10" />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value = ref(5);
</script>
```

### 精度控制

```vue
<template>
  <UdpInputNumber v-model="value" :precision="2" :step="0.1" :max="1" />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value = ref(0.5);
</script>
```

### 不同尺寸

```vue
<template>
  <UdpInputNumber v-model="value1" size="large" />
  <UdpInputNumber v-model="value2" />
  <UdpInputNumber v-model="value3" size="small" />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value1 = ref(1);
const value2 = ref(1);
const value3 = ref(1);
</script>
```

### 按钮位置

```vue
<template>
  <UdpInputNumber
    v-model="value"
    controls-position="right"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value = ref(1);
</script>
```

### 只读

```vue
<template>
  <UdpInputNumber v-model="value" readonly />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value = ref(1);
</script>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| modelValue | `number` | - | 绑定值 |
| min | `number` | - | 最小值 |
| max | `number` | - | 最大值 |
| step | `number` | `1` | 步长 |
| stepStrictly | `boolean` | `false` | 是否只能输入步数的倍数 |
| precision | `number` | - | 精度（小数位数） |
| size | `'large' \| 'default' \| 'small'` | `'default'` | 尺寸 |
| disabled | `boolean` | `false` | 是否禁用 |
| controls | `boolean` | `true` | 是否显示控制按钮 |
| controlsPosition | `'right' \| ''` | `''` | 控制按钮位置 |
| name | `string` | - | 原生 name 属性 |
| label | `string` | - | 输入框关联的标签文字 |
| placeholder | `string` | - | 占位文本 |
| readonly | `boolean` | `false` | 是否只读 |
| validateEvent | `boolean` | `true` | 是否触发表单验证 |
| customClass | `string` | `''` | 自定义类名 |
| customStyle | `Record<string, string>` | `{}` | 自定义样式 |

### Events

| 事件名 | 类型 | 说明 |
|--------|------|------|
| update:modelValue | `(value: number \| undefined) => void` | 值改变时触发 |
| change | `(value: number \| undefined) => void` | 值改变且失焦后触发 |
| blur | `(event: FocusEvent) => void` | 失去焦点时触发 |
| focus | `(event: FocusEvent) => void` | 获得焦点时触发 |

## 使用场景

### 数量选择

```vue
<template>
  <UdpFormItem label="购买数量">
    <UdpInputNumber
      v-model="quantity"
      :min="1"
      :max="99"
      @change="handleQuantityChange"
    />
  </UdpFormItem>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const quantity = ref(1);

const handleQuantityChange = (value: number | undefined) => {
  console.log('数量：', value);
};
</script>
```

### 百分比设置

```vue
<template>
  <UdpFormItem label="折扣比例">
    <UdpInputNumber
      v-model="discount"
      :min="0"
      :max="100"
      :precision="2"
      controls-position="right"
    />
    <span style="margin-left: 8px;">%</span>
  </UdpFormItem>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const discount = ref(0);
</script>
```

### 价格调整

```vue
<template>
  <UdpFormItem label="商品价格">
    <UdpInputNumber
      v-model="price"
      :min="0"
      :max="999999"
      :precision="2"
      :step="0.01"
      controls-position="right"
    >
      <template #prepend>¥</template>
    </UdpInputNumber>
  </UdpFormItem>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const price = ref(0);
</script>
```

### 表格中的计数器

```vue
<template>
  <UdpTable :data="tableData" :columns="columns">
    <template #quantity="{ row }">
      <UdpInputNumber
        v-model="row.quantity"
        :min="1"
        :max="row.stock"
        size="small"
        @change="(val) => handleQuantityChange(row, val)"
      />
    </template>
  </UdpTable>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const tableData = ref([
  { id: 1, name: '商品A', stock: 100, quantity: 1 },
  { id: 2, name: '商品B', stock: 50, quantity: 1 },
]);

const columns = [
  { prop: 'name', label: '商品名称' },
  { prop: 'stock', label: '库存' },
  { prop: 'quantity', label: '购买数量', slot: 'quantity' },
];

const handleQuantityChange = (row: any, value: number | undefined) => {
  console.log(`${row.name} 数量：${value}`);
};
</script>
```

### 评分设置

```vue
<template>
  <UdpFormItem label="评分（1-10）">
    <UdpInputNumber
      v-model="score"
      :min="1"
      :max="10"
      :step="0.5"
      :precision="1"
    />
  </UdpFormItem>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const score = ref(5.0);
</script>
```

### 表单验证

```vue
<template>
  <UdpForm ref="formRef" :model="form" :rules="rules">
    <UdpFormItem label="年龄" prop="age">
      <UdpInputNumber
        v-model="form.age"
        :min="18"
        :max="65"
        placeholder="请输入年龄"
      />
    </UdpFormItem>

    <UdpFormItem label="工作年限" prop="experience">
      <UdpInputNumber
        v-model="form.experience"
        :min="0"
        :max="50"
        :precision="1"
        placeholder="请输入工作年限"
      />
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
  age: undefined as number | undefined,
  experience: undefined as number | undefined,
});

const rules = reactive<FormRules>({
  age: [
    { required: true, message: '请输入年龄', trigger: 'blur' },
    { type: 'number', min: 18, max: 65, message: '年龄必须在 18-65 之间', trigger: 'blur' },
  ],
  experience: [
    { required: true, message: '请输入工作年限', trigger: 'blur' },
  ],
});

const handleSubmit = async () => {
  await formRef.value?.validate();
  console.log('表单提交：', form);
};
</script>
```
