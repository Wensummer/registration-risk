# 权限码与菜单数据：存储及传递子应用

## 一、整体数据流

```
后端菜单树 API (getAllMenusApi)
    │
    ├─► 原始菜单数据 ──► accessStore.rawAccessMenus ──► wujie props.menus ──► 子应用 Vuex
    │
    ├─► 权限码提取 ──► accessStore.rawAccessCodes ──► wujie props.permissionCodes ──► 子应用 Vuex
```

---

## 二、主应用存储

### 2.1 核心文件

| 文件 | 职责 |
|------|------|
| `apps/admin/src/router/access.ts` | 提取权限码、存储原始菜单 |
| `packages/stores/src/modules/access.ts` | Pinia store，管理权限码和菜单数据状态 |
| `apps/admin/src/views/wujie-submenu/index.vue` | 微前端宿主，将数据传给子应用 |
| `apps/admin/src/api/login/types.ts` | `MenuResponse` 类型定义 |

### 2.2 后端数据结构

后端菜单树中，按钮类型（`menuType === 2`）的节点携带 `permissionCode` 字段：

```typescript
// apps/admin/src/api/login/types.ts
interface MenuResponse {
  id: string;
  menuName: string;
  menuType?: number;          // 0=分类, 1=菜单, 2=按钮
  permissionCode?: string;    // 按钮权限码，如 "role.add"
  permissionType?: string;    // add / delete / update / query
  visual?: number;            // 0=可见, 1=隐藏
  stopUse?: number;           // 0=启用, 1=停用
  children?: MenuResponse[];
}
```

### 2.3 权限码提取与存储

在 `access.ts` 的 `generateAccess()` 中，获取菜单后立即提取并存储：

```typescript
// apps/admin/src/router/access.ts
const menuRes = await getAllMenusApi(applicationId);

// 1. 存储原始菜单数据（包含隐藏菜单，用于传递给子应用）
accessStore.setRawAccessMenus(applicationId, menuRes);

// 2. 提取当前应用的权限码（递归取 menuType === 2 的 permissionCode）
const currentAppPermissionCodes = setPermissionCode(menuRes);

// 3. 按应用存储权限码（用于传递给对应子应用）
accessStore.setRawAccessCodes(applicationId, currentAppPermissionCodes);
```

`setPermissionCode()` 实现：

```typescript
function setPermissionCode(menus: MenuResponse[]) {
  const permissionCodes: string[] = [];
  const extractPermissionCodes = (menuList: MenuResponse[]) => {
    menuList.forEach((menu) => {
      if (menu.menuType === 2 && menu.permissionCode) {
        permissionCodes.push(menu.permissionCode);
      }
      if (menu.children?.length) {
        extractPermissionCodes(menu.children);
      }
    });
  };
  extractPermissionCodes(menus);
  return permissionCodes;
}
```

### 2.4 Pinia Store 定义

```typescript
// packages/stores/src/modules/access.ts
interface AccessState {
  // 按应用存储的权限码（以 applicationId 为 key，传递给对应子应用）
  rawAccessCodes: Record<string, string[]>;

  // 原始菜单数据（包含隐藏菜单和按钮权限，以 applicationId 为 key）
  rawAccessMenus: Record<string, MenuRecordRaw[]>;
}
```

| 方法 | 用途 |
|------|------|
| `setRawAccessCodes(appId, codes)` | 按应用存储权限码 |
| `getRawAccessCodes(appId)` | 获取指定应用的权限码 |
| `setRawAccessMenus(appId, menus)` | 按应用存储原始菜单 |
| `getRawAccessMenus(appId)` | 获取指定应用的原始菜单 |

---

## 三、主应用传递给子应用

### 3.1 Wujie props 传递

`wujie-submenu/index.vue` 是所有非内置应用的容器组件，通过 WujieVue 的 `props` 将数据传给子应用：

```typescript
// apps/admin/src/views/wujie-submenu/index.vue
const wujieProps = ref({
  jump,         // 路由跳转函数
  routeQuery: {},
  // 当前应用的权限码列表
  permissionCodes: accessStore.getRawAccessCodes(route.meta?.id),
  // 当前应用的原始菜单数据（包含隐藏菜单）
  menus: accessStore.getRawAccessMenus(route.meta?.id) || [],
  // 子应用内部，非详情页面路由切换时，调用此回调通知主应用当前路径，用于菜单高亮同步
  onSubAppRouteChange: undefined,
});
```

