# Form 表单组件

基于 Element Plus 的可复用表单组件，支持多种表单控件和扩展功能。

## 特性

- 🚀 支持 Element Plus 所有表单组件
- 📝 配置化表单项定义
- 🔧 内置表单验证
- 🎯 支持条件显示/隐藏
- 🔄 支持自定义插槽
- 📱 响应式设计
- 🎨 TypeScript 支持

## 基础用法

### 简单表单

```vue
<template>
  <Form v-model="formData" :items="formItems" @submit="handleSubmit" />
</template>

<script setup>
import { ref } from 'vue';
import { Form } from '@udp/ui';

const formData = ref({
  name: '',
  email: '',
  age: 0,
});

const formItems = [
  {
    prop: 'name',
    label: '姓名',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  },
  {
    prop: 'email',
    label: '邮箱',
    type: 'input',
    rules: [{ type: 'email', message: '请输入有效邮箱', trigger: 'blur' }],
  },
  {
    prop: 'age',
    label: '年龄',
    type: 'number',
    props: { min: 0, max: 120 },
  },
];

const handleSubmit = (values, isValid) => {
  if (isValid) {
    console.log('提交数据:', values);
  }
};
</script>
```

### 使用 useForm Hook

```vue
<template>
  <Form
    v-model="formData"
    :items="formItems"
    :submit-loading="loading"
    @submit="submitForm"
  />
</template>

<script setup>
import { Form, useForm, createFormItem, createFormRules } from '@udp/ui';

const formItems = [
  createFormItem.input('username', '用户名', {
    rules: [createFormRules.required(), createFormRules.minLength(3)],
  }),
  createFormItem.password('password', '密码', {
    rules: [createFormRules.required(), createFormRules.minLength(6)],
  }),
  createFormItem.select(
    'role',
    '角色',
    [
      { label: '管理员', value: 'admin' },
      { label: '用户', value: 'user' },
    ],
    {
      rules: [createFormRules.required()],
    },
  ),
];

const {
  formData,
  loading,
  setLoading,
  validateForm,
  submitForm: handleSubmit,
} = useForm({
  initialValues: {
    username: '',
    password: '',
    role: '',
  },
  onSubmit: async (values, isValid) => {
    if (!isValid) return;

    setLoading(true);
    try {
      // 模拟API调用
      await new Promise((resolve) => setTimeout(resolve, 2000));
      console.log('提交成功:', values);
    } finally {
      setLoading(false);
    }
  },
});

const submitForm = () => {
  handleSubmit();
};
</script>
```

## 支持的表单控件

### 输入类

- `input` - 输入框
- `password` - 密码输入框
- `textarea` - 文本域
- `number` - 数字输入框

### 选择类

- `select` - 选择器
- `cascader` - 级联选择器
- `radio` - 单选框组
- `checkbox` - 复选框组
- `checkbox-single` - 单个复选框

### 日期时间类

- `date` - 日期选择器
- `datetime` - 日期时间选择器
- `daterange` - 日期范围选择器
- `time` - 时间选择器

### 其他类

- `switch` - 开关
- `slider` - 滑块
- `color` - 颜色选择器
- `rate` - 评分
- `upload` - 上传
- `tree-select` - 树形选择
- `transfer` - 穿梭框

## 高级用法

### 条件显示

```javascript
const formItems = [
  {
    prop: 'type',
    label: '类型',
    type: 'select',
    options: [
      { label: '个人', value: 'personal' },
      { label: '企业', value: 'company' },
    ],
  },
  {
    prop: 'companyName',
    label: '公司名称',
    type: 'input',
    condition: (values) => values.type === 'company',
  },
];
```

### 自定义插槽

```vue
<template>
  <Form v-model="formData" :items="formItems">
    <template #custom-field="{ model, setValue }">
      <el-button @click="setValue('自定义值')"> 设置自定义值 </el-button>
      <span>当前值: {{ model.customField }}</span>
    </template>
  </Form>
</template>

<script setup>
const formItems = [
  {
    prop: 'customField',
    label: '自定义字段',
    slot: 'custom-field',
  },
];
</script>
```

### 复杂验证

```javascript
import { createFormRules } from '@udp/ui';

const formItems = [
  {
    prop: 'password',
    label: '密码',
    type: 'password',
    rules: [
      createFormRules.required(),
      createFormRules.minLength(8),
      createFormRules.pattern(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        '密码必须包含大小写字母和数字',
      ),
    ],
  },
  {
    prop: 'confirmPassword',
    label: '确认密码',
    type: 'password',
    rules: [
      createFormRules.required(),
      createFormRules.custom((rule, value, callback) => {
        if (value !== formData.value.password) {
          callback(new Error('两次密码输入不一致'));
        } else {
          callback();
        }
      }),
    ],
  },
];
```

