# 组件开发规范

> **版本**: v8.1.0
> **更新日期**: 2025-02-11

---

## 1. 组件设计原则

### 1.1 SOLID 原则在 Vue 组件中的应用

| 原则 | Vue 组件实践 | 示例 |
|------|-------------|------|
| **单一职责 (SRP)** | 每个组件只做一件事 | FormTable 只负责表格展示，FormDialog 只负责表单编辑 |
| **开闭原则 (OCP)** | 通过 slots 和 props 扩展功能 | DataTable 组件支持自定义列渲染插槽 |
| **里氏替换 (LSP)** | 子组件可替换父组件 | BaseButton 可被 PrimaryButton 替换使用 |
| **接口隔离 (ISP)** | Props 按需提供，避免冗余 | 表单组件按需传入校验规则 |
| **依赖倒置 (DIP)** | 依赖抽象而非具体实现 | 组件依赖接口类型而非具体 API |

### 1.2 组件设计最佳实践

```typescript
// ✅ 推荐: 单一职责、清晰命名
<UserProfileCard :user="userData" />
<DataTable :columns="columns" :data="tableData" />

// ❌ 避免: 职责不清、命名模糊
<CommonComponent :data="data" :config="config" />
```

---

## 2. 组件结构规范

### 2.1 标准组件模板

```vue
<script setup lang="ts">
/**
 * @description 组件描述
 * @author 作者名
 * @date 2025-02-11
 */

// 1. 导入第三方库
import { ref, computed, watch, onMounted } from 'vue';

// 2. 导入类型
import type { FormItem } from './types';

// 3. 导入组件
import BaseButton from '@/components/base/BaseButton.vue';

// 4. Props 定义
interface Props {
  modelValue: string;
  items: FormItem[];
  disabled?: boolean;
  loading?: boolean;
}
const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  loading: false
});

// 5. Emits 定义
interface Emits {
  (e: 'update:modelValue', value: string): void;
  (e: 'change', value: string, oldValue: string): void;
  (e: 'submit'): void;
}
const emit = defineEmits<Emits>();

// 6. 响应式状态
const internalValue = ref(props.modelValue);
const isValid = ref(false);

// 7. 计算属性
const hasError = computed(() => {
  return props.items.length === 0;
});

// 8. 监听器
watch(() => props.modelValue, (newValue) => {
  internalValue.value = newValue;
});

// 9. 方法
const handleChange = (value: string) => {
  emit('update:modelValue', value);
  emit('change', value, internalValue.value);
};

const handleSubmit = () => {
  if (!isValid.value) return;
  emit('submit');
};

// 10. 生命周期
onMounted(() => {
  // 初始化逻辑
});

// 11. 暴露给父组件的方法/属性
defineExpose({
  focus: () => {
    // 聚焦逻辑
  },
  reset: () => {
    internalValue.value = '';
  }
});
</script>

<template>
  <div class="form-container">
    <!-- 内容区域 -->
    <slot name="header">
      <h3>默认标题</h3>
    </slot>

    <div class="form-content">
      <slot />
    </div>

    <slot name="footer">
      <BaseButton @click="handleSubmit">提交</BaseButton>
    </slot>
  </div>
</template>

<style scoped lang="less">
.form-container {
  padding: 16px;

  .form-content {
    margin: 16px 0;
  }
}
</style>
```

### 2.2 组件文件组织

```
components/
├── form-management/               # 功能模块组件组
│   ├── FormManagementPanel.vue   # 主面板组件
│   ├── FormList.vue              # 表单列表组件
│   ├── FormDialog.vue            # 表单对话框组件
│   ├── types.ts                  # 类型定义
│   ├── constants.ts              # 常量定义
│   └── utils.ts                  # 工具函数
│
├── base/                         # 基础组件
│   ├── BaseButton.vue
│   ├── BaseInput.vue
│   └── BaseSelect.vue
│
└── common/                       # 通用组件
    ├── MainContainer.vue
    ├── OverflowTooltip.vue
    └── ConfirmDialog.vue
```

---

## 3. Props 规范

### 3.1 Props 定义原则

```typescript
// ✅ 推荐: 类型安全、有默认值、有验证
interface Props {
  // 必填属性
  id: string;
  name: string;

  // 可选属性有默认值
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';

  // 复杂类型
  config?: FormConfig;
  items?: FormItem[];
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  size: 'medium',
  config: () => ({}),
  items: () => []
});

// ❌ 避免: 缺少类型、无默认值
const props = defineProps({
  id: String,
  disabled: Boolean,
  config: Object
});
```

### 3.2 Props 命名规范

