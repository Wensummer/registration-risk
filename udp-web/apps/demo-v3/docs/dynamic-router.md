# 动态路由实现文档

## 概述

本项目作为**无界微前端的子应用**运行，路由配置由主应用通过 wujie props 传递菜单数据，前端根据菜单数据动态生成路由并注册到 Vue Router 中。所有登录认证由主应用处理，子应用仅负责菜单加载和路由渲染。

## 架构设计

### 核心文件结构

```
src/
├── router/
│   ├── index.ts          # 路由实例创建
│   ├── guard.ts          # 路由守卫（核心逻辑）
│   ├── access.ts         # 菜单转路由
│   └── routes/
│       ├── index.ts      # 静态路由定义
│       └── core.ts       # 核心路由（Root、404）
├── api/account/
│   ├── index.ts          # 账号相关 API（含 getAllMenusApi）
│   └── types.ts          # 类型定义（含 MenuResponse）
├── store/
│   └── auth.ts          # 用户信息获取（fetchUserInfo / fetchAccountInfo）
├── layouts/
│   ├── basic.vue         # 基础布局
│   ├── wujie-layout.vue  # 无界简化布局
│   └── index.ts          # 布局导出
└── utils/
    └── wujieHelper.ts    # 无界工具（菜单缓存、环境检测、路由通知）
```

### 流程图

```
┌─────────────────────────────────────────────────────────────────┐
│                        路由初始化流程                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. bootstrap.ts: setupWujieIntegration()                       │
│     → 缓存主应用传入的 menus 到 cachedWujieMenus               │
│     → 合并主应用传入的 permissionCodes                          │
│         ↓                                                       │
│  2. app.use(router) 注册路由                                     │
│     → 初始导航到 /                                                │
│         ↓                                                       │
│  3. beforeEach 拦截                                              │
│         ↓                                                       │
│  ┌───────────────────────────────────┐                          │
│  │ 是否为核心路由（Root、404）？       │                          │
│  └───────────────────────────────────┘                          │
│         │ 是                    │ 否                            │
│         ↓                       ↓                               │
│      直接放行           ┌─────────────────────┐                  │
│                         │ 路由是否已加载？      │                  │
│                         └─────────────────────┘                  │
│                              │ 是            │ 否                │
│                              ↓               ↓                   │
│                           直接放行    加载动态路由                  │
│                                              ↓                   │
│                                    获取用户信息                    │
│                                              ↓                   │
│                              从 wujie props 获取菜单              │
│                                              ↓                   │
│                              转换为路由配置                  │
│                         (添加 VITE_APP_CODE 前缀)          │
│                                              ↓                   │
│                              动态注册到 Root.children         │
│                                              ↓                   │
│                              重定向到目标页                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## 核心实现

### 1. 路由实例创建

**文件**: [src/router/index.ts](src/router/index.ts)

```typescript
const router = createRouter({
  history: import.meta.env.VITE_ROUTER_HISTORY === 'hash'
    ? createWebHashHistory(import.meta.env.VITE_BASE)
    : createWebHistory(import.meta.env.VITE_BASE),
  routes,
  scrollBehavior,
});