## API

### Form Props

| 参数             | 说明                   | 类型                  | 默认值   |
| ---------------- | ---------------------- | --------------------- | -------- |
| items            | 表单项配置             | `FormItemConfig[]`    | `[]`     |
| modelValue       | 表单数据               | `Record<string, any>` | `{}`     |
| formProps        | Element Plus Form 属性 | `Partial<FormProps>`  | `{}`     |
| showActions      | 是否显示操作按钮       | `boolean`             | `true`   |
| showResetButton  | 是否显示重置按钮       | `boolean`             | `true`   |
| submitButtonText | 提交按钮文本           | `string`              | `'提交'` |
| resetButtonText  | 重置按钮文本           | `string`              | `'重置'` |
| submitLoading    | 提交按钮加载状态       | `boolean`             | `false`  |
| initialValues    | 初始值                 | `Record<string, any>` | `{}`     |
| validateOnMount  | 是否在挂载时验证       | `boolean`             | `false`  |

### Form Events

| 事件名 | 说明 | 参数 |
| --- | --- | --- |
| update:modelValue | 表单数据更新 | `(value: Record<string, any>)` |
| submit | 表单提交 | `(values: Record<string, any>, isValid: boolean)` |
| reset | 表单重置 | `(values: Record<string, any>)` |
| field-change | 字段值变化 | `(prop: string, value: any, values: Record<string, any>)` |
| validate | 字段验证 | `(prop: string, isValid: boolean, message: string)` |

### useForm 返回值

| 属性/方法     | 说明           | 类型                                   |
| ------------- | -------------- | -------------------------------------- |
| formData      | 表单数据       | `Record<string, any>`                  |
| setFormData   | 设置表单数据   | `(data: Record<string, any>) => void`  |
| setFieldValue | 设置字段值     | `(prop: string, value: any) => void`   |
| getFieldValue | 获取字段值     | `(prop: string) => any`                |
| resetForm     | 重置表单       | `() => void`                           |
| validateForm  | 验证表单       | `() => Promise<boolean>`               |
| validateField | 验证字段       | `(prop: string) => Promise<boolean>`   |
| clearValidate | 清除验证       | `(props?: string \| string[]) => void` |
| loading       | 加载状态       | `Ref<boolean>`                         |
| setLoading    | 设置加载状态   | `(loading: boolean) => void`           |
| errors        | 错误信息       | `Record<string, string>`               |
| touched       | 字段触摸状态   | `Record<string, boolean>`              |
| isValid       | 表单是否有效   | `ComputedRef<boolean>`                 |
| isDirty       | 表单是否有改动 | `ComputedRef<boolean>`                 |

## FormItemConfig 配置

| 属性 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| prop | 字段属性名 | `string` | - |
| label | 字段标签 | `string` | - |
| type | 字段类型 | `FormFieldType` | `'input'` |
| required | 是否必填 | `boolean` | `false` |
| rules | 验证规则 | `FormItemRule[]` | - |
| placeholder | 占位符 | `string` | - |
| description | 字段描述 | `string` | - |
| hidden | 是否隐藏 | `boolean` | `false` |
| condition | 显示条件 | `(values: Record<string, any>) => boolean` | - |
| slot | 自定义插槽名 | `string` | - |
| formItemProps | FormItem 额外属性 | `Record<string, any>` | - |
| props | 组件额外属性 | `Record<string, any>` | - |
| options | 选项数据 | `FormOption[]` | - |
| data | 树形/穿梭框数据 | `any[]` | - |

## trim 功能

表单组件支持对 input、password、textarea 类型的字段自动去除首尾空格。

### 使用方式

在表单项配置中添加 `trim: true` 属性：

```typescript
const formItems: FormItemConfig[] = [
  {
    prop: 'username',
    label: '用户名',
    type: 'input',
    trim: true, // 启用自动去除首尾空格
    placeholder: '请输入用户名',
    rules: [
      {
        required: true,
        message: '请输入用户名',
        trigger: ['blur', 'input'],
      },
    ],
  },
  {
    prop: 'description',
    label: '描述',
    type: 'textarea',
    trim: true, // 启用自动去除首尾空格
    placeholder: '请输入描述信息',
  },
  {
    prop: 'password',
    label: '密码',
    type: 'password',
    trim: false, // 明确不启用 trim（密码通常不需要去除空格）
    placeholder: '请输入密码',
  },
];
```

### 支持的字段类型

- `input`：普通输入框
- `password`：密码输入框
- `textarea`：多行文本框

### 注意事项

1. `trim` 属性仅对字符串类型的值有效
2. 默认情况下 `trim` 为 `false`，需要手动启用
3. 对于密码字段，通常不建议启用 `trim` 功能
4. `trim` 功能会在用户输入时实时生效