```typescript
// ✅ 推荐: 驼峰命名
<FormDialog :show-dialog="true" :form-data="data" />

// ❌ 避免: 短横线命名 (Vue 会自动转换，但定义时应用驼峰)
<FormDialog show-dialog="true" form-data="data" />
```

### 3.3 Props 验证

```typescript
// 复杂验证使用 validator
const props = defineProps({
  age: {
    type: Number,
    validator: (value: number) => {
      return value >= 0 && value <= 150;
    }
  },
  email: {
    type: String,
    validator: (value: string) => {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }
  }
});
```

---

## 4. Emits 规范

### 4.1 Emits 定义

```typescript
// ✅ 推荐: 类型安全的 Emits
interface Emits {
  // 更新 v-model
  (e: 'update:modelValue', value: string): void;

  // 事件变更
  (e: 'change', value: number, oldValue: number): void;

  // 提交事件，带数据
  (e: 'submit', data: FormData): void;

  // 无参数事件
  (e: 'close'): void;
}

const emit = defineEmits<Emits>();

// 使用
emit('update:modelValue', 'new value');
emit('change', 1, 0);
emit('submit', { name: 'test' });
emit('close');

// ❌ 避免: 无类型定义
const emit = defineEmits(['change', 'submit']);
```

### 4.2 事件命名规范

```
动词             用途                    示例
────────────────────────────────────────────────────────
update:*        v-model 更新           update:modelValue
change          值变更                  change
submit          表单提交                submit
cancel          取消操作                cancel
confirm         确认操作                confirm
open            打开                    open
close           关闭                    close
select          选择                    select
load            加载                    load
refresh         刷新                    refresh
delete          删除                    delete
```

---

## 5. Slots 规范

### 5.1 Slots 定义和使用

```vue
<script setup lang="ts">
// 定义 slots 类型 (用于类型提示)
defineSlots<{
  default?: (props: { item: any }) => void;
  header?: (props: {}) => void;
  footer?: (props: {}) => void;
  'item-prepend'?: (props: { item: any; index: number }) => void;
}>();
</script>

<template>
  <div class="card">
    <!-- 具名插槽 -->
    <div class="card-header">
      <slot name="header">
        <h3>默认标题</h3>
      </slot>
    </div>

    <!-- 作用域插槽 -->
    <div class="card-body">
      <slot :item="data" />
    </div>

    <!-- 循环作用域插槽 -->
    <div class="card-list">
      <div v-for="(item, index) in items" :key="index" class="list-item">
        <slot name="item-prepend" :item="item" :index="index" />
        <span>{{ item.name }}</span>
      </div>
    </div>

    <!-- 具名插槽 -->
    <div class="card-footer">
      <slot name="footer" />
    </div>
  </div>
</template>
```

### 5.2 Slots 使用示例

```vue
<!-- 使用组件 -->
<Card>
  <!-- 默认插槽 -->
  <template #default="{ item }">
    {{ item.name }}
  </template>

  <!-- 具名插槽 -->
  <template #header>
    <h3>自定义标题</h3>
  </template>

  <!-- 作用域插槽 -->
  <template #item-prepend="{ item, index }">
    <span>{{ index + 1 }}. </span>
  </template>
</Card>
```

---

## 6. 组件通信模式

### 6.1 Props Down, Events Up

```vue
<!-- 父组件 -->
<script setup lang="ts">
import ChildComponent from './ChildComponent.vue';

const parentData = ref('hello');
const handleChildEvent = (value: string) => {
  console.log('收到子组件事件:', value);
};
</script>

<template>
  <ChildComponent
    :data="parentData"
    @update="handleChildEvent"
  />
</template>

<!-- 子组件 -->
<script setup lang="ts">
interface Props {
  data: string;
}
interface Emits {
  (e: 'update', value: string): void;
}
const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const handleClick = () => {
  emit('update', props.data.toUpperCase());
};
</script>

<template>
  <button @click="handleClick">{{ data }}</button>
</template>
```

### 6.2 v-model

```vue
<!-- 父组件 -->
<script setup lang="ts">
const inputValue = ref('hello');
</script>

<template>
  <!-- v-model -->
  <CustomInput v-model="inputValue" />

  <!-- 等价于 -->
  <CustomInput
    :model-value="inputValue"
    @update:model-value="inputValue = $event"
  />

  <!-- 多个 v-model -->
  <UserForm
    v-model:name="userName"
    v-model:email="userEmail"
  />
</template>

<!-- 子组件 -->
<script setup lang="ts">
interface Props {
  modelValue: string;
}
interface Emits {
  (e: 'update:modelValue', value: string): void;
}
const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const updateValue = (event: Event) => {
  emit('update:modelValue', (event.target as HTMLInputElement).value);
};
</script>

<template>
  <input :value="modelValue" @input="updateValue" />
</template>
```

