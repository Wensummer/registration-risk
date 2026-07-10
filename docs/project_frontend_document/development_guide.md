# 开发指南

> **版本**: v8.1.0
> **更新日期**: 2025-02-11

---

## 1. 环境配置

### 1.1 前置要求

```bash
# 必需软件
Node.js >= 20.10.0
pnpm >= 9.12.0

# 推荐软件
VS Code
Git
Chrome / Edge (最新版)
```

### 1.2 安装依赖

```bash
# 克隆项目
git clone <repository-url>
cd udp-foundation/udp-web

# 安装依赖
pnpm install

# 如果安装失败，尝试清理后重装
pnpm clean
pnpm install
```

### 1.3 IDE 配置

#### VS Code 推荐插件

```json
{
  "recommendations": [
    "vue.volar",
    "vue.vscode-typescript-vue-plugin",
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "bradlc.vscode-tailwindcss",
    "streetsidesoftware.code-spell-checker"
  ]
}
```

#### VS Code 设置

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  },
  "[vue]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  },
  "[typescript]": {
    "editor.defaultFormatter": "esbenp.prettier-vscode"
  }
}
```

---

## 2. 开发命令

### 2.1 启动开发服务器

```bash
# 启动 wflow 应用 (默认端口 5173)
pnpm dev:wflow

# 启动 admin 应用
pnpm dev:admin

# 启动 mobile 应用
pnpm dev:mobile

# 交互式选择应用启动
pnpm dev
```

### 2.2 构建命令

```bash
# 构建所有应用
pnpm build

# 构建指定应用
pnpm build:wflow
pnpm build:admin
pnpm build:mobile

# 开发模式构建
pnpm build:wflow:dev
```

### 2.3 代码检查

```bash
# ESLint 检查
pnpm lint

# ESLint 自动修复
pnpm lint:fix

# Prettier 格式化
pnpm format

# TypeScript 类型检查
pnpm check:type

# 依赖检查
pnpm check:dep

# 循环依赖检查
pnpm check:circular

# 全量检查
pnpm check
```

### 2.4 测试命令

```bash
# 单元测试
pnpm test:unit

# E2E 测试
pnpm test:e2e

# 测试覆盖率
pnpm test:unit --coverage
```

---

## 3. 代码规范

### 3.1 命名规范

#### 文件命名

```
组件文件:      PascalCase    FormManagementPanel.vue
工具文件:      kebab-case    form-utils.ts
类型文件:      kebab-case    form-types.ts
常量文件:      kebab-case    form-constants.ts
API 文件:      kebab-case    form-api.ts
```

#### 变量命名

```typescript
// 组件名: PascalCase
import FormManagementPanel from './FormManagementPanel.vue';

// 接口/类型: PascalCase
interface FormData { }
type FormStatus = number;

// 变量/函数: camelCase
const formList = ref([]);
const loadForms = async () => { };

// 常量: UPPER_SNAKE_CASE
const MAX_FORM_COUNT = 100;
const API_BASE_URL = '/api/v1';

// 私有变量: _camelCase
const _internalState = ref(null);
```

### 3.2 Vue 组件规范

#### 组件定义 (推荐 Composition API)

```vue
<script setup lang="ts">
// 1. 导入
import { ref, computed, onMounted } from 'vue';
import type { FormItem } from './types';

// 2. Props 定义
interface Props {
  modelValue: string;
  disabled?: boolean;
}
const props = withDefaults(defineProps<Props>(), {
  disabled: false
});

// 3. Emits 定义
interface Emits {
  (e: 'update:modelValue', value: string): void;
  (e: 'submit', data: FormData): void;
}
const emit = defineEmits<Emits>();

// 4. 响应式状态
const formData = ref<FormData>({
  name: '',
  status: 0
});

// 5. 计算属性
const isValid = computed(() => {
  return formData.value.name.length > 0;
});

// 6. 方法
const handleSubmit = async () => {
  if (!isValid.value) return;
  emit('submit', formData.value);
};

// 7. 生命周期
onMounted(() => {
  // 初始化逻辑
});
</script>

<template>
  <div class="form-container">
    <input
      v-model="formData.name"
      :disabled="disabled"
      @change="handleSubmit"
    />
  </div>