传递给 `<WujieVue>` 组件：

```html
<WujieVue :name="appInfo.name" :url="appInfo.url" :props="wujieProps" />
```

### 3.2 路由变化时更新

当路由 query 参数变化时，重新获取并传递最新数据：

```typescript
watch(
  () => route.query,
  (newQuery) => {
    wujieProps.value = {
      jump,
      routeQuery: newQuery,
      permissionCodes: accessStore.getRawAccessCodes(route.meta?.id),
      menus: accessStore.getRawAccessMenus(route.meta?.id) || [],
      // 子应用内部，非详情页面路由切换时，通知主应用当前路径，用于菜单高亮同步
      onSubAppRouteChange: (routeInfo) => {
        accessStore.setSubAppActivePath(routeInfo.to);
      },
    };
  },
  { immediate: true, deep: true },
);
```

---

## 四、子应用存储与使用（以 sjcz-qt 为例）

### 4.1 子应用核心文件

| 文件 | 职责 |
|------|------|
| `src/utils/wujieHelper.js` | 接收主应用 props，存储权限码和菜单到 Vuex |
| `src/store/modules/app.js` | Vuex store，管理 `btnLimitedCodes` |

### 4.2 权限码接收与存储

子应用在 `wujieHelper.js` 的 `initWujieSystem()` 中接收主应用传入的权限码，存入 Vuex：

```javascript
// apps/sjcz-qt/src/utils/wujieHelper.js — initWujieSystem()
const existingCodes = context.$store.state.app?.btnLimitedCodes;
if (!existingCodes || existingCodes.length === 0) {
  if (props.permissionCodes && Array.isArray(props.permissionCodes)) {
    context.$store.commit('app/setBtnLimitedCodes', props.permissionCodes);
  }
}
```

Vuex store 中对应的 state 和 mutation：

```javascript
// apps/sjcz-qt/src/store/modules/app.js
state: {
  btnLimitedCodes: [],  // 按钮权限码列表
},
mutations: {
  setBtnLimitedCodes(state, codes) {
    state.btnLimitedCodes = codes;
  },
}
```

### 4.3 菜单数据接收与存储

子应用同时接收主应用传入的原始菜单数据，平铺后存入 Vuex：

```javascript
// apps/sjcz-qt/src/utils/wujieHelper.js — initWujieSystem()
if (props.menus && Array.isArray(props.menus)) {
  const sjczMenuData = props.menus;
  // 平铺菜单树为一维数组，并添加 name 字段
  const flattenedMenus = flattenMenus(sjczMenuData).map(item => ({
    ...item,
    name: item.menuName
  }));
  // 存储完整菜单
  context.$store.commit('menu/setMenu', flattenedMenus);
  // 提取隐藏菜单（visual=1 且 menuType=1）
  const nonMenuList = flattenedMenus.filter(
    item => item.visual === 1 && item.menuType === 1
  );
  context.$store.commit("app/setNonMenu", nonMenuList);
}
```

### 4.4 子应用权限判断方式

通过 `code` 属性传入权限码，组件内部自动判断是否显示：

```html
<!-- apps/sjcz-qt/src/views/waitTodo/waitTodo.vue -->
<Button code="waitTodo.add" type="primary" @click="jump('newOrder')">
  <svg-icon icon-class="sjdj" />
  事件登记
</Button>
```

---

## 五、数据关系总结

```
getAllMenusApi(appId)
    │
    ├── rawAccessMenus[appId]  ──── 完整原始菜单树 ──► wujie props.menus
    │                                                            │
    │                                                  子应用 flattenMenus() 平铺
    │                                                            │
    │                                              Vuex menu.setMenu / app.setNonMenu
    │
    ├── setPermissionCode()  ──── 提取 menuType=2 的 permissionCode
    │       │
    │       └── rawAccessCodes[appId]  ──► wujie props.permissionCodes
    │                                                    │
    │                                          子应用 Vuex app.setBtnLimitedCodes
    │                                                    │
    │                                       btnLimitedCodes.includes()
```