### 6.3 Provide / Inject

```typescript
// 祖先组件: ThemeProvider.vue
<script setup lang="ts">
import { provide, ref } from 'vue';

const theme = ref({
  primary: '#2270EF',
  background: '#ffffff'
});

const updateTheme = (newTheme: Partial<typeof theme.value>) => {
  Object.assign(theme.value, newTheme);
};

provide('theme', {
  theme,
  updateTheme
});

defineExpose({
  updateTheme
});
</script>

<template>
  <slot />
</template>

// 后代组件: ThemeConsumer.vue
<script setup lang="ts">
import { inject } from 'vue';

interface ThemeContext {
  theme: { primary: string; background: string };
  updateTheme: (theme: any) => void;
}

const { theme, updateTheme } = inject<ThemeContext>('theme', {
  theme: { primary: '#000', background: '#fff' },
  updateTheme: () => {}
});
</script>

<template>
  <div :style="{ color: theme.primary }">
    主题内容
  </div>
</template>
```

### 6.4 expose / ref

```vue
<!-- 子组件: FormComponent.vue -->
<script setup lang="ts">
const formData = ref({
  name: '',
  email: ''
});

const validate = () => {
  return formData.value.name.length > 0;
};

const reset = () => {
  formData.value = {
    name: '',
    email: ''
  }
};

const submit = async () => {
  if (!validate()) return false;
  // 提交逻辑
  return true;
};

// 暴露给父组件的方法
defineExpose({
  validate,
  reset,
  submit
});
</script>

<!-- 父组件 -->
<script setup lang="ts">
import FormComponent from './FormComponent.vue';

const formRef = ref<InstanceType<typeof FormComponent>>();

const handleSubmit = async () => {
  const result = await formRef.value?.submit();
  if (result) {
    console.log('提交成功');
  }
};
</script>

<template>
  <FormComponent ref="formRef" />
  <button @click="handleSubmit">提交</button>
</template>
```

---

## 7. 组合式函数 (Composables)

### 7.1 Composable 设计原则

```typescript
// composables/useForm.ts
/**
 * 表单管理组合式函数
 * @param initialValues 初始值
 * @param validateRules 验证规则
 */
export function useForm<T extends Record<string, any>>(
  initialValues: T,
  validateRules?: FormRules<T>
) {
  // 1. 响应式状态
  const formData = ref<T>({ ...initialValues });
  const errors = ref<Record<keyof T, string>>({} as any);
  const touched = ref<Record<keyof T, boolean>>({} as any);

  // 2. 计算属性
  const isValid = computed(() => {
    return Object.keys(errors.value).length === 0;
  });

  const isDirty = computed(() => {
    return Object.values(touched.value).some(Boolean);
  });

  // 3. 方法
  const setValue = <K extends keyof T>(field: K, value: T[K]) => {
    formData.value[field] = value;
    touched.value[field] = true;
  };

  const getValue = <K extends keyof T>(field: K) => {
    return formData.value[field];
  };

  const validate = async (): Promise<boolean> => {
    errors.value = {} as any;

    if (!validateRules) return true;

    for (const [field, rules] of Object.entries(validateRules)) {
      for (const rule of rules) {
        const result = await rule(formData.value[field], formData.value);
        if (result !== true) {
          errors.value[field as keyof T] = result;
          break;
        }
      }
    }

    return isValid.value;
  };

  const reset = () => {
    formData.value = { ...initialValues };
    errors.value = {} as any;
    touched.value = {} as any;
  };

  return {
    // 状态
    formData,
    errors,
    touched,
    // 计算属性
    isValid,
    isDirty,
    // 方法
    setValue,
    getValue,
    validate,
    reset
  };
}

// 使用示例
const { formData, errors, isValid, validate, reset } = useForm(
  { name: '', email: '' },
  {
    name: [
      (value) => value.length > 0 || '姓名不能为空',
      (value) => value.length >= 2 || '姓名至少2个字符'
    ],
    email: [
      (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || '邮箱格式不正确'
    ]
  }
);
```

### 7.2 常用 Composables