</template>

<style scoped lang="less">
.form-container {
  padding: 16px;
}
</style>
```

#### Options API 模板 (逐步迁移中)

```vue
<script>
export default {
  name: 'FormComponent',
  components: { },
  props: {
    modelValue: String,
    disabled: {
      type: Boolean,
      default: false
    }
  },
  emits: ['update:modelValue', 'submit'],
  data() {
    return {
      formData: {
        name: '',
        status: 0
      }
    };
  },
  computed: {
    isValid() {
      return this.formData.name.length > 0;
    }
  },
  methods: {
    async handleSubmit() {
      if (!this.isValid) return;
      this.$emit('submit', this.formData);
    }
  },
  mounted() {
    // 初始化逻辑
  }
};
</script>
```

### 3.3 TypeScript 规范

#### 类型定义

```typescript
// 类型文件: types/form.ts

// 基础类型
export type FormType = 1 | 2 | 3; // 1:普通 2:流程 3:路由
export type FormStatus = 0 | 1;   // 0:待发布 1:已发布

// 接口定义
export interface FormData {
  id?: string;
  formName: string;
  formType: FormType;
  formCategoryId?: string;
  formDescription?: string;
  publishStatus: FormStatus;
  createdAt?: string;
  updatedAt?: string;
}

// 分页参数
export interface PageParams {
  current: number;
  size: number;
  model?: Partial<FormData>;
}

// API 响应
export interface ApiResponse<T = any> {
  code: number;
  msg: string;
  data: T;
}

export interface PageResponse<T> {
  records: T[];
  total: number;
}
```

#### 类型使用

```typescript
import type { FormData, PageParams, ApiResponse } from './types';

// 函数类型注解
const loadForms = async (params: PageParams): Promise<void> => {
  const response = await getFormManagePage(params);
  // ...
};

// 泛型使用
const apiCall = async <T = any>(url: string): Promise<ApiResponse<T>> => {
  const response = await axios.get(url);
  return response.data;
};
```

### 3.4 样式规范

#### TailwindCSS 优先

```vue
<template>
  <!-- 推荐: 使用 TailwindCSS 类 -->
  <div class="flex items-center gap-2 p-4 bg-white rounded-lg">
    <span class="text-sm font-semibold text-gray-700">标题</span>
  </div>

  <!-- 避免: 内联样式 -->
  <div style="display: flex; padding: 16px;">
    <span style="font-size: 14px;">标题</span>
  </div>
</template>
```

#### Scoped 样式

```vue
<style scoped lang="less">
// 组件特定样式
.table-container {
  height: calc(100% - 140px);
}

// 使用 :deep() 修改子组件样式
:deep(.el-form--inline .el-form-item) {
  margin: 0;
  margin-right: 24px;
}
</style>
```

---

## 4. 组件开发模式

### 4.1 容器组件 vs 展示组件

```typescript
// 容器组件 (Container Component)
// 负责数据获取、状态管理、业务逻辑
export default {
  name: 'FormManagementPanel',
  setup() {
    const formList = ref([]);
    const loading = ref(false);

    const loadForms = async () => {
      loading.value = true;
      try {
        const res = await getFormManagePage({ current: 1, size: 10 });
        formList.value = res.data.records;
      } finally {
        loading.value = false;
      }
    };

    onMounted(() => loadForms());

    return { formList, loading, loadForms };
  }
};

// 展示组件 (Presentational Component)
// 负责 UI 渲染，接收 props，发射事件
export default {
  name: 'FormTable',
  props: {
    data: Array,
    loading: Boolean
  },
  emits: ['edit', 'delete'],
  setup(props, { emit }) {
    const handleEdit = (row) => emit('edit', row);
    const handleDelete = (row) => emit('delete', row);

    return { handleEdit, handleDelete };
  }
};
```

### 4.2 组合式函数 (Composables)

```typescript
// composables/useFormList.ts
import { ref, computed } from 'vue';
import { getFormManagePage } from '@/api/formManage';