createRouterGuard(router);
```

### 2. 路由守卫

**文件**: [src/router/guard.ts](src/router/guard.ts)

#### 2.1 权限守卫（核心逻辑）

```typescript
function setupAccessGuard(router: Router) {
  // 模块级变量，避免与主应用 store 状态冲突
  let subAppRoutesLoaded = false;

  router.beforeEach(async (to, from) => {
    // 1. 核心路由直接放行（Root、FallbackNotFound）
    if (coreRouteNames.includes(to.name as string)) {
      return true;
    }

    // 2. 路由已加载则直接放行
    if (subAppRoutesLoaded) {
      return true;
    }

    // 3. 获取用户信息
    if (!userStore.userInfo) {
      await authStore.fetchUserInfo();
    }
    if (!userStore.accountInfo) {
      await authStore.fetchAccountInfo();
    }

    // 4. 生成动态路由（菜单从 wujie props 获取）
    const { accessibleMenus, accessibleRoutes } = await generateAccess({
      router,
      routes: accessRoutes,
    });

    // 5. 存储菜单和路由
    accessStore.setAccessMenus(accessibleMenus);
    accessStore.setAccessRoutes(accessibleRoutes);
    accessStore.setIsAccessChecked(true);

    // 6. 重定向到目标路由
    // decodedPath 与 to.fullPath 相同时 return true 避免无限重定向
    if (decodedPath === to.fullPath || decodedPath === to.path) {
      return true;
    }
    return { path: decodedPath, replace: true };
  });
}
```

### 3. 菜单转路由

**文件**: [src/router/access.ts](src/router/access.ts)

#### 3.1 菜单获取

菜单数据直接从主应用 wujie props 缓存中获取，不调用后端 API：

```typescript
// api/account/index.ts
export async function getAllMenusApi(_applicationId: string = '1') {
  const menus = getWujieMenus(); // 从 wujieHelper 缓存取
  if (menus) {
    return menus as MenuResponse[];
  }
  console.error('[api] 未获取到主应用菜单数据');
  return [];
}
```

#### 3.2 菜单转路由（menuToRoute）

```typescript
function menuToRoute({ menu, parent }) {
  const appCode = import.meta.env.VITE_APP_CODE || '';

  // 路由路径：直接用环境变量 VITE_APP_CODE 添加前缀
  let path: string;
  if (menu.url?.startsWith('http')) {
    path = `/${menu.id}`;
  } else if (appCode && isWujieMode()) {
    // 无界模式：添加 appCode 前缀（如 /live-circle/wgyManage）
    path = menu.url
      ? `/${appCode}${menu.url}`
      : `/${appCode}/${menu.id}`;
  } else {
    path = menu.url || `/${menu.id}`;
  }

  const route = {
    path,
    name: menu.menuName,
    component: getComponentPath(menu),
    meta: {
      title: menu.menuName,
      icon: menu.icon,
      isGroup: menu.menuType === 0,
      hideInMenu: menu.visual === 1,
      ignoreAccess: menu.stopUse === 1,
      menuLevel: calculateMenuLevel(menu, parent),
    },
  };

  // 递归处理子菜单
  if (hasChildren) {
    route.children = formatMenu(menu.children || [], undefined, route);
  }
  return route;
}
```

### 4. 路由注册机制

**文件**: `packages/effects/access/src/accessible.ts`

`generateAccessible` 将动态路由注入到 Root 的 children 中：

```typescript
// 1. 找到 Root 路由
const root = router.getRoutes().find((item) => item.path === '/');

// 2. 将动态路由 push 到 root.children
accessibleRoutes.forEach((route) => {
  if (route.children && route.children.length > 0) {
    delete route.component; // 防止多层布局嵌套
  }
  root.children?.push(route);
});

// 3. 重新注册 Root 使子路由生效
router.removeRoute(root.name);
router.addRoute(root);
```

### 5. 类型定义

**文件**: [src/api/account/types.ts](src/api/account/types.ts)

```typescript
interface MenuResponse {
  id: string;
  menuName: string;
  icon?: string;
  url?: string;
  target?: string;           // 打开方式：新窗口、IFRAME
  parentId?: string;
  menuType?: number;         // 0: 分组, 1: 菜单, 2: 按钮/权限
  permissionCode?: string;   // 权限码
  orderBy?: number;
  visual?: number;           // 1: 隐藏
  stopUse?: number;          // 1: 停用
  children?: MenuResponse[];
  component?: string;        // 组件路径
}
```

## 路由分类

### 静态路由

**文件**: [src/router/routes/core.ts](src/router/routes/core.ts)

| 路由名称 | 路径 | 说明 |
|---------|------|------|
| Root | `/` | 根路由，动态路由注入到其 children |
| FallbackNotFound | `/:path(.*)*` | 404 页面 |

### 动态路由

由主应用通过 wujie props 传递菜单数据，子应用转换为路由后注册：

1. **分组菜单** (`menuType = 0`)：仅作为菜单分组
2. **页面菜单** (`menuType = 1`)：对应实际页面组件
3. **按钮权限** (`menuType = 2`)：用于按钮级别的权限控制

## 无界微前端适配

### 菜单数据传递

```
主应用 wujie 配置
  ↓
