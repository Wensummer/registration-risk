# 表单组件脱敏功能使用说明

## 功能概述

表单组件已集成 `v-mask` 指令支持，可在 `input` 和 `textarea` 类型的表单项中配置脱敏功能。

**重要特性**：

- ✅ 仅在 `disabled` 或 `readonly` 状态下启用脱敏
- ✅ 输入模式下不进行脱敏处理
- ✅ 支持 5 种预设脱敏类型 + 自定义脱敏
- ✅ 配置灵活，无需额外开关

## 配置方式

在 `FormItemConfig` 中添加 `mask` 属性：

```typescript
interface FormItemConfig {
  // ... 其他配置
  mask?: MaskConfig; // 脱敏配置
}

interface MaskConfig {
  type?: MaskType; // 脱敏类型
  start?: number; // 保留开始字符数（custom 类型）
  end?: number; // 保留结束字符数（custom 类型）
  maskChar?: string; // 脱敏符号（默认 '*'）
  customRule?: (text: string, start?: number, end?: number) => string; // 自定义规则
}

type MaskType = 'phone' | 'idCard' | 'bankCard' | 'email' | 'name' | 'custom';
```

## 使用示例

### 1. 手机号脱敏（默认类型）

```typescript
const formItems: FormItemConfig[] = [
  {
    type: 'input',
    prop: 'phone',
    label: '手机号',
    props: {
      disabled: true, // 必须设置 disabled 或 readonly
    },
    mask: {
      type: 'phone', // 或省略，默认为 phone
    },
  },
];

// 输入：13812345678
// 显示：138****5678
```

### 2. 身份证脱敏

```typescript
{
  type: 'input',
  prop: 'idCard',
  label: '身份证号',
  props: {
    readonly: true,  // 只读模式也启用脱敏
  },
  mask: {
    type: 'idCard',
  },
}

// 输入：110101199001011234
// 显示：110101********1234
```

### 3. 银行卡脱敏

```typescript
{
  type: 'input',
  prop: 'bankCard',
  label: '银行卡号',
  props: {
    disabled: true,
  },
  mask: {
    type: 'bankCard',
  },
}

// 输入：6222123456781234
// 显示：6222 **** **** 1234
```

### 4. 邮箱脱敏

```typescript
{
  type: 'input',
  prop: 'email',
  label: '邮箱',
  props: {
    disabled: true,
  },
  mask: {
    type: 'email',
  },
}

// 输入：example@domain.com
// 显示：exa***@domain.com
```

### 5. 姓名脱敏

```typescript
{
  type: 'input',
  prop: 'name',
  label: '姓名',
  props: {
    disabled: true,
  },
  mask: {
    type: 'name',
  },
}

// 输入：张三
// 显示：张*

// 输入：欧阳修
// 显示：欧*修
```

### 6. 自定义脱敏（指定保留字符数）

```typescript
{
  type: 'input',
  prop: 'customField',
  label: '自定义字段',
  props: {
    disabled: true,
  },
  mask: {
    type: 'custom',
    start: 2,  // 保留开始 2 个字符
    end: 3,    // 保留结束 3 个字符
    maskChar: '#',  // 使用 # 作为脱敏符号
  },
}

// 输入：1234567890
// 显示：12#####890
```

### 7. 自定义脱敏规则

```typescript
{
  type: 'textarea',
  prop: 'sensitiveText',
  label: '敏感信息',
  props: {
    disabled: true,
  },
  mask: {
    type: 'custom',
    customRule: (text: string) => {
      // 自定义规则：只显示前 10 个字符
      if (text.length <= 10) return text;
      return text.substring(0, 10) + '...';
    },
  },
}

// 输入：这是一段很长的敏感信息文本内容
// 显示：这是一段很长的敏...
```

### 8. 完整表单示例

