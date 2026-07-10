# UDP Web 项目编程规范

> 本文档是项目代码生成的执行标准，所有 AI 生成代码必须严格遵守

**版本**：v2.0
**最后更新**：2026-03-25
**适用范围**：`apps/admin` 及相关模块

---

## 目录

- [一、强制规范（MUST）](#一强制规范must)
- [二、代码风格规范](#二代码风格规范)
- [三、命名规范](#三命名规范)
- [四、Vue 组件规范](#四vue-组件规范)
- [五、API 调用规范](#五api-调用规范)
- [六、路由规范](#六路由规范)
- [七、状态管理规范](#七状态管理规范)
- [八、样式规范](#八样式规范)
- [九、类型定义规范](#九类型定义规范)
- [十、错误处理规范](#十错误处理规范)
- [十一、注释规范](#十一注释规范)
- [十二、代码检查清单](#十二代码检查清单)

---

## 一、强制规范（MUST）

### 1.1 禁止事项

| 禁止项 | 说明 | 正确做法 |
|--------|------|----------|
| `any` 类型 | 严格禁止使用 `any` | 使用具体类型或 `unknown` |
| 魔数 | 禁止在代码中直接使用数字字符串 | 提取为常量或枚举 |
| console.log | 生产代码禁止包含调试日志 | 使用统一日志工具 |
| 空 catch | 禁止空的 catch 块 | 至少添加日志 |
| 类型断言 | 禁止滥用 `as` | 使用类型守卫 |
| 内联样式 | 禁止在模板中写样式 | 使用 class 或 CSS 变量 |
| 匿名函数 | 导出的函数必须有名称 | 使用具名函数 |
| **注释必须使用中文** | 所有代码注释必须使用中文 | 禁止使用英文注释 |

### 1.2 强制示例

```typescript
// ❌ 禁止
const data: any = await fetchData();
if (status === 0) { }  // 魔数
console.log(data);      // 调试日志
try { } catch (e) { }   // 空 catch

// ✅ 正确
interface ApiResponse<T> {
  code: number;
  data: T;
  message: string;
}
const data = await fetchData<ApiResponse<User>>();
if (status === Status.SUCCESS) { }
logger.info('Data fetched', { data });
try {
  // ...
} catch (error) {
  logger.error('Fetch failed', error);
}
```

---

## 二、代码风格规范

### 2.1 基础配置

```ini
# EditorConfig
charset = utf-8
end_of_line = lf
insert_final_newline = true
indent_style = space
indent_size = 2
max_line_length = 120
trim_trailing_whitespace = true
quote_type = single
```

### 2.2 文件结构顺序

每个 TypeScript/Vue 文件必须按以下顺序组织：

```typescript
// 1. 类型导入
import type { RouteRecordRaw } from 'vue-router';

// 2. 库导入（分组：Vue → 第三方 → 项目内部）
import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { useUserStore } from '#/store';
import { getUserList } from '#/api/user';
import type { UserInfo } from '#/api/user/types';

// 3. 常量定义
const MAX_RETRY_COUNT = 3;
const DEFAULT_PAGE_SIZE = 10;

// 4. 枚举定义
enum Status {
  ACTIVE = 1,
  INACTIVE = 0,
}

// 5. 接口/类型定义
interface UserListParams {
  current: number;
  size: number;
}

// 6. 响应式状态
const loading = ref(false);
const userList = ref<UserInfo[]>([]);

// 7. 计算属性
const totalCount = computed(() => userList.value.length);

// 8. 方法定义
const fetchUsers = async () => { };

// 9. 生命周期
onMounted(() => {
  fetchUsers();
});

// 10. 暴露
defineExpose({ fetchUsers });
```

### 2.3 导入分组规则

```typescript
// ==================== Group 1: Vue Core ====================
import { ref, computed, onMounted, watch } from 'vue';
import type { Router } from 'vue-router';

// ==================== Group 2: Third-party Libraries ====================
import { ElMessage, ElMessageBox } from 'element-plus';
import { z } from 'zod';

// ==================== Group 3: Project Modules ====================
// Stores
import { useUserStore } from '#/store';
import { useWebSocketStore } from '#/store/websocket';

// API
import { getUserList, createUser } from '#/api/user';
import type { UserInfo, CreateUserParams } from '#/api/user/types';

// Components
import { MainContainer } from '#/components/main-container';
import UserForm from './components/user-form.vue';

// Utils
import { formatDate } from '#/utils/date';
```

---

## 三、命名规范

### 3.1 命名对照表

| 类型 | 命名规则 | 正确示例 | 错误示例 |
|------|----------|----------|----------|
| Vue 组件文件 | kebab-case | `user-list.vue` | `UserList.vue`, `user_list.vue` |
| TypeScript 文件 | kebab-case | `user-api.ts` | `userApi.ts`, `user_api.ts` |
| 目录名 | kebab-case | `user-management/` | `userManagement/`, `user_management/` |
| 变量/函数 | camelCase | `getUserInfo()`, `isLoading` | `GetUserInfo()`, `is_loading` |
| 常量 | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT` | `maxRetryCount`, `MAX-RETRY-COUNT` |
| 类/接口/类型 | PascalCase | `UserInfo`, `ApiResponse` | `userInfo`, `api_response` |
| 枚举 | PascalCase | `enum UserRole {}` | `enum userRole {}` |
| 枚举值 | PascalCase | `UserRole.ADMIN` | `UserRole.ADMIN`, `UserRole.admin` |
| 布尔变量 | is/has/can + 形容词 | `isVisible`, `hasPermission` | `visible`, `permission` |
| 私有成员 | `_` 前缀 | `_internalMethod` | `internalMethod`, `$internalMethod` |
| 事件处理 | handle + 动作 | `handleSubmit`, `handleClick` | `submit`, `onClick` |
| 回调函数 | on + 事件 | `onSuccess`, `onError` | `success`, `error` |
| Promise 函数 | 动词 + 名词 | `fetchUserList` | `userList`, `getUserList` (非异步) |

### 3.2 常用命名模式

```typescript
// ==================== Constants ====================
const API_BASE_URL = '/api/v1';
const DEFAULT_TIMEOUT = 5000;
const MAX_RETRY_COUNT = 3;

// ==================== Enums ====================
enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
}

enum HttpMethod {
  GET = 'GET',
  POST = 'POST',
  PUT = 'PUT',
  DELETE = 'DELETE',
}

// ==================== Interfaces ====================
interface UserInfo {
  id: string;
  name: string;
  email: string;
}

interface ApiResponse<T> {
  code: number;
  data: T;
  message: string;
}

interface CreateUserParams {
  name: string;
  email: string;
  password: string;
}

// ==================== Types ====================
type UserRole = 'admin' | 'user' | 'guest';
type Nullable<T> = T | null;
type Optional<T> = T | undefined;

// ==================== Variables ====================
const isLoading = ref(false);
const hasPermission = computed(() => true);
const canEdit = ref(true);

// ==================== Functions ====================
async function fetchUserList(): Promise<UserInfo[]> { }
function handleSubmit(): void { }
function onSuccess(data: UserInfo): void { }
function onError(error: Error): void { }

// ==================== Private Members ====================
class UserService {
  private _httpClient: HttpClient;
  private _cache: Map<string, UserInfo>;

  private _validateEmail(email: string): boolean { }
}

// ==================== Component Props ====================
interface Props {
  modelValue: string;
  disabled?: boolean;
  readonly?: boolean;
}

// ==================== Component Emits ====================
interface Emits {
  (e: 'update:modelValue', value: string): void;
  (e: 'submit', data: FormData): void;
  (e: 'cancel'): void;
}
```

### 3.3 业务实体命名

```typescript
// ==================== User Related ====================
interface UserInfo { }
interface UserQueryParams { }
interface CreateUserParams { }
interface UpdateUserParams { }
const userStore = useUserStore();
const fetchUserList = () => { };

// ==================== Department Related ====================
interface DepartmentInfo { }
interface DepartmentTreeItem { }
const departmentTree = ref<DepartmentTreeItem[]>([]);

// ==================== Role Related ====================
interface RoleInfo { }
interface RolePermission { }
const roleList = ref<RoleInfo[]>([]);

// ==================== Common Patterns ====================
// Query params suffix
interface XxxQueryParams { }
interface XxxFilterParams { }
interface XxxSearchParams { }

// Response suffix
interface XxxResponse { }
interface XxxListResponse { }
interface XxxDetailResponse { }

// Request/Params suffix
interface XxxCreateParams { }
interface XxxUpdateParams { }
interface XxxDeleteParams { }
```

---

## 四、Vue 组件规范

### 4.1 标准组件模板

```vue
<script setup lang="ts">
// ==================== Imports ====================
import type { SearchItemConfig } from '@udp/component-ui';

import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';

import { ElMessage } from 'element-plus';

import { getUserList, deleteUser } from '#/api/user';
import type { UserInfo, UserQueryParams } from '#/api/user/types';

import { MainContainer } from '#/components/main-container';
import UserForm from './components/user-form.vue';

// ==================== Constants ====================
const DEFAULT_PAGE_SIZE = 10;
const UserStatus = {
  ACTIVE: 1,
  INACTIVE: 0,
} as const;

// ==================== Interfaces ====================
interface TableActionResult {
  success: boolean;
  message?: string;
}

// ==================== Props ====================
interface Props {
  departmentId?: string;
  readonly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  readonly: false,
});

// ==================== Emits ====================
interface Emits {
  (e: 'refresh'): void;
  (e: 'select', user: UserInfo): void;
}

const emit = defineEmits<Emits>();

// ==================== State ====================
const loading = ref(false);
const userList = ref<UserInfo[]>([]);
const selectedRows = ref<UserInfo[]>([]);
const searchParams = ref<UserQueryParams>({
  current: 1,
  size: DEFAULT_PAGE_SIZE,
});

// ==================== Computed ====================
const hasSelection = computed(() => selectedRows.value.length > 0);
const totalUsers = computed(() => userList.value.length);

// ==================== Methods ====================
const fetchUserList = async (): Promise<void> => {
  loading.value = true;
  try {
    const response = await getUserList(searchParams.value);
    userList.value = response.records;
  } catch (error) {
    ElMessage.error('Failed to fetch users');
  } finally {
    loading.value = false;
  }
};

const handleDelete = async (row: UserInfo): Promise<void> => {
  try {
    await ElMessageBox.confirm('Are you sure to delete this user?');
    await deleteUser(row.id);
    ElMessage.success('User deleted successfully');
    await fetchUserList();
    emit('refresh');
  } catch {
    // User cancelled
  }
};

const handleSearch = (): void => {
  searchParams.value.current = 1;
  fetchUserList();
};

const handleReset = (): void => {
  searchParams.value = {
    current: 1,
    size: DEFAULT_PAGE_SIZE,
  };
  fetchUserList();
};

// ==================== Lifecycle ====================
onMounted(() => {
  fetchUserList();
});

// ==================== Watch ====================
watch(
  () => props.departmentId,
  (newId) => {
    if (newId) {
      searchParams.value.departmentId = newId;
      fetchUserList();
    }
  },
);

// ==================== Expose ====================
defineExpose({
  refresh: fetchUserList,
});
</script>

<template>
  <MainContainer>
    <template #search>
      <Search
        v-model="searchParams"
        :items="searchItems"
        @search="handleSearch"
        @reset="handleReset"
      />
    </template>

    <Table
      :data="userList"
      :loading="loading"
      :columns="columns"
      selection
      @selection-change="(rows) => selectedRows = rows"
    >
      <template #actions="{ row }">
        <el-button type="primary" link @click="handleEdit(row)">
          Edit
        </el-button>
        <el-button type="danger" link @click="handleDelete(row)">
          Delete
        </el-button>
      </template>
    </Table>
  </MainContainer>
</template>

<style scoped lang="scss">
.user-list {
  padding: 16px;
}
</style>
```

### 4.2 组件文件组织

```
user-management/
├── index.ts                    # 导出入口
├── index.vue                   # 主页面
├── components/
│   ├── index.ts                # 组件统一导出
│   ├── user-form.vue           # 表单组件
│   ├── user-import.vue         # 导入组件
│   └── user-export.vue         # 导出组件
└── types/
    └── index.ts                # 本地类型定义
```

### 4.3 组件导出规范

```typescript
// components/index.ts
export { default as UserForm } from './user-form.vue';
export { default as UserImport } from './user-import.vue';
export { default as UserExport } from './user-export.vue';
```

### 4.4 Props 定义规范

```typescript
// ✅ 正确：使用接口定义
interface Props {
  modelValue: string;
  disabled?: boolean;
  readonly?: boolean;
  maxLength?: number;
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
  readonly: false,
  maxLength: 100,
});

// ❌ 错误：直接定义
defineProps<{
  modelValue: string;
  disabled?: boolean;
}>();
```

### 4.5 Emits 定义规范

```typescript
// ✅ 正确：定义接口
interface Emits {
  (e: 'update:modelValue', value: string): void;
  (e: 'submit', data: FormData): void;
  (e: 'cancel'): void;
}

const emit = defineEmits<Emits>();

// 使用
emit('update:modelValue', '');
emit('submit', formData);
emit('cancel');

// ❌ 错误：不定义接口
const emit = defineEmits(['update:modelValue', 'submit', 'cancel']);
emit('submit', formData); // 无类型检查
```

---

## 五、API 调用规范

### 5.1 API 模块结构

```
api/
└── user/
    ├── index.ts          # API 方法
    └── types.ts          # 类型定义
```

### 5.2 API 方法编写规范

```typescript
// api/user/index.ts
import { requestClient as request } from '../request';

import type {
  UserQueryParams,
  UserListResponse,
  CreateUserParams,
  UpdateUserParams,
  UserInfo,
} from './types';

/**
 * Get user list with pagination
 * @param params - Query parameters including pagination
 * @returns Promise with user list response
 */
export const getUserList = async (
  params: UserQueryParams,
): Promise<UserListResponse> => {
  return request.post<UserListResponse>('/api/user/page', params);
};

/**
 * Create a new user
 * @param params - User creation parameters
 * @returns Promise with created user info
 */
export const createUser = async (
  params: CreateUserParams,
): Promise<UserInfo> => {
  return request.post<UserInfo>('/api/user/create', params);
};

/**
 * Update user information
 * @param params - User update parameters including id
 * @returns Promise with updated user info
 */
export const updateUser = async (
  params: UpdateUserParams,
): Promise<UserInfo> => {
  return request.post<UserInfo>('/api/user/update', params);
};

/**
 * Delete user by id
 * @param id - User id to delete
 * @returns Promise indicating success
 */
export const deleteUser = async (id: string): Promise<void> => {
  return request.post<void>('/api/user/delete', { id });
};

/**
 * Get user detail by id
 * @param id - User id
 * @returns Promise with user detail
 */
export const getUserDetail = async (id: string): Promise<UserInfo> => {
  return request.post<UserInfo>('/api/user/detail', { id });
};

/**
 * Export users to Excel
 * @param params - Export parameters
 * @returns Promise with file blob
 */
export const exportUsers = async (
  params: UserQueryParams,
): Promise<Blob> => {
  return request.post<Blob>('/api/user/export', params, {
    responseType: 'blob',
  });
};
```

### 5.3 类型定义规范

```typescript
// api/user/types.ts

/**
 * User information entity
 */
export interface UserInfo {
  id: string;
  loginCode: string;
  nickname: string;
  email?: string;
  telephone?: string;
  departmentId: string;
  departmentName?: string;
  status: UserStatus;
  type: UserType;
  avatar?: string;
  createTime: string;
  updateTime: string;
}

/**
 * User query parameters
 */
export interface UserQueryParams {
  departmentId?: string;
  loginCode?: string;
  nickname?: string;
  status?: UserStatus;
  type?: UserType;
  current?: number;
  size?: number;
}

/**
 * User creation parameters
 */
export interface CreateUserParams {
  loginCode: string;
  nickname: string;
  password: string;
  email?: string;
  telephone?: string;
  departmentId: string;
  roleIds: string[];
  status: UserStatus;
}

/**
 * User update parameters
 */
export interface UpdateUserParams extends CreateUserParams {
  id: string;
  password?: string;
}

/**
 * User list response
 */
export interface UserListResponse {
  records: UserInfo[];
  total: number;
  current: number;
  size: number;
  pages: number;
}

/**
 * User status enum
 */
export enum UserStatus {
  ACTIVE = 1,
  INACTIVE = 0,
}

/**
 * User type enum
 */
export enum UserType {
  ADMIN = 'admin',
  USER = 'user',
  GUEST = 'guest',
}

/**
 * User import result
 */
export interface UserImportResult {
  success: boolean;
  failedCount: number;
  errors: ImportError[];
}

/**
 * Import error detail
 */
export interface ImportError {
  row: number;
  field: string;
  message: string;
}
```

### 5.4 分页参数规范

```typescript
// ✅ 正确：标准分页参数
export interface PageParams {
  model: Record<string, unknown>;
  current: number;
  size: number;
}

// 使用示例
const params: PageParams = {
  model: {
    keyword: 'test',
    status: 1,
  },
  current: 1,
  size: 10,
};

// ✅ 正确：业务分页参数
export interface UserQueryParams {
  nickname?: string;
  status?: UserStatus;
  current: number;
  size: number;
}
```

### 5.5 请求响应规范

```typescript
// ✅ 标准响应结构
interface ApiResponse<T> {
  code: number;
  data: T;
  message: string;
  timestamp: number;
}

// ✅ 分页响应结构
interface PageResponse<T> {
  records: T[];
  total: number;
  current: number;
  size: number;
  pages: number;
}

// ✅ 列表响应结构
interface ListResponse<T> {
  items: T[];
  total: number;
}
```

---

## 六、路由规范

### 6.1 路由文件组织

```
router/routes/modules/
├── dashboard.ts
├── user.ts
├── department.ts
├── role.ts
├── system.ts
└── index.ts
```

### 6.2 路由配置规范

```typescript
// router/routes/modules/user.ts
import type { RouteRecordRaw } from 'vue-router';

import { $t } from '#/locales';

import type { RouteMeta } from '#/types/router';

const routes: RouteRecordRaw[] = [
  {
    path: '/user',
    name: 'User',
    redirect: '/user/list',
    meta: {
      icon: 'lucide:users',
      title: $t('route.user.title'),
      order: 10,
    } as RouteMeta,
    children: [
      {
        path: 'list',
        name: 'UserList',
        component: () => import('#/views/user/user-list.vue'),
        meta: {
          title: $t('route.user.list'),
          icon: 'lucide:list',
          hideInMenu: false,
          hideInTab: false,
          affixTab: false,
        } as RouteMeta,
      },
      {
        path: 'detail/:id',
        name: 'UserDetail',
        component: () => import('#/views/user/user-detail.vue'),
        meta: {
          title: $t('route.user.detail'),
          hideInMenu: true,
          hideInTab: true,
          activeMenu: '/user/list',
        } as RouteMeta,
      },
    ],
  },
];

export default routes;
```

### 6.3 路由元信息类型

```typescript
// types/router.ts
export interface RouteMeta {
  title: string;
  icon?: string;
  order?: number;
  hideInMenu?: boolean;
  hideInTab?: boolean;
  affixTab?: boolean;
  activeMenu?: string;
  roles?: string[];
  permissions?: string[];
}
```

---

## 七、状态管理规范

### 7.1 Store 文件组织

```
store/
├── index.ts
├── user.ts
├── department.ts
├── websocket.ts
└── types/
    └── index.ts
```

### 7.2 Pinia Store 标准模板

```typescript
// store/user.ts
import { defineStore } from 'pinia';
import { ElMessage } from 'element-plus';

import { getUserInfo, updateUserInfo } from '#/api/user';
import type { UserInfo, UpdateUserParams } from '#/api/user/types';

interface UserState {
  currentUser: UserInfo | null;
  token: string | null;
  permissions: string[];
}

interface UserGetters {
  isLoggedIn: boolean;
  userName: string;
  hasPermission: (permission: string) => boolean;
}

interface UserActions {
  fetchCurrentUser: () => Promise<void>;
  updateUser: (params: UpdateUserParams) => Promise<void>;
  logout: () => void;
  clearUser: () => void;
}

export const useUserStore = defineStore<'user', UserState, UserGetters, UserActions>(
  'user',
  {
    // ==================== State ====================
    state: (): UserState => ({
      currentUser: null,
      token: null,
      permissions: [],
    }),

    // ==================== Getters ====================
    getters: {
      isLoggedIn: (state) => !!state.token,
      userName: (state) => state.currentUser?.nickname ?? '',
      hasPermission: (state) => (permission: string) => {
        return state.permissions.includes(permission);
      },
    },

    // ==================== Actions ====================
    actions: {
      async fetchCurrentUser(): Promise<void> {
        try {
          const user = await getUserInfo();
          this.currentUser = user;
        } catch (error) {
          ElMessage.error('Failed to fetch user info');
          throw error;
        }
      },

      async updateUser(params: UpdateUserParams): Promise<void> {
        try {
          const updatedUser = await updateUserInfo(params);
          this.currentUser = updatedUser;
          ElMessage.success('User updated successfully');
        } catch (error) {
          ElMessage.error('Failed to update user');
          throw error;
        }
      },

      logout(): void {
        this.token = null;
        this.currentUser = null;
        this.permissions = [];
      },

      clearUser(): void {
        this.currentUser = null;
        this.permissions = [];
      },
    },
  },
);
```

---

## 八、样式规范

### 8.1 样式文件组织

```
src/
├── style/
│   ├── variables.scss      # CSS 变量
│   ├── mixins.scss         # Sass mixins
│   ├── reset.scss          # 样式重置
│   └── common.scss         # 通用样式
└── assets/
    └── styles/
        └── themes/         # 主题样式
```

### 8.2 CSS 变量规范

```scss
// style/variables.scss

// ==================== Colors ====================
:root {
  // Primary colors
  --color-primary: #409eff;
  --color-success: #67c23a;
  --color-warning: #e6a23c;
  --color-danger: #f56c6c;
  --color-info: #909399;

  // Text colors
  --color-text-primary: #303133;
  --color-text-regular: #606266;
  --color-text-secondary: #909399;
  --color-text-placeholder: #c0c4cc;

  // Border colors
  --color-border-base: #dcdfe6;
  --color-border-light: #e4e7ed;
  --color-border-lighter: #ebeef5;
  --color-border-extra-light: #f2f6fc;

  // Background colors
  --color-bg-page: #f5f7fa;
  --color-bg-component: #ffffff;

  // Font sizes
  --font-size-extra-large: 20px;
  --font-size-large: 18px;
  --font-size-medium: 16px;
  --font-size-base: 14px;
  --font-size-small: 13px;
  --font-size-extra-small: 12px;

  // Border radius
  --border-radius-base: 4px;
  --border-radius-small: 2px;
  --border-radius-large: 8px;
  --border-radius-round: 20px;
  --border-radius-circle: 50%;

  // Spacing
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;

  // Shadows
  --shadow-base: 0 2px 4px rgba(0, 0, 0, 0.12), 0 0 6px rgba(0, 0, 0, 0.04);
  --shadow-dark: 0 2px 8px rgba(0, 0, 0, 0.15), 0 4px 16px rgba(0, 0, 0, 0.1);

  // Transitions
  --transition-base: all 0.3s ease;
  --transition-fast: all 0.15s ease;
}
```

### 8.3 样式编写规范

```vue
<style scoped lang="scss">
// ✅ 使用 CSS 变量
.user-list {
  padding: var(--spacing-md);
  background: var(--color-bg-component);
  border-radius: var(--border-radius-base);

  &__header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: var(--spacing-md);
  }

  &__title {
    font-size: var(--font-size-large);
    color: var(--color-text-primary);
  }

  &__table {
    margin-top: var(--spacing-md);
  }

  // 伪类
  &:hover {
    box-shadow: var(--shadow-base);
  }

  // 响应式
  @media (max-width: 768px) {
    padding: var(--spacing-sm);

    &__header {
      flex-direction: column;
      align-items: flex-start;
    }
  }
}

// ✅ 使用 BEM 命名
.table-container {
  &__header {
    // ...
  }

  &__body {
    // ...
  }

  &--loading {
    opacity: 0.6;
    pointer-events: none;
  }
}
</style>
```

### 8.4 样式命名规范

使用 BEM (Block Element Modifier) 命名：

```scss
// Block
.user-card { }

// Element
.user-card__header { }
.user-card__body { }
.user-card__footer { }

// Modifier
.user-card--active { }
.user-card--disabled { }
```

---

## 九、类型定义规范

### 9.1 类型定义位置

| 类型 | 位置 |
|------|------|
| API 相关类型 | `api/[module]/types.ts` |
| 全局类型 | `types/index.ts` |
| 组件本地类型 | 组件文件内定义 |

### 9.2 类型定义规范

```typescript
// ✅ 正确：明确的类型定义
interface UserInfo {
  id: string;
  name: string;
  email: string;
}

interface ApiResponse<T = unknown> {
  code: number;
  data: T;
  message: string;
}

// ✅ 正确：使用泛型约束
interface PaginatedResponse<T> {
  records: T[];
  total: number;
  current: number;
  size: number;
}

// ✅ 正确：联合类型
type UserStatus = 'active' | 'inactive' | 'pending';
type UserRole = 'admin' | 'user' | 'guest';

// ✅ 正确：工具类型
type Nullable<T> = T | null;
type Optional<T> = T | undefined;
type MaybePromise<T> = T | Promise<T>;

// ✅ 正确：类型守卫
function isUserInfo(value: unknown): value is UserInfo {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    'name' in value
  );
}
```

### 9.3 避免的类型定义

```typescript
// ❌ 避免
const data: any = null;
const result: object = {};
const items: Array<object> = [];

// ✅ 推荐
const data: UserInfo | null = null;
const result: Record<string, unknown> = {};
const items: UserInfo[] = [];
```

### 9.4 类型复用

```typescript
// ✅ 复用已有类型
interface CreateUserParams {
  name: string;
  email: string;
}

interface UpdateUserParams extends Partial<CreateUserParams> {
  id: string;
}

// ✅ 使用 Pick
interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

type UserBasicInfo = Pick<UserProfile, 'id' | 'name' | 'email'>;

// ✅ 使用 Omit
type CreateUserInput = Omit<UserProfile, 'id' | 'avatar'>;
```

---

## 十、错误处理规范

### 10.1 统一错误处理

```typescript
// utils/error-handler.ts
import { ElMessage } from 'element-plus';

import type { ApiError } from '#/types/api';

export class AppError extends Error {
  constructor(
    message: string,
    public code?: number,
    public details?: unknown,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function handleApiError(error: unknown): never {
  if (error instanceof AppError) {
    ElMessage.error(error.message);
    throw error;
  }

  if (isApiError(error)) {
    ElMessage.error(error.message || 'Request failed');
    throw new AppError(error.message, error.code);
  }

  ElMessage.error('An unexpected error occurred');
  throw new AppError('Unexpected error', 500, error);
}

function isApiError(value: unknown): value is ApiError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'message' in value
  );
}
```

### 10.2 API 调用错误处理

```typescript
// ✅ 正确：完整的错误处理
async function fetchUserList(): Promise<void> {
  loading.value = true;
  try {
    const response = await getUserList(searchParams.value);
    userList.value = response.records;
    ElMessage.success(`Loaded ${response.records.length} users`);
  } catch (error) {
    logger.error('Failed to fetch user list', error);
    ElMessage.error('Failed to load users');
    userList.value = [];
  } finally {
    loading.value = false;
  }
}

// ✅ 正确：使用错误处理工具
async function deleteUser(id: string): Promise<void> {
  try {
    await deleteUserApi(id);
    ElMessage.success('User deleted successfully');
    await fetchUserList();
  } catch (error) {
    handleApiError(error);
  }
}
```

### 10.3 错误边界

```vue
<!-- ErrorBoundary.vue -->
<script setup lang="ts">
import { ref, onErrorCaptured } from 'vue';
import { ElMessage } from 'element-plus';

const hasError = ref(false);
const errorMessage = ref('');

onErrorCaptured((error) => {
  hasError.value = true;
  errorMessage.value = error.message;
  ElMessage.error('An error occurred');
  return false; // 阻止错误继续传播
});
</script>

<template>
  <div v-if="hasError" class="error-boundary">
    <h2>Something went wrong</h2>
    <p>{{ errorMessage }}</p>
    <el-button @click="hasError = false">Retry</el-button>
  </div>
  <slot v-else />
</template>
```

---

## 十一、注释规范

### 11.1 注释语言

**所有代码注释必须使用中文**

### 11.2 JSDoc 注释规范

```typescript
/**
 * 获取用户列表（带分页）
 * @param params - 查询参数，包含过滤条件和分页信息
 * @param params.current - 当前页码（默认：1）
 * @param params.size - 每页大小（默认：10）
 * @returns 返回用户列表响应的 Promise
 * @throws {AppError} 当请求失败时抛出错误
 * @example
 * ```typescript
 * const result = await getUserList({ current: 1, size: 10 });
 * console.log(result.records);
 * ```
 */
export async function getUserList(
  params: UserQueryParams,
): Promise<UserListResponse> {
  return request.post('/api/user/page', params);
}
```

### 11.3 复杂逻辑注释

```typescript
// ✅ 解释为什么这样做
// 使用指数退避算法防止重试时服务器过载
const retryDelay = Math.min(1000 * Math.pow(2, attempt), 30000);

// ✅ 解释正则表达式
// 匹配邮箱格式：local@domain.tld
const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// ✅ 解释复杂算法
// Dijkstra 算法用于查找最短路径
function findShortestPath(graph: Graph, start: Node, end: Node): Path {
  // ...
}
```

### 11.4 TODO 注释

```typescript
// TODO: 重构此函数以降低复杂度
// TODO(开发者): 为边界情况添加错误处理
// FIXME: 这是一个临时解决方案
// HACK: 由于旧 API 而绕过类型检查
// NOTE: 此函数有副作用
```

### 11.5 禁止的注释

```typescript
// ❌ 无意义的注释
const count = 0; // 设置计数为 0

// ❌ 英文注释（项目要求使用中文）
// Get user list
const users = await fetchUsers();

// ❌ 注释掉的代码
// const oldImplementation = () => { ... };

// ✅ 正确的注释
// 获取用户列表
const users = await fetchUsers();
```

---

## 十二、代码检查清单

### 12.1 提交前检查

```markdown
## 代码提交检查清单

### 基础规范
- [ ] 无 `any` 类型
- [ ] 无魔数（已提取为常量或枚举）
- [ ] 无 `console.log` 调试代码
- [ ] 注释使用中文
- [ ] 无空 catch 块
- [ ] 文件末尾有换行符

### TypeScript
- [ ] 所有函数有明确返回类型
- [ ] 接口定义完整，无 `Partial<any>`
- [ ] 正确使用 `async/await`
- [ ] 错误处理完整

### Vue 组件
- [ ] Props 有类型定义
- [ ] Emits 有接口定义
- [ ] 组件有 `name` 选项
- [ ] 响应式数据有初始值
- [ ] 计算属性有返回类型

### 命名规范
- [ ] 文件名使用 kebab-case
- [ ] 变量函数使用 camelCase
- [ ] 常量使用 UPPER_SNAKE_CASE
- [ ] 类型接口使用 PascalCase
- [ ] 私有成员使用 `_` 前缀

### 样式规范
- [ ] 使用 CSS 变量
- [ ] 使用 BEM 命名
- [ ] 无内联样式
- [ ] 响应式样式完整

### 测试
- [ ] 关键逻辑有单元测试
- [ ] 测试覆盖充分
```

### 12.2 Code Review 检查

```markdown
## Code Review 检查清单

### 功能性
- [ ] 功能正确实现
- [ ] 边界情况处理
- [ ] 错误处理完整
- [ ] 性能考虑合理

### 可读性
- [ ] 代码清晰易懂
- [ ] 命名准确描述
- [ ] 注释恰当充分
- [ ] 结构逻辑清晰

### 可维护性
- [ ] 遵循项目规范
- [ ] 代码可复用
- [ ] 便于扩展修改
- [ ] 无技术债务

### 安全性
- [ ] 无 XSS 风险
- [ ] 输入验证充分
- [ ] 敏感信息保护
- [ ] 权限控制正确
```

---

## 附录

### A. 常用命令

```bash
# Development
pnpm dev:admin

# Build
pnpm build:admin

# Type check
pnpm check:type

# Lint
pnpm lint

# Format
pnpm format

# Run tests
pnpm test:unit
```

### B. 环境要求

```json
{
  "node": ">=20.10.0",
  "pnpm": ">=9.12.0"
}
```

### C. 代码生成命令提示词

当需要 AI 生成代码时，使用以下模板：

```
请根据 CODING_STANDARDS.md 规范生成以下代码：

1. 遵循命名规范（文件名 kebab-case，变量 camelCase，常量 UPPER_SNAKE_CASE）
2. 使用 TypeScript 严格类型，禁止 any
3. 提取魔数为常量或枚举
4. 使用中文注释，遵循 JSDoc 规范
5. 完整的错误处理
6. 遵循 Vue 3 Composition API 规范

[具体需求描述...]
```

---

**文档版本**: v2.1
**最后更新**: 2026-03-25
