# 首页逻辑说明

## 概述

首页（`/home`）是一个独立于所有应用的特殊页面，具有以下特点：
- 不属于任何应用（如运营中心、后台管理等）
- 点击首页时隐藏左侧菜单，全屏展示
- 通过顶部应用导航左侧的"首页"按钮访问
- 不在任何应用的菜单中显示

## 涉及文件

### 1. 路由配置 - `src/router/routes/index.ts`

首页路由定义在 `staticRoutes` 中，位于顶级：

```typescript
const staticRoutes: RouteRecordRaw[] = [
  {
    name: 'Home',
    path: '/home',
    meta: {
      icon: 'hx-fill-built-in:home-5-fill',
      title: '首页',
      affixTab: true,
      order: -1000, // 确保首页在最前面
      hideInMenu: true, // 从菜单中隐藏，使用顶部首页按钮
      hideSidebar: true, // 点击时隐藏左侧菜单
    },
    component: () => import('#/views/home/index.vue'),
  },
  // ... 其他路由
];
```

**关键 meta 属性：**
- `hideInMenu: true` - 首页不在菜单中显示
- `hideSidebar: true` - 进入首页时隐藏侧边栏

### 2. 路由生成 - `src/router/access.ts`

在 `generateAccess` 函数中，首页被特殊处理：

```typescript
if (
  preferences.header.hasSystemNav &&
  accessStore.accessSystemNavs?.length
) {
  // 首页不添加到任何应用的 children 中，保持独立
  const menus = [...syncMenus];
  const newApplications = accessStore.accessSystemNavs.map((item) => {
    return {
      ...item,
      ...(item?.meta?.id === applicationId ? { children: menus } : {}),
    };
  });
  accessStore.setAccessSystemNavs(newApplications);
  // 返回时将首页添加到最前面，但不属于任何应用
  return [...staticRoutes, ...cloneDeep(newApplications)];
}
```

**关键点：**
- `staticRoutes`（包含首页）不添加到任何应用的 `children` 中
- 最终返回路由时，`staticRoutes` 放在最前面，确保首页路由可用

### 3. 布局组件 - `src/layouts/basic.vue`

添加了首页按钮和相关的交互逻辑：

```typescript
// 是否在首页
const isHomePage = computed(() => route.path === '/home');

// 点击首页
const handleHomeClick = () => {
  router.push('/home');
};
```

```html
<!-- 顶部应用菜单左边的首页按钮 -->
<template #menu-prefix>
  <div
    class="flex items-center gap-1 px-3 py-1.5 rounded-md cursor-pointer transition-all duration-200 mr-2 flex-shrink-0"
    :class="
      isHomePage
        ? 'bg-primary/10 text-primary'
        : 'hover:bg-accent text-foreground/80 hover:text-foreground'
    "
    @click="handleHomeClick"
  >
    <Icon name="hx-fill-built-in:home-5-fill" :size="18" />
    <span class="text-sm font-medium">首页</span>
  </div>
</template>
```

### 4. 菜单逻辑 - `packages/effects/layouts/src/basic/menu/use-mixed-menu.ts`

#### 4.1 侧边栏显示控制

```typescript
const sidebarVisible = computed(() => {
  const enableSidebar = preferences.sidebar.enable;
  // 当前路由是否设置了隐藏侧边栏
  const hideSidebar = route.meta?.hideSidebar as boolean;
  if (hideSidebar) {
    return false;
  }
  return enableSidebar;
});
```

当路由的 `meta.hideSidebar` 为 `true` 时，侧边栏不显示。

#### 4.2 侧边菜单计算

```typescript
function calcSideMenus(path: string = route.path) {
  // 首页特殊处理：不关联任何应用，清空侧边菜单
  if (path === '/home') {
    rootMenuPath.value = '';
    splitSideMenus.value = [];
    mixedRootMenuPath.value = '';
    mixExtraMenus.value = [];
    return;
  }

  // ... 其他逻辑
}
```

首页的特殊处理：
- `rootMenuPath` 清空，确保顶部应用导航不高亮任何应用
- `splitSideMenus` 清空，侧边栏无菜单内容

### 5. 布局框架

#### 5.1 header.vue

添加了 `#menu-prefix` slot，允许在菜单前插入自定义内容：

```html
<div class="flex h-full min-w-0 flex-1 items-center">
  <slot name="menu-prefix"></slot>
  <slot name="menu"></slot>
</div>
```

#### 5.2 layout.vue

透传 `#menu-prefix` slot：

```html
<template #menu-prefix>
  <slot name="menu-prefix"></slot>
</template>
```

## 交互流程

1. **用户点击首页按钮**
   - 触发 `handleHomeClick()`
   - 路由跳转到 `/home`

2. **路由变化后**
   - `calcSideMenus('/home')` 被调用
   - 检测到首页路径，清空所有菜单状态
   - `sidebarVisible` 返回 `false`（因为 `hideSidebar: true`）
   - 侧边栏隐藏

3. **顶部导航状态**
   - `rootMenuPath` 为空
   - `appActive` 为空
   - 所有应用都不高亮

4. **点击其他应用时**
   - 正常计算该应用的菜单
   - 显示对应的侧边栏菜单
   - 该应用在顶部导航高亮

## 后续改造注意事项

1. **如需修改首页路径**：
   - 修改 `src/router/routes/index.ts` 中的 `path`
   - 同步修改 `use-mixed-menu.ts` 中 `calcSideMenus` 的判断条件
   - 修改 `basic.vue` 中的 `isHomePage` 判断和 `handleHomeClick` 路由

2. **如需首页显示侧边栏**：
   - 移除路由 `meta` 中的 `hideSidebar: true`
   - 或在 `use-mixed-menu.ts` 中移除 `sidebarVisible` 中的 `hideSidebar` 检查

3. **如需首页关联某个应用**：
   - 修改 `access.ts`，将首页添加到对应应用的 `children` 中
   - 移除 `use-mixed-menu.ts` 中 `calcSideMenus` 的首页特殊处理

4. **如需在其他应用复用此逻辑**：
   - 确保路由配置中包含 `hideInMenu` 和 `hideSidebar` meta
   - 在布局组件中使用 `#menu-prefix` slot 添加首页按钮
   - 确保 `use-mixed-menu.ts` 的逻辑已包含
