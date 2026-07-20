# 自定义图标初始化指南

本文档说明如何在子应用中初始化自定义图标（Iconify），使表格工具栏等组件的图标正常显示。

## 问题背景

在微前端架构（Wujie 无界）中，子应用（如 live-circle）使用了公共组件库的 Table 组件，该组件的工具栏图标使用了自定义的 Iconify 图标集（前缀 `hx-line-built-in`）。如果子应用没有正确初始化这些自定义图标，图标将无法显示。

## 解决方案

### 1. 创建图标 API 接口

在 `src/api/icon/index.ts` 中添加获取图标 JSON 的接口：

```typescript
import type { HxIconifyJson } from './types';

import { requestClient } from '#/api/request';

/**
 * 获取所有图标JSON
 * @returns HxIconifyJson[]
 */
export function getAllIconJson(): Promise<HxIconifyJson[]> {
  return requestClient.post<HxIconifyJson[]>('/api/iconify/getAllJson');
}
```

### 2. 创建类型定义

在 `src/api/icon/types.ts` 中定义图标相关类型：

```typescript
/****** 图标库 ***************************/
export interface HxIconLib {
  id?: string;
  libCode: string;
  typeId?: string;
  libName: string;
  libType?: string;
  libDesc?: string;
  width?: number;
  height?: number;
  createUser?: string;
  createTime?: string;
  updateUser?: string;
  updateTime?: string;
  tenantId?: string;
}

/****** 图标 ***************************/
export interface HxIcon {
  id?: string;
  iconifyName: string;
  body: string;
  svg?: any;
  libCode: string;
  typeId: string;
  createUser?: string;
  createTime?: string;
  updateUser?: string;
  updateTime?: string;
  iconifyJson?: HxIconifyJson;
  overFlag?: number;
  iconifyNames?: string[];
  ids?: string[];
}

export interface HxIconifyJson {
  prefix: string;
  icons: Record<string, HxIconifyJsonIcon>;
  lastModified?: number;
  width?: number;
  height?: number;
}

export interface HxIconifyJsonIcon {
  body: string;
  svg?: string;
  width?: number;
  height?: number;
  attributes?: string;
}

/****** 图标类型 ***************************/
export interface HxIconType {
  id?: string;
  typeName: string;
}
```

### 3. 创建图标初始化工具

在 `src/utils/init-icons.ts` 中实现图标初始化逻辑：

```typescript
import type { HxIconifyJson } from '#/api/icon/types';

import { useIconStore } from '@udp/stores';

import { addCollection } from '@iconify/vue';

import { getAllIconJson } from '#/api/icon';

/**
 * 初始化自定义图标
 */
export async function initCustomIcons() {
  const iconStore = useIconStore();
  const prefixes: { label: string; value: string }[] = [];

  try {
    const res = await getAllIconJson();
    console.log('[init-icons] getAllIconJson 返回:', res);

    res?.forEach((item: HxIconifyJson) => {
      prefixes.push({
        label: item.prefix,
        value: item.prefix,
      });

      if (item.icons) {
        Object.keys(item.icons).forEach((name: string) => {
          const it: any = item.icons[name] || {};
          // 处理 SVG 内容转换为 Iconify body 格式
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
              (item.icons as any)[name] = it;
            } catch (error) {
              console.warn('Failed to parse svg:', error);
            }
          }
          // 处理 attributes 属性
          if ((item.icons as any)[name]?.attributes) {
            try {
              const attrs = JSON.parse((item.icons as any)[name].attributes);
              if (attrs.width) (item.icons as any)[name].width = +attrs.width;
              if (attrs.height) (item.icons as any)[name].height = +attrs.height;
              if (attrs.viewBox) (item.icons as any)[name].viewBox = attrs.viewBox;
            } catch (error) {
              console.warn('Failed to parse attributes:', error);
            }
          }
        });

        // 注册图标集合
        addCollection({
          ...item,
          prefix: item.prefix,
          icons: item.icons as Record<string, any>,
        });
        console.log('[init-icons] 注册图标集:', item.prefix, '图标数量:', Object.keys(item.icons).length);
      }
    });
  } catch (error) {
    console.warn('Failed to init custom icons:', error);
  }

  iconStore.setCustomPrefixes(prefixes);
}
```

### 4. 在路由守卫中调用初始化

在 `src/router/guard.ts` 的 `setupAccessGuard` 函数中，获取用户信息后调用图标初始化：

```typescript
import { initCustomIcons } from '#/utils/init-icons';

function setupAccessGuard(router: Router) {
  router.beforeEach(async (to, from) => {
    // ... 其他守卫逻辑 ...

    // 获取用户信息
    if (!userStore.userInfo) {
      await authStore.fetchUserInfo();
    }
    if (!userStore.accountInfo) {
      await authStore.fetchAccountInfo();
    }

    // 初始化自定义图标
    await initCustomIcons();

    // ... 后续逻辑 ...
  });
}
```

## 关键点说明

### 1. SVG 数据处理

后端返回的图标数据可能包含 `svg` 字段（完整的 SVG 字符串）而非 `body` 字段。需要从 SVG 中提取：

- **body**: SVG 内部内容（去除 `<svg>` 标签）
- **width/height**: 从 SVG 属性或 viewBox 中解析
- **viewBox**: 从 SVG 属性解析

### 2. attributes 属性处理

部分图标可能有 `attributes` 字段（JSON 字符串），需要解析并设置到图标对象上。

### 3. addCollection 参数

```typescript
addCollection({
  prefix: 'hx-line-built-in',  // 图标集前缀
  icons: {
    'settings-line': { body: '<path d="..."/>', width: 24, height: 24 },
    'refresh-line': { body: '<path d="..."/>', width: 24, height: 24 },
    // ...
  },
  width: 24,   // 默认宽度
  height: 24,  // 默认高度
});
```

### 4. 图标使用方式

注册后，组件中可以这样使用图标：

```vue
<template>
  <!-- 使用 Icon 组件 -->
  <Icon name="hx-line-built-in:settings-line" />

  <!-- 在 el-icon 中使用 -->
  <el-icon><Icon name="hx-line-built-in:refresh-line" /></el-icon>
</template>
```

## 常见问题

### Q1: 图标不显示但接口正常返回

**原因**: 可能是 SVG 数据没有正确处理，检查 `body` 字段是否有值。

**解决**: 确保正确处理了 `svg` 字段到 `body` 的转换。

### Q2: 图标显示但尺寸不对

**原因**: width/height/viewBox 没有正确设置。

**解决**: 检查 SVG 解析逻辑，确保尺寸信息正确提取。

### Q3: 在微前端子应用中图标不显示

**原因**: 子应用没有独立初始化图标，依赖了主应用的图标注册。

**解决**: 按照本文档在子应用中添加图标初始化逻辑。

## 文件清单

| 文件路径 | 说明 |
|---------|------|
| `src/api/icon/index.ts` | 图标 API 接口 |
| `src/api/icon/types.ts` | 图标类型定义 |
| `src/utils/init-icons.ts` | 图标初始化工具 |
| `src/router/guard.ts` | 路由守卫（调用初始化） |

## 参考资料

- [Iconify 官方文档](https://iconify.design/docs/)
- [@iconify/vue 使用指南](https://iconify.design/docs/icon-components/vue/)
- [addCollection API](https://iconify.design/docs/icons/custom.html#add-collection)
