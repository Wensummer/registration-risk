# 自定义图标对接指南

本文档说明如何在 UDP Web 项目中对接后端动态自定义图标。前端基于 `@iconify/vue` 运行时，在应用启动时从后端拉取图标集并注册，之后即可在所有组件中使用。

---

## 目录

- [整体流程](#整体流程)
- [1. 后端接口规范](#1-后端接口规范)
- [2. 前端初始化逻辑](#2-前端初始化逻辑)
- [3. 在新项目中接入](#3-在新项目中接入)
- [4. 图标使用方式](#4-图标使用方式)
- [5. 常见问题](#常见问题)

---

## 整体流程

```
应用启动（bootstrap.ts）
  │
  ├── initCustomIcons()
  │     ├── POST /api/iconify/getAllJson  ← 从后端获取所有图标集
  │     ├── 解析 SVG → Iconify body 格式
  │     ├── addCollection()              ← 注册到 @iconify/vue 运行时
  │     └── iconStore.setCustomPrefixes() ← 持久化前缀列表
  │
  └── app.mount() ← 图标已就绪，组件可正常渲染

用户登录成功 → initCustomIcons() ← 再次刷新图标数据
```

图标注册后，通过 `{prefix}:{name}` 格式引用，如：

```
hx-line-built-in:add-line
hx-line-built-in:edit-line
```

---

## 1. 后端接口规范

### 接口地址

```
POST /api/iconify/getAllJson
```

### 返回数据结构

返回一个数组，每个元素代表一个图标集合：

```json
[
  {
    "prefix": "hx-line-built-in",
    "title": "HX 线性图标库",
    "width": 24,
    "height": 24,
    "icons": {
      "add-line": {
        "body": "<path d=\"M11 5v6H5v2h6v6h2v-6h6v-2h-6V5z\"/>",
        "width": 24,
        "height": 24
      },
      "edit-line": {
        "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"><path d=\"M...\"/></svg>"
      }
    }
  }
]
```

### 字段说明

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `prefix` | `string` | 是 | 图标集前缀，全局唯一标识 |
| `title` | `string` | 否 | 图标集显示名称（用于 IconPicker 下拉选项） |
| `width` | `number` | 否 | 图标集默认宽度 |
| `height` | `number` | 否 | 图标集默认高度 |
| `lastModified` | `number` | 否 | 最后修改时间戳 |
| `icons` | `object` | 是 | 图标集合，key 为图标名称 |
| `icons[name].body` | `string` | 二选一 | SVG 内部内容（不含 `<svg>` 标签） |
| `icons[name].svg` | `string` | 二选一 | 完整的 SVG 字符串（前端会自动解析提取 body） |
| `icons[name].width` | `number` | 否 | 单个图标宽度（覆盖集合默认值） |
| `icons[name].height` | `number` | 否 | 单个图标高度（覆盖集合默认值） |
| `icons[name].attributes` | `string` | 否 | JSON 字符串，含 `width`、`height`、`viewBox` |

### body 与 svg 的关系

后端返回图标数据有两种格式，前端均支持：

**格式 A：直接提供 body（推荐，性能更好）**

```json
{
  "add-line": {
    "body": "<path d=\"M11 5v6H5v2h6v6h2v-6h6v-2h-6V5z\"/>",
    "width": 24,
    "height": 24
  }
}
```

**格式 B：提供完整 SVG 字符串（前端自动转换）**

```json
{
  "add-line": {
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"><path d=\"M11 5v6H5v2h6v6h2v-6h6v-2h-6V5z\"/></svg>"
  }
}
```

当同时存在 `body` 和 `svg` 时，优先使用 `body`。

---

## 2. 前端初始化逻辑

初始化逻辑位于 `apps/demo/src/utils/init-icons.ts`，核心步骤：

```
1. 调用 getAllIconJson() 获取所有图标集
2. 遍历每个图标集合：
   ├── 提取 prefix → 生成 { label: title, value: prefix }
   └── 遍历 icons：
       ├── 如果无 body 但有 svg → 正则解析 SVG 字符串，提取 body / width / height / viewBox
       └── 如果有 attributes → 解析 JSON 提取 width / height / viewBox
3. 调用 addCollection() 将整个图标集注册到 @iconify/vue
4. 将前缀列表存入 Pinia Store (useIconStore)，持久化到本地
```

**调用时机：**

| 时机 | 位置 | 目的 |
|------|------|------|
| 应用启动 | `bootstrap.ts`（app.mount 之前） | 确保首次渲染时图标可用 |
| 登录成功 | `store/auth.ts` | 刷新图标数据（后端可能有更新） |

---

## 3. 在新项目中接入

### 第一步：创建 API 接口文件

**`src/api/icon/types.ts`**

```ts
export interface HxIconifyJson {
  prefix: string;
  title?: string;
  icons: Record<string, HxIconifyJsonIcon>;
  lastModified?: number;
  width?: number;
  height?: number;
}

export interface HxIconifyJsonIcon {
  body?: string;
  svg?: string;
  width?: number;
  height?: number;
  attributes?: string;
}
```

**`src/api/icon/index.ts`**

```ts
import type { HxIconifyJson } from './types';
import { requestClient } from '../request';

export function getAllIconJson(): Promise<HxIconifyJson[]> {
  return requestClient.post<HxIconifyJson[]>('/api/iconify/getAllJson');
}
```

### 第二步：创建初始化函数

**`src/utils/init-icons.ts`**

```ts
import { useIconStore } from '@udp/stores';
import { addCollection } from '@iconify/vue';
import { getAllIconJson } from '#/api/icon';

export async function initCustomIcons() {
  const iconStore = useIconStore();
  try {
    const res = await getAllIconJson();
    const prefixes: { label: string; value: string }[] = [];

    res?.forEach((item: any) => {
      prefixes.push({ label: item.title, value: item.prefix });

      if (item.icons) {
        Object.keys(item.icons).forEach((name: string) => {
          const it: any = item.icons[name] || {};

          // 处理 SVG 字符串 → Iconify body 格式
          if (!it.body && it.svg) {
            try {
              const svgStr = String(it.svg);
              const viewBoxMatch = svgStr.match(/viewBox=["']([^"']+)["']/i);
              const widthMatch = svgStr.match(/width=["'](\d+(?:\.\d+)?)["']/i);
              const heightMatch = svgStr.match(/height=["'](\d+(?:\.\d+)?)["']/i);
              const inner = svgStr
                .replace(/^[\s\S]*?<svg[^>]*>/i, '')
                .replace(/<\/svg>\s*$/i, '');
              it.body = inner;
              const w = widthMatch ? +widthMatch[1] : item.width;
              const h = heightMatch ? +heightMatch[1] : item.height;
              if (w) it.width = +w;
              if (h) it.height = +h;
              if (!it.attributes) {
                it.attributes = JSON.stringify({
                  width: w || item.width,
                  height: h || item.height,
                  viewBox: viewBoxMatch
                    ? viewBoxMatch[1]
                    : `0 0 ${w || item.width} ${h || item.height}`,
                });
              }
              item.icons[name] = it;
            } catch (error) {
              console.warn('Failed to parse svg:', error);
            }
          }

          // 处理 attributes JSON 字符串
          if (item.icons[name]?.attributes) {
            try {
              const attrs = JSON.parse(item.icons[name].attributes);
              if (attrs.width) item.icons[name].width = +attrs.width;
              if (attrs.height) item.icons[name].height = +attrs.height;
              if (attrs.viewBox) item.icons[name].viewBox = attrs.viewBox;
            } catch (error) {
              console.warn('Failed to parse attributes:', error);
            }
          }
        });

        // 注册图标集合到 Iconify 运行时
        addCollection({
          ...item,
          prefix: item.prefix,
          icons: item.icons,
        });
      }
    });

    // 持久化前缀列表到 Store
    iconStore.setCustomPrefixes(prefixes);
  } catch (error) {
    console.warn('Failed to init custom icons:', error);
  }
}
```

### 第三步：在应用启动和登录时调用

**`src/bootstrap.ts`**（app.mount 之前）

```ts
const { initCustomIcons } = await import('#/utils/init-icons');
await initCustomIcons().catch((error) => {
  console.warn('Failed to init custom icons:', error);
});
```

**`src/store/auth.ts`**（登录成功后）

```ts
import { initCustomIcons } from '#/utils/init-icons';

async function authLogin() {
  // ...登录逻辑
  await initCustomIcons();
}
```

### 第四步：确保依赖已安装

```bash
pnpm add @iconify/vue

# 如果使用项目内的包
pnpm add @udp/stores @udp-core/icons
```

---

## 4. 图标使用方式

所有自定义图标通过 `{prefix}:{name}` 格式引用。以下展示各组件的用法。

### Icon 组件

```vue
<script setup>
import { Icon } from '@udp/component-ui';
</script>

<template>
  <!-- 基本用法 -->
  <Icon name="hx-line-built-in:add-line" />

  <!-- 自定义大小和颜色 -->
  <Icon name="hx-line-built-in:edit-line" :size="20" color="#409eff" />

  <!-- 可点击（显示手型光标，支持 hover 变色） -->
  <Icon
    name="hx-line-built-in:delete-bin-6-line"
    :clickable="true"
    hover-color="#f56c6c"
    @click="handleDelete"
  />
</template>
```

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `name` | `string` | — | 图标名称，格式 `{prefix}:{name}` |
| `size` | `number \| string` | `16` | 图标大小（px） |
| `color` | `string` | `'currentColor'` | 图标颜色 |
| `hoverColor` | `string` | `''` | 鼠标悬停颜色 |
| `clickable` | `boolean` | `false` | 是否可点击 |

### IconButton 组件

封装了按钮 + 图标，支持通过 `iconType` 快捷使用预定义图标：

```vue
<script setup>
import { IconButton } from '@udp/component-ui';
</script>

<template>
  <IconButton icon-type="add" @click="handleAdd">新增</IconButton>
  <IconButton icon-type="edit" @click="handleEdit">编辑</IconButton>
  <IconButton icon-type="delete" @click="handleDelete">删除</IconButton>

  <!-- 自定义图标名称（优先级高于 iconType） -->
  <IconButton icon="hx-line-built-in:custom-icon" @click="handleClick">自定义</IconButton>

  <!-- 图标在右侧 -->
  <IconButton icon-type="export" icon-position="right">导出</IconButton>
</template>
```

**预定义图标类型映射表：**

| iconType | 对应图标 |
|----------|----------|
| `add` | `hx-line-built-in:add-line` |
| `edit` | `hx-line-built-in:edit-line` |
| `delete` | `hx-line-built-in:delete-bin-6-line` |
| `view` | `hx-line-built-in:eye-line` |
| `page` | `hx-line-built-in:file-text-line` |
| `export` | `hx-line-built-in:logout-box-r-line` |
| `import` | `hx-line-built-in:login-box-line` |
| `search` | `hx-line-built-in:search-line` |
| `refresh` | `hx-line-built-in:refresh-line` |
| `download` | `hx-line-built-in:download-2-line` |
| `upload` | `hx-line-built-in:upload-2-line` |
| `setting` | `hx-line-built-in:settings-4-line` |
| `list` | `hx-line-built-in:list-unordered` |
| `back` | `hx-line-built-in:arrow-left-line` |
| `link` | `hx-line-built-in:link` |
| `unlink` | `hx-line-built-in:link-unlink` |
| `send` | `hx-line-built-in:send-plane-line` |
| `copy` | `hx-line-built-in:file-copy-2-line` |

扩展方式：编辑 `packages/component-ui/src/constant/index.ts` 中的 `IconType` 和 `ICON_TYPE_MAP`。

### IconPicker 图标选择器

提供可视化图标选择界面，自动从 `useIconStore` 读取后端返回的图标集列表：

```vue
<script setup>
import { ref } from 'vue';
import { IconPicker, IconPickerInput } from '@udp/component-ui';

const selectedIcon = ref('');
</script>

<template>
  <!-- 弹窗选择器 -->
  <IconPicker v-model="selectedIcon" />

  <!-- 输入框形式（适用于表单） -->
  <IconPickerInput v-model="selectedIcon" placeholder="请选择图标" />
</template>
```

### 路由 / 菜单图标

在路由 `meta.icon` 中使用：

```ts
{
  path: '/dashboard',
  meta: {
    icon: 'hx-line-built-in:dashboard-line',
  },
}
```

---

## 5. 常见问题

### Q1：图标显示为空白或方块

**原因**：图标未注册或名称错误。

**排查**：
1. 确认 `initCustomIcons()` 已在 `bootstrap.ts` 中调用
2. 检查控制台是否有 `Failed to init custom icons` 警告
3. 确认图标名称格式为 `{prefix}:{name}`
4. 在控制台执行 `listIcons('', 'hx-line-built-in')` 查看已注册图标列表

### Q2：后端新增了图标，前端不显示

**原因**：图标数据在启动时加载，新增后需刷新。

**解决**：刷新页面或重新登录（登录成功后会再次调用 `initCustomIcons()`）。

### Q3：后端新增了图标集，IconPicker 中看不到

**原因**：`useIconStore` 配置了 `persist: true`，旧的前缀列表被缓存。

**解决**：清除浏览器本地存储中的 `core-icon` 键后刷新，或重新登录。

### Q4：SVG 含渐变/动画等复杂样式，解析后丢失

**原因**：`initCustomIcons()` 使用正则提取 SVG body，复杂结构可能解析异常。

**建议**：
1. **优先让后端直接返回 `body` 字段**（跳过前端解析）
2. 如必须传 `svg`，确保 `<svg>` 标签内直接包含图形元素，避免嵌套 `<defs>` 等复杂结构
