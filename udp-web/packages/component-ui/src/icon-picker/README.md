# 图标选择器组件

该组件库提供了两个图标选择器组件：

## IconPicker (原始版本)

完整的图标选择器界面，直接显示图标网格。

### 基本用法

```vue
<template>
  <IconPicker
    v-model="selectedIcon"
    height="400px"
    :icon-size="24"
    prefix="ep"
    @select="handleIconSelect"
  />
</template>

<script setup>
import { ref } from 'vue';
import { IconPicker } from '@udp/component-ui';

const selectedIcon = ref('');

const handleIconSelect = (iconName) => {
  console.log('选中的图标:', iconName);
};
</script>
```

## IconPickerInput (新版本 - 弹出层样式)

输入框样式的图标选择器，点击后弹出图标选择面板。

### 基本用法

```vue
<template>
  <IconPickerInput
    v-model="selectedIcon"
    placeholder="请选择图标"
    @select="handleIconSelect"
  />
</template>

<script setup>
import { ref } from 'vue';
import { IconPickerInput } from '@udp/component-ui';

const selectedIcon = ref('');

const handleIconSelect = (iconName) => {
  console.log('选中的图标:', iconName);
};
</script>
```

### 属性

| 属性名 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| modelValue | string | '' | 选中的图标名 |
| placeholder | string | '请选择图标' | 输入框占位符 |
| size | string | 'default' | 输入框大小 (large/default/small) |
| disabled | boolean | false | 是否禁用 |
| clearable | boolean | true | 是否可清空 |
| popoverWidth | string/number | 500 | 弹出层宽度 |
| popoverHeight | string | '400px' | 弹出层高度 |
| iconSize | number | 24 | 图标大小 |
| prefix | string | 'ep' | 图标集合前缀 |
| pageSize | number | 60 | 每页显示数量 |

### 事件

| 事件名            | 参数               | 说明           |
| ----------------- | ------------------ | -------------- |
| update:modelValue | (value: string)    | 值更新时触发   |
| change            | (value: string)    | 值改变时触发   |
| select            | (iconName: string) | 选择图标时触发 |

## 在表单中使用

新增了 `icon-picker` 表单字段类型，可以直接在表单配置中使用：

```typescript
import { Form } from '@udp/component-ui';

const formItems = [
  {
    prop: 'icon',
    label: '图标',
    type: 'icon-picker',
    placeholder: '请选择图标',
    required: true,
  },
];
```

### 完整示例

```vue
<template>
  <Form
    :items="formItems"
    v-model="formData"
    @field-change="handleFieldChange"
  />
</template>

<script setup>
import { ref } from 'vue';
import { Form } from '@udp/component-ui';

const formData = ref({
  name: '',
  icon: '',
  description: '',
});

const formItems = [
  {
    prop: 'name',
    label: '名称',
    type: 'input',
    placeholder: '请输入名称',
    required: true,
  },
  {
    prop: 'icon',
    label: '图标',
    type: 'icon-picker',
    placeholder: '请选择图标',
    required: true,
  },
  {
    prop: 'description',
    label: '描述',
    type: 'textarea',
    placeholder: '请输入描述',
  },
];

const handleFieldChange = (prop, value, values) => {
  console.log('字段变化:', prop, value, values);
};
</script>
```

## 图标集合

支持的图标集合前缀：

- `ep` - Element Plus 图标
- `mdi` - Material Design Icons
- `lucide` - Lucide 图标
- `heroicons` - Heroicons
- `tabler` - Tabler Icons
- `bi` - Bootstrap Icons
- `ph` - Phosphor Icons
- `ri` - Remix Icon

## 注意事项

1. IconPickerInput 使用弹出层形式，适合在表单和对话框中使用
2. IconPicker 使用完整界面形式，适合在设置页面或专门的图标选择页面使用
3. 两个组件都支持相同的图标集合和配置选项
4. 图标数据来源于 Iconify API，需要网络连接