export function useFormList() {
  const list = ref([]);
  const loading = ref(false);
  const pagination = ref({
    current: 1,
    size: 10,
    total: 0
  });

  const loadList = async (params?: any) => {
    loading.value = true;
    try {
      const res = await getFormManagePage({
        current: pagination.value.current,
        size: pagination.value.size,
        model: params
      });
      list.value = res.data.records;
      pagination.value.total = res.data.total;
    } finally {
      loading.value = false;
    }
  };

  const refresh = () => loadList();

  return {
    list,
    loading,
    pagination,
    loadList,
    refresh
  };
}

// 使用
const { list, loading, loadList } = useFormList();
```

### 4.3 组件通信

#### Props / Emits

```typescript
// 父组件
<ChildComponent
  v-model="value"
  :options="options"
  @change="handleChange"
/>

// 子组件
const props = defineProps<{
  modelValue: string;
  options: Option[];
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
  'change': [value: string, oldValue: string];
}>();
```

#### Provide / Inject

```typescript
// 祖先组件
provide('theme', {
  primary: '#2270EF',
  mode: 'light'
});

// 后代组件
const theme = inject('theme', {
  primary: '#000',
  mode: 'light'
});
```

#### Pinia Store

```typescript
// stores/form.ts
export const useFormStore = defineStore('form', () => {
  const activeForm = ref<Form | null>(null);

  const setActiveForm = (form: Form) => {
    activeForm.value = form;
  };

  return {
    activeForm,
    setActiveForm
  };
});

// 组件中使用
const formStore = useFormStore();
formStore.setActiveForm(form);
```

---

## 5. API 开发

### 5.1 API 模块定义

```typescript
// api/formManage.ts
import request from './index';
import type { FormData, PageParams, ApiResponse, PageResponse } from './types';

/**
 * 获取表单分页列表
 */
export function getFormManagePage(params: PageParams): Promise<ApiResponse<PageResponse<FormData>>> {
  return request({
    url: '/form-manage/page',
    method: 'post',
    data: params
  });
}

/**
 * 创建表单
 */
export function createFormManage(data: FormData): Promise<ApiResponse<FormData>> {
  return request({
    url: '/form-manage/create',
    method: 'post',
    data
  });
}

/**
 * 更新表单
 */
export function updateFormManage(data: FormData): Promise<ApiResponse<FormData>> {
  return request({
    url: '/form-manage/update',
    method: 'post',
    data
  });
}

/**
 * 删除表单
 */
export function deleteFormManage(id: string): Promise<ApiResponse<void>> {
  return request({
    url: `/form-manage/delete/${id}`,
    method: 'delete'
  });
}
```

### 5.2 请求/响应拦截器

```typescript
// api/index.ts
import axios from 'axios';
import { ElMessage } from 'element-plus';

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 30000
});

