# 架构设计文档

> **版本**: v8.1.0
> **更新日期**: 2025-02-11
> **架构师**: RIPER-5 团队

---

## 1. 架构概述

UDP-Foundation 采用 **Monorepo + 微前端** 的架构设计，通过 pnpm workspace 管理多个应用，共享核心包和配置。

### 1.1 架构图

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Browser Layer                                 │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │    wflow    │  │    admin    │  │   mobile    │  │    demo     │    │
│  │   工作流     │  │  后台管理    │  │   移动端     │  │    演示      │    │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘    │
│         │                │                │                │            │
│         └────────────────┴────────────────┴────────────────┘            │
│                           │                                            │
│         ┌─────────────────▼──────────────────┐                         │
│         │      Shared Packages Layer         │                         │
│         ├────────────────────────────────────┤                         │
│         │ @core │ component-ui │ hooks       │                         │
│         │ stores │ utils │ types │ locales  │                         │
│         └─────────────────┬──────────────────┘                         │
│                           │                                            │
├───────────────────────────┼────────────────────────────────────────────┤
│         Build System      │         Dev Tools                          │
│  ┌────────────────────────┼────────────────────────────────────────┐  │
│  │ Vite │ Turbo │ pnpm │ ESLint │ Prettier │ TypeScript │ Vitest   │  │
│  └────────────────────────┴────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

### 1.2 技术架构分层

```
┌─────────────────────────────────────────────────────────────┐
│                      Presentation Layer                      │
│                     (Vue 3 Components)                       │
├─────────────────────────────────────────────────────────────┤
│                      Business Logic Layer                    │
│              (Composables / Hooks / Stores)                  │
├─────────────────────────────────────────────────────────────┤
│                      Data Access Layer                       │
│                    (API Services / Axios)                    │
├─────────────────────────────────────────────────────────────┤
│                      Utility Layer                           │
│              (Utils / Constants / Types)                     │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. 目录结构设计

### 2.1 Monorepo 结构

```
udp-web/
├── apps/                           # 应用层
│   ├── wflow/                      # 工作流应用
│   │   ├── src/
│   │   │   ├── api/                # API 服务层
│   │   │   ├── assets/             # 静态资源
│   │   │   ├── components/         # 应用组件
│   │   │   ├── flow/               # BPMN 流程组件
│   │   │   ├── hooks/              # 自定义 Hooks
│   │   │   ├── lang/               # 国际化
│   │   │   ├── libs/               # 第三方库封装
│   │   │   ├── router/             # 路由配置
│   │   │   ├── store/              # 状态管理
│   │   │   ├── types/              # 类型定义
│   │   │   ├── utils/              # 工具函数
│   │   │   └── views/              # 页面视图
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   └── package.json
│   │
│   ├── admin/                      # 后台管理应用
│   ├── mobile/                     # 移动端应用
│   ├── demo/                       # 演示应用
│   └── fileManage/                 # 文件管理应用
│
├── packages/                       # 共享包
│   ├── @core/
│   │   ├── base/                   # 基础工具
│   │   ├── shared/                 # 共享常量和工具
│   │   ├── composables/            # 组合式函数
│   │   └── preferences/            # 偏好配置
│   ├── component-ui/               # UI 组件库
│   ├── hooks/                      # Vue Hooks
│   ├── stores/                     # Pinia 状态管理
│   ├── types/                      # TypeScript 类型
│   ├── utils/                      # 工具函数
│   ├── form-create-designer/       # 表单设计器
│   ├── icons/                      # 图标库
│   ├── locales/                    # 国际化
│   ├── styles/                     # 共享样式
│   └── tracking/                   # 追踪统计
│
├── internal/                       # 内部工具
│   ├── vite-config/                # Vite 配置包
│   ├── lint-configs/               # 代码规范配置
│   │   ├── eslint-config/
│   │   ├── prettier-config/
│   │   └── stylelint-config/
│   ├── tailwind-config/            # Tailwind 配置
│   └── tsconfig/                   # TypeScript 配置
│
├── scripts/                        # 脚本
│   ├── clean.mjs
│   └── deploy/
│
├── package.json                    # 根 package.json
├── pnpm-workspace.yaml             # Workspace 配置
├── turbo.json                      # Turbo 配置
└── pnpm-lock.yaml
```

### 2.2 模块依赖关系

```
┌─────────────────────────────────────────────────────────────┐
│                        Applications                         │
│  ┌────────┐  ┌────────┐  ┌────────┐  ┌────────┐            │
│  │ wflow  │  │ admin  │  │ mobile │  │  demo  │            │
│  └───┬────┘  └───┬────┘  └───┬────┘  └───┬────┘            │
│      │           │           │           │                   │
│      └───────────┴───────────┴───────────┘                   │
│                      │                                       │
│      ┌───────────────▼───────────────┐                      │
│      │        Shared Packages         │                      │
│      │  @core │ component-ui │ ...   │                      │
│      └───────────────┬───────────────┘                      │
│                      │                                       │
│      ┌───────────────▼───────────────┐                      │
│      │       Third-party Libs        │                      │
│      │  Vue │ Element │ Vant │ ...   │                      │
│      └───────────────────────────────┘                      │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. 核心模块设计