props.menus → wujieHelper.ts 缓存到 cachedWujieMenus
  ↓
guard.ts 触发 → getAllMenusApi() → getWujieMenus() → 返回菜单数据
  ↓
formatMenu() → menuToRoute() → 生成带 appCode 前缀的路由
  ↓
generateAccessible() → 注册到 Root.children
```

### 路由前缀处理

路由前缀直接使用环境变量 `VITE_APP_CODE`，无需从 API 获取：

| 模式 | 路由示例 | 说明 |
|------|---------|------|
| 无界模式 | `/live-circle/wgyManage` | 添加 `VITE_APP_CODE` 前缀 |
| 独立运行 | `/wgyManage` | 不带前缀 |

### 布局切换

```typescript
// 根据运行模式选择布局
const BasicLayout = () => import('#/layouts/basic.vue');        // 完整布局
const WujieLayout = () => import('#/layouts/wujie-layout.vue'); // 简化布局（仅内容）

{
  component: isWujieMode() ? WujieLayout : BasicLayout,
  path: '/',
}
```

### 路由变化通知

子应用路由变化时通知主应用更新菜单高亮：

```typescript
// wujieHelper.ts
router.afterEach((to) => {
  if (props.onSubAppRouteChange) {
    props.onSubAppRouteChange({ to: to.path });
  }
});

// 主应用通过 bus 通知子应用切换路由
wujieBus.$on('route-change', ({ appCode, path }) => {
  router.push(`/${appCode}${path}`);
});
```

## 配置项

### 环境变量

```env
# 应用代码（用于路由前缀，必须与主应用配置一致）
VITE_APP_CODE=live-circle

# 路由模式
VITE_ROUTER_HISTORY=hash

# 基础路径
VITE_BASE=/
```

| 变量 | 必填 | 说明 |
|------|------|------|
| `VITE_APP_CODE` | 是 | 应用代码，用于路由前缀和主应用通信 |

## 权限控制

### 权限码来源

权限码通过两个渠道合并：

1. **主应用 props 传入** (`permissionCodes`) — 在 `setupWujieIntegration` 中合并
2. **菜单数据提取** (`menuType = 2` 的 `permissionCode`) — 在 `generateAccess` 中收集

### 权限使用

```vue
<template>
  <button v-if="hasAccess('user:add')">添加用户</button>
</template>
```

## 常见问题

### 1. 子应用路由 404

**原因**: 动态路由未加载或路由前缀不匹配

**排查**:
1. 检查控制台是否有 `[api] 使用主应用传入的菜单数据` 日志
2. 确认 `VITE_APP_CODE` 与主应用配置一致
3. 确认主应用 props 中 `menus` 数据已传入

### 2. 路由重复加载

**解决**: 使用模块级变量 `subAppRoutesLoaded` 控制加载状态

### 3. 首次访问白屏

**解决**: 守卫中加载完动态路由后重定向到目标路径

## 相关文件

- [src/router/index.ts](src/router/index.ts) - 路由实例
- [src/router/guard.ts](src/router/guard.ts) - 路由守卫
- [src/router/access.ts](src/router/access.ts) - 菜单转路由
- [src/router/routes/core.ts](src/router/routes/core.ts) - 核心路由
- [src/router/routes/index.ts](src/router/routes/index.ts) - 静态路由定义
- [src/api/account/index.ts](src/api/account/index.ts) - 账号 API（含 getAllMenusApi）
- [src/api/account/types.ts](src/api/account/types.ts) - 类型定义（含 MenuResponse）
- [src/store/auth.ts](src/store/auth.ts) - 用户信息获取
- [src/utils/wujieHelper.ts](src/utils/wujieHelper.ts) - 无界工具
- [src/bootstrap.ts](src/bootstrap.ts) - 应用启动入口