// 请求拦截器
instance.interceptors.request.use(
  (config) => {
    // 添加 token
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
instance.interceptors.response.use(
  (response) => {
    const { data } = response;
    if (data.code === 0) {
      return data;
    }
    ElMessage.error(data.msg || '请求失败');
    return Promise.reject(new Error(data.msg || '请求失败'));
  },
  (error) => {
    if (error.response?.status === 401) {
      // 跳转登录
      window.location.href = '/login';
    } else {
      ElMessage.error(error.message || '网络错误');
    }
    return Promise.reject(error);
  }
);

export default instance;
```

---

## 6. 状态管理

### 6.1 Pinia Store 定义

```typescript
// stores/user.ts
import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { UserInfo } from '@/types/user';

export const useUserStore = defineStore('user', () => {
  // State
  const userInfo = ref<UserInfo | null>(null);
  const token = ref<string>('');

  // Getters
  const isLoggedIn = computed(() => !!token.value);
  const userName = computed(() => userInfo.value?.name ?? '');

  // Actions
  const setUserInfo = (info: UserInfo) => {
    userInfo.value = info;
  };

  const setToken = (newToken: string) => {
    token.value = newToken;
  };

  const logout = () => {
    userInfo.value = null;
    token.value = '';
  };

  return {
    userInfo,
    token,
    isLoggedIn,
    userName,
    setUserInfo,
    setToken,
    logout
  };
});
```

### 6.2 Store 持久化

```typescript
// stores/index.ts
import { createPinia } from 'pinia';
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate';

const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);

export default pinia;

// 在组件中使用
export const useUserStore = defineStore('user', () => {
  // ...
}, {
  persist: {
    key: 'udp-user',
    storage: localStorage,
    paths: ['token', 'userInfo']
  }
});
```

---

## 7. 路由开发

### 7.1 路由配置

```typescript
// router/routes/workspace.ts
export default {
  path: '/workspace',
  name: 'Workspace',
  component: () => import('@/layouts/DefaultLayout.vue'),
  meta: {
    title: '工作台',
    requiresAuth: true
  },
  children: [
    {
      path: '',
      name: 'WorkspaceHome',
      component: () => import('@/views/workspace/index.vue'),
      meta: {
        title: '工作台首页'
      }
    },
    {
      path: 'todo',
      name: 'MyTodo',
      component: () => import('@/views/my-todo/index.vue'),
      meta: {
        title: '我的待办',
        permission: 'todo:view'
      }
    }
  ]
};
```

### 7.2 路由守卫

```typescript
// router/guards/auth.ts
import type { Router } from 'vue-router';
import { useUserStore } from '@/stores/user';

export function setupAuthGuard(router: Router) {
  router.beforeEach((to, from, next) => {
    const userStore = useUserStore();

    // 需要认证
    if (to.meta.requiresAuth && !userStore.isLoggedIn) {
      next({
        path: '/login',
        query: { redirect: to.fullPath }
      });
      return;
    }

    // 已登录访问登录页
    if (to.path === '/login' && userStore.isLoggedIn) {
      next('/');
      return;
    }

    next();
  });
}
```

---

## 8. 调试技巧

### 8.1 Vue DevTools

- 安装 Vue DevTools 浏览器插件
- 查看组件树、Props、Emits、事件
- 查看 Pinia Store 状态
- 性能分析

### 8.2 Console 调试

```typescript
// 使用调试日志
console.log('Form data:', formData.value);
console.table(formList.value);

// 分组日志
console.group('Form Submission');
console.log('Data:', data);
console.log('Validation:', isValid);
console.groupEnd();

// 性能测量
console.time('loadForms');
await loadForms();
console.timeEnd('loadForms');
```

### 8.3 网络调试

```typescript
// 请求拦截器中打印请求信息
instance.interceptors.request.use((config) => {
  console.log('API Request:', config.method?.toUpperCase(), config.url, config.data);
  return config;
});

// 响应拦截器中打印响应信息
instance.interceptors.response.use((response) => {
  console.log('API Response:', response.config.url, response.data);
  return response;
});
```

---

## 9. 性能优化建议

### 9.1 列表优化

```vue
<template>
  <!-- 使用 key 优化列表渲染 -->
  <div v-for="item in list" :key="item.id">
    {{ item.name }}
  </div>

  <!-- 大列表使用虚拟滚动 -->
  <RecycleScroller
    :items="largeList"
    :item-size="50"
    key-field="id"
  >
    <template #default="{ item }">
      <div>{{ item.name }}</div>
    </template>
  </RecycleScroller>
</template>
```

### 9.2 计算属性缓存

```typescript
// 使用计算属性而不是方法
const filteredList = computed(() => {
  return list.value.filter(item => item.status === 1);
});

// 避免在模板中调用方法
// ❌ <div v-for="item in getFilteredList()">
// ✅ <div v-for="item in filteredList">
```

### 9.3 懒加载

```typescript
// 组件懒加载
const HeavyComponent = defineAsyncComponent(() =>
  import('@/components/HeavyComponent.vue')
);

// 路由懒加载
const routes = [
  {
    path: '/heavy-page',
    component: () => import('@/views/HeavyPage.vue')
  }
];
```

---

## 10. 常见问题

### 10.1 依赖安装失败

```bash
# 清理缓存
pnpm store prune

# 删除 node_modules 和 lock
pnpm clean

# 重新安装
pnpm install
```

### 10.2 端口被占用

```bash
# 修改 vite.config.ts
export default defineConfig({
  server: {
    port: 3000, // 修改端口
    strictPort: false
  }
});
```

### 10.3 热更新不生效

```bash
# 重启开发服务器
# 检查文件监听限制 (Linux/Mac)
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

---

**文档版本**: v1.0
**RIPER-5 阶段**: P-PLAN 完成 ✅