### 3.1 状态管理架构

采用 **Pinia + TanStack Query** 的混合状态管理方案：

```
┌─────────────────────────────────────────────────────────────┐
│                    State Management                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              Pinia (Client State)                    │   │
│  │  ┌───────────┐  ┌───────────┐  ┌───────────┐       │   │
│  │  │   User    │  │  Theme    │  │  Locale   │       │   │
│  │  │  Store    │  │  Store    │  │  Store    │       │   │
│  │  └───────────┘  └───────────┘  └───────────┘       │   │
│  └─────────────────────────────────────────────────────┘   │
│                          │                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │         TanStack Query (Server State)               │   │
│  │  ┌───────────┐  ┌───────────┐  ┌───────────┐       │   │
│  │  │  Forms    │  │ Processes │  │  Tasks    │       │   │
│  │  │   Query   │  │   Query   │  │   Query   │       │   │
│  │  └───────────┘  └───────────┘  └───────────┘       │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

**状态分类**：

| 状态类型 | 管理方案 | 示例 |
|----------|----------|------|
| 客户端状态 | Pinia | 用户信息、主题、语言、UI 状态 |
| 服务端状态 | TanStack Query | 表单列表、流程数据、任务数据 |
| 临时状态 | Component State | 表单输入、模态框状态 |

### 3.2 API 层设计

```
src/api/
├── index.ts                  # Axios 实例配置
├── interceptors/
│   ├── request.ts            # 请求拦截器
│   └── response.ts           # 响应拦截器
├── modules/
│   ├── formManage.ts         # 表单管理 API
│   ├── formTypeManage.ts     # 表单分类 API
│   ├── modelGroup.ts         # 模型分组 API
│   ├── process.ts            # 流程 API
│   └── user.ts               # 用户 API
└── types/
    └── request.ts            # 请求类型定义
```

**API 调用模式**：

```typescript
// 统一的 API 响应类型
interface ApiResponse<T = any> {
  code: number;
  msg: string;
  data: T;
}

// 分页请求参数
interface PageParams {
  current: number;
  size: number;
  model?: any;
}

// 分页响应
interface PageResponse<T> {
  records: T[];
  total: number;
}
```

### 3.3 路由设计

```
src/router/
├── index.ts                  # 路由实例
├── routes/
│   ├── index.ts              # 路由配置
│   ├── workspace.ts          # 工作台路由
│   ├── admin.ts              # 后台管理路由
│   ├── process.ts            # 流程路由
│   └── ...                   # 其他路由
└── guards/
    ├── auth.ts               # 认证守卫
    ├── permission.ts         # 权限守卫
    └── index.ts              # 守卫注册