```vue
<template>
  <UiForm
    :items="formItems"
    :model-value="formData"
    :form-props="{ labelWidth: '120px' }"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { FormItemConfig } from '@udp/component-ui';

const formData = ref({
  phone: '13812345678',
  idCard: '110101199001011234',
  email: 'example@domain.com',
  name: '张三',
  normalInput: '这是正常输入',
});

const formItems: FormItemConfig[] = [
  {
    type: 'input',
    prop: 'phone',
    label: '手机号',
    props: {
      disabled: true, // 禁用状态，启用脱敏
    },
    mask: {
      type: 'phone',
    },
  },
  {
    type: 'input',
    prop: 'idCard',
    label: '身份证',
    props: {
      readonly: true, // 只读状态，启用脱敏
    },
    mask: {
      type: 'idCard',
    },
  },
  {
    type: 'input',
    prop: 'email',
    label: '邮箱',
    props: {
      disabled: true,
    },
    mask: {
      type: 'email',
    },
  },
  {
    type: 'input',
    prop: 'name',
    label: '姓名',
    props: {
      disabled: true,
    },
    mask: {
      type: 'name',
    },
  },
  {
    type: 'input',
    prop: 'normalInput',
    label: '正常输入',
    // 未设置 disabled/readonly，不会脱敏
    mask: {
      type: 'phone', // 配置了但不会生效
    },
  },
];
</script>
```

## 注意事项

### 1. 脱敏启用条件

脱敏功能**仅在以下情况下生效**：

- ✅ 设置了 `mask` 配置
- ✅ **且** 表单项设置了 `props.disabled = true`
- ✅ **或** 表单项设置了 `props.readonly = true`

**示例：**

```typescript
// ❌ 不会脱敏（未设置 disabled/readonly）
{
  type: 'input',
  prop: 'phone',
  label: '手机号',
  mask: { type: 'phone' },
}

// ✅ 会脱敏（设置了 disabled）
{
  type: 'input',
  prop: 'phone',
  label: '手机号',
  props: { disabled: true },
  mask: { type: 'phone' },
}

// ✅ 会脱敏（设置了 readonly）
{
  type: 'input',
  prop: 'phone',
  label: '手机号',
  props: { readonly: true },
  mask: { type: 'phone' },
}
```

### 2. 适用字段类型

脱敏功能仅支持：

- ✅ `type: 'input'`
- ✅ `type: 'textarea'`

其他字段类型不支持脱敏配置。

### 3. 数据完整性

脱敏**仅影响显示**，不影响原始数据：

- 表单提交的数据仍然是完整的原始数据
- 脱敏只是视觉层面的遮盖

### 4. 自定义类型的参数

使用 `custom` 类型时：

- `start` 和 `end` 是可选的，默认值分别为 `3` 和 `4`
- `customRule` 优先级最高，如果提供了 `customRule`，则 `start` 和 `end` 会被忽略

## 预设脱敏规则

| 类型 | 规则说明 | 示例 |
| --- | --- | --- |
| `phone` | 保留前3位和后4位，中间用 \* 替代 | 138\*\*\*\*5678 |
| `idCard` | 保留前6位和后4位，中间用 \* 替代 | 110101**\*\*\*\***1234 |
| `bankCard` | 保留前4位和后4位，中间用 \* 替代，每4位分组 | 6222 \***\* \*\*** 1234 |
| `email` | 保留用户名前3个字符和域名，用 \* 替代其余部分 | exa\*\*\*@domain.com |
| `name` | 2字姓名保留首字，3字及以上保留首尾 | 张* / 欧*修 |
| `custom` | 根据 `start`/`end` 或 `customRule` 自定义 | 自定义规则 |

## TypeScript 类型支持

完整的类型定义位于：

- `packages/component-ui/src/form/src/types.ts`

```typescript
import type { FormItemConfig, MaskConfig, MaskType } from '@udp/component-ui';
```

## 相关文件

- 表单类型定义：`packages/component-ui/src/form/src/types.ts`
- 表单组件实现：`packages/component-ui/src/form/src/form.vue`
- 脱敏指令实现：`packages/effects/mask/src/directive.ts`
- 脱敏工具函数：`packages/effects/mask/src/use-mask.ts`