```typescript
// composables/useLoading.ts
export function useLoading(initialState = false) {
  const loading = ref(initialState);

  const startLoading = () => {
    loading.value = true;
  };

  const stopLoading = () => {
    loading.value = false;
  };

  const withLoading = async <T>(fn: () => Promise<T>): Promise<T> => {
    startLoading();
    try {
      return await fn();
    } finally {
      stopLoading();
    }
  };

  return {
    loading,
    startLoading,
    stopLoading,
    withLoading
  };
}

// composables/usePagination.ts
export function usePagination(initialPage = 1, pageSize = 10) {
  const current = ref(initialPage);
  const size = ref(pageSize);
  const total = ref(0);

  const totalPages = computed(() => Math.ceil(total.value / size.value));

  const setPage = (page: number) => {
    if (page >= 1 && page <= totalPages.value) {
      current.value = page;
    }
  };

  const setPageSize = (newSize: number) => {
    size.value = newSize;
    current.value = 1; // 重置到第一页
  };

  const reset = () => {
    current.value = initialPage;
    size.value = pageSize;
  };

  return {
    current,
    size,
    total,
    totalPages,
    setPage,
    setPageSize,
    reset
  };
}
```

---

## 8. 组件样式规范

### 8.1 样式命名规范

```vue
<style scoped lang="less">
// BEM 命名规范
.form-container {                  // Block
  padding: 16px;

  &__header {                     // Element
    display: flex;
    align-items: center;
  }

  &__title {                      // Element
    font-size: 16px;
    font-weight: 600;
  }

  &--disabled {                   // Modifier
    opacity: 0.6;
    pointer-events: none;
  }
}

// 工具类样式
.text-center { text-align: center; }
.mt-4 { margin-top: 16px; }
.p-4 { padding: 16px; }
</style>
```

### 8.2 样式组织

```vue
<style scoped lang="less">
// 1. 变量定义
@primary-color: #2270ef;
@border-radius: 4px;

// 2. 基础样式
.form-container {
  // ...
}

// 3. 子组件样式覆盖
:deep(.el-input__wrapper) {
  border-radius: @border-radius;
}

// 4. 响应式样式
@media (max-width: 768px) {
  .form-container {
    padding: 8px;
  }
}

// 5. 动画
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.fade-in {
  animation: fadeIn 0.3s ease-in-out;
}
</style>
```

---

## 9. 组件文档

### 9.1 组件文档模板

```markdown
# FormDialog 组件

## 简介
表单对话框组件，用于表单的创建和编辑。

## 基础用法

\`\`\`vue
<FormDialog
  v-model="visible"
  :form-data="data"
  @submit="handleSubmit"
/>
\`\`\`

## Props

| 参数 | 说明 | 类型 | 默认值 |
|------|------|------|--------|
| modelValue | 对话框显示状态 | boolean | false |
| formData | 表单数据 | FormData | - |
| mode | 对话框模式 | 'create' \| 'edit' | 'create' |
| loading | 加载状态 | boolean | false |

## Events

| 事件名 | 说明 | 参数 |
|--------|------|------|
| update:modelValue | 显示状态变化 | (value: boolean) => void |
| submit | 表单提交 | (data: FormData) => void |
| cancel | 取消操作 | () => void |

## Slots

| 插槽名 | 说明 | 作用域参数 |
|--------|------|-----------|
| default | 默认内容 | - |
| header | 自定义头部 | - |
| footer | 自定义底部 | - |

## Methods

| 方法名 | 说明 | 参数 |
|--------|------|------|
| validate | 验证表单 | - |
| reset | 重置表单 | - |

## 示例

### 创建模式
\`\`\`vue
<FormDialog
  v-model="visible"
  mode="create"
  @submit="handleCreate"
/>
\`\`\`

### 编辑模式
\`\`\`vue
<FormDialog
  v-model="visible"
  mode="edit"
  :form-data="editData"
  @submit="handleUpdate"
/>
\`\`\`
```

---

## 10. 组件测试

### 10.1 单元测试示例

```typescript
// FormDialog.test.ts
import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import FormDialog from './FormDialog.vue';

describe('FormDialog', () => {
  it('should render dialog when visible is true', () => {
    const wrapper = mount(FormDialog, {
      props: {
        modelValue: true
      }
    });

    expect(wrapper.find('.el-dialog').exists()).toBe(true);
  });

  it('should emit submit event with form data', async () => {
    const wrapper = mount(FormDialog, {
      props: {
        modelValue: true,
        formData: { name: 'test' }
      }
    });

    await wrapper.find('.submit-button').trigger('click');

    expect(wrapper.emitted('submit')).toBeTruthy();
    expect(wrapper.emitted('submit')[0]).toEqual([{ name: 'test' }]);
  });

  it('should validate form before submit', async () => {
    const wrapper = mount(FormDialog, {
      props: {
        modelValue: true,
        formData: { name: '' }
      }
    });

    const vm = wrapper.vm as any;
    expect(await vm.validate()).toBe(false);
  });
});
```

---

**文档版本**: v1.0
**RIPER-5 阶段**: E-EXECUTE 完成 ✅