```

**路由模式**：

```typescript
// 懒加载路由
const routes = [
  {
    path: '/workspace',
    component: () => import('@/views/workspace/index.vue'),
    meta: { requiresAuth: true, title: '工作台' }
  },
  {
    path: '/admin/form-management',
    component: () => import('@/views/admin/form-management/FormManagementPanel.vue'),
    meta: { requiresAuth: true, permission: 'form:view' }
  }
];
```

### 3.4 组件设计

#### 组件分层

```
components/
├── common/                   # 通用组件
│   ├── MainContainer.vue     # 主容器
│   ├── OverflowTooltip.vue   # 溢出提示
│   └── ...
├── business/                 # 业务组件
│   ├── FormDesigner.vue      # 表单设计器
│   ├── ProcessDesigner.vue   # 流程设计器
│   └── ...
└── layouts/                  # 布局组件
    ├── DefaultLayout.vue
    └── EmptyLayout.vue
```

#### 组件通信模式

```
┌─────────────────────────────────────────────────────────────┐
│                   Component Communication                    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Parent ───Props───> Child                                  │
│    │                     │                                  │
│    └──────Events────────┘                                  │
│                                                             │
│  Provide/Inject (跨层级)                                    │
│  ┌─────────────────────────────────────────────┐           │
│  │              Ancestor                        │           │
│  │         provide(key, value)                 │           │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  │           │
│  │  │ Child A  │  │ Child B  │  │ Child C  │  │           │
│  │  │  inject  │  │  inject  │  │  inject  │  │           │
│  │  └──────────┘  └──────────┘  └──────────┘  │           │
│  └─────────────────────────────────────────────┘           │
│                                                             │
│  Pinia Store (跨组件)                                       │
│  Component A ──> Store <── Component B                      │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 4. 数据流设计

### 4.1 单向数据流

```
┌─────────────────────────────────────────────────────────────┐
│                      User Action                            │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                   Component Event                            │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              Composable / Handler                            │
└────────────────────────┬────────────────────────────────────┘
                         │
            ┌────────────┼────────────┐
            │            │            │
            ▼            ▼            ▼
    ┌──────────┐  ┌──────────┐  ┌──────────┐
    │   API    │  │  Store   │  │  Router  │
    │  Call    │  │  Update  │  │  Navigate│
    └──────────┘  └──────────┘  └──────────┘
            │            │            │
            └────────────┼────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                   Reactive Update                            │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                      View Re-render                           │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 表单处理流程

```
┌─────────────────────────────────────────────────────────────┐
│                      表单提交流程                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  User Input ──> v-model ──> formData (ref)                  │
│                                      │                      │
│                                      ▼                      │
│  Validation ──> Rules Check ──> Show Errors                 │
│       │                                                    │
│       ▼                                                    │
│  Submit ──> API Call ──> Response Handling                  │
│                             │                               │
│        ┌────────────────────┼────────────────────┐         │
│        ▼                    ▼                    ▼         │
│   Success              Error                Finally         │
│    │                   │                    │             │
│    ▼                   ▼                    ▼             │
│  Message           Error Message        Clean Up          │
│  Refresh           Keep Form            Reset State        │
│  Close                                                               │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. 性能优化设计

### 5.1 代码分割策略

```typescript
// 路由级代码分割
const routes = [
  {
    path: '/workspace',
    component: () => import('@/views/workspace/index.vue') // 单独打包
  }
];

// 组件级代码分割
const HeavyComponent = defineAsyncComponent(() =>
  import('@/components/HeavyComponent.vue')
);

// 条件加载
const loadDesigner = async () => {
  const [designer, bpmn] = await Promise.all([
    import('@/views/form-design-demo/index.vue'),
    import('bpmn-js')
  ]);
};
```

### 5.2 资源加载优化

```
┌─────────────────────────────────────────────────────────────┐
│                     资源加载策略                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Critical CSS    ──>  内联关键 CSS                           │
│  Vendor JS       ──>  分离第三方库                           │
│  Common Chunk    ──>  提取公共模块                           │
│  Lazy Load       ──>  按需加载组件/路由                       │
│  Prefetch        ──>  预加载可能访问的资源                   │
│  CDN             ──>  大型库使用 CDN (ECharts, Monaco)        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 5.3 缓存策略

```typescript
// HTTP 缓存
axios.defaults.headers.common['Cache-Control'] = 'no-cache';

// 数据缓存 (TanStack Query)
const { data } = useQuery({
  queryKey: ['forms', page],
  queryFn: fetchForms,
  staleTime: 5 * 60 * 1000,  // 5 分钟
  cacheTime: 10 * 60 * 1000  // 10 分钟
});

// 本地存储缓存
import { Cache } from '@/packages/utils/cache';
const cache = new Cache({ prefix: 'udp-' });
cache.set('user:pref', theme);
```

---

## 6. 安全设计

### 6.1 认证流程

```
┌─────────────────────────────────────────────────────────────┐
│                      认证流程                                │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  User ──> Login Form ──> Submit Credentials                 │
│                                  │                          │
│                                  ▼                          │
│                            API Request                      │
│                                  │                          │
│                ┌─────────────────┼─────────────────┐        │
│                ▼                 ▼                 ▼        │
│           Success            Failure            Error        │
│             │                  │                 │          │
│             ▼                  ▼                 ▼          │
│        Store Token        Show Error         Show Error     │
│        Set User           (Wrong Pwd)        (Network)      │
│        Redirect                                                    │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 6.2 权限控制

```typescript
// 路由权限守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore();
  const permissions = userStore.permissions;

  if (to.meta.permission) {
    if (permissions.includes(to.meta.permission)) {
      next();
    } else {
      next('/403');
    }
  } else {
    next();
  }
});

// 指令级权限
v-permission="['form:create']"
v-permission="['process:edit', 'process:delete']"
```

### 6.3 数据加密

```typescript
// 敏感数据加密
import CryptoJS from 'crypto-js';

const SECRET_KEY = 'udp-secret-key';

export const encrypt = (data: string): string => {
  return CryptoJS.AES.encrypt(data, SECRET_KEY).toString();
};

export const decrypt = (ciphertext: string): string => {
  const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
  return bytes.toString(CryptoJS.enc.Utf8);
};
```

---

## 7. 技术选型理由

| 技术 | 选型理由 | 替代方案 |
|------|----------|----------|
| **Vue 3** | 响应式系统优秀，生态完善，学习成本低 | React, Svelte |
| **TypeScript** | 类型安全，IDE 支持，重构友好 | JavaScript, Flow |
| **Vite** | 开发体验好，HMR 快，配置简单 | Webpack, Rollup |
| **Pinia** | Vue 3 官方推荐，API 简洁，TypeScript 友好 | Vuex |
| **Element Plus** | 组件丰富，文档完善，社区活跃 | Naive UI, Ant Design Vue |
| **BPMN.js** | 功能强大，可扩展性好 | LogicFlow, G6 |
| **TailwindCSS** | 原子化 CSS，可定制性强 | Sass/Less, Styled Components |

---

## 8. 部署架构

```
┌─────────────────────────────────────────────────────────────┐
│                      部署架构                                 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────┐       │
│  │                  Nginx / CDN                     │       │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐      │       │
│  │  │  wflow   │  │  admin   │  │  mobile  │      │       │
│  │  │ (SPA)    │  │ (SPA)    │  │ (SPA)    │      │       │
│  │  └──────────┘  └──────────┘  └──────────┘      │       │
│  └─────────────────────────────────────────────────┘       │
│                         │                                   │
│                         ▼                                   │
│  ┌─────────────────────────────────────────────────┐       │
│  │              API Gateway / Backend               │       │
│  └─────────────────────────────────────────────────┘       │
│                         │                                   │
│                         ▼                                   │
│  ┌─────────────────────────────────────────────────┐       │
│  │              Database / Cache                    │       │
│  └─────────────────────────────────────────────────┘       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 9. 架构演进路线

```
Phase 1 (当前)          Phase 2              Phase 3
┌─────────────┐       ┌──────────┐        ┌──────────┐
│  Monorepo   │  ──>  │  组件化   │  ──>   │  微前端   │
│  多应用      │       │  深度解耦  │        │  独立部署  │
└─────────────┘       └──────────┘        └──────────┘
     │                     │                    │
     ▼                     ▼                    ▼
  共享包完善            组件库独立            应用独立
  构建优化              类型完善              部署优化
  测试覆盖              文档完善              监控完善
```

---

**文档版本**: v1.0
**RIPER-5 阶段**: I-INNOVATE 完成 ✅
