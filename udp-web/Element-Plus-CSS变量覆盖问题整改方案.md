# Element Plus CSS 变量覆盖问题整改方案

## 📋 文档信息

| 项目 | 内容 |
|------|------|
| **整改日期** | 2026-04-09 |
| **项目名称** | UDP 翼构统一开发平台 |
| **项目版本** | 8.1.0 |
| **整改负责人** | Claude Code |
| **整改类型** | 样式覆盖问题修复 |

---

## 一、问题背景

### 1.1 问题描述

项目内部使用 Element Plus UI 组件库，并重新定义了 Element Plus 的 CSS 变量以匹配 UCD 翼构统一设计规范。但在**部署到生产环境后**，自定义的 CSS 变量被 Element Plus 原生变量覆盖，导致设计规范无法生效。

### 1.2 影响范围

- **影响组件**：所有使用 Element Plus 的组件
- **影响环境**：生产环境（开发环境正常）
- **影响表现**：颜色、圆角、字体大小等设计令牌恢复为 Element Plus 默认值

### 1.3 预期效果 vs 实际效果

| 设计项 | 预期值（UCD规范） | 实际值（Element Plus默认） |
|--------|------------------|---------------------------|
| 主色调 | `hsl(217 86% 54%)` 蓝色 | `#409eff` 蓝色 |
| 成功色 | `hsl(156 84% 42%)` 绿色 | `#67c23a` 绿色 |
| 警告色 | `hsl(21 96% 64%)` 橙色 | `#e6a23c` 橙色 |
| 危险色 | `hsl(9 100% 65%)` 红色 | `#f56c6c` 红色 |
| 圆角 | `6px` | `4px` |
| 字体大小 | `14px` | `14px` |

---

## 二、根因分析

### 2.1 样式加载顺序问题

**当前样式加载链路**：

```
bootstrap.ts
    ↓
import '@udp/styles'  // 包含自定义 :root 变量
    ↓
import 'element-plus/theme-chalk/el-overlay.css'
    ↓
ElementPlusResolver (运行时按需导入组件样式)
    ↓
Element Plus 原生 :root 变量覆盖自定义变量 ❌
```

### 2.2 核心问题定位

**问题点 1：Vite 构建时 CSS 合并顺序**

```
开发环境：
自定义样式 (后加载) → 覆盖 → Element Plus 样式 ✅

生产环境：
Element Plus 按需导入样式 (后加载) → 覆盖 → 自定义样式 ❌
```

**问题点 2：CSS 变量优先级不足**

```scss
// 当前代码（无优先级保护）
:root {
  --el-color-primary: hsl(var(--primary));  // 会被覆盖
}
```

**问题点 3：样式导入方式不匹配**

```typescript
// vite.config.mts
Components({
  resolvers: [ElementPlusResolver()],  // 默认使用 css，无法在 SCSS 层面覆盖
})
```

### 2.3 问题流程图

```
┌─────────────────────────────────────────────────────────────┐
│                       构建流程                               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. @udp/styles 引入                                         │
│     ├─ @udp-core/design (设计令牌)                          │
│     └─ ele/index.scss (:root 自定义变量)                    │
│                                                             │
│  2. ElementPlusResolver 按需导入                             │
│     └─ 组件样式 (element-plus/es/components/*/style/css)    │
│                                                             │
│  3. Vite CSS 合并                                           │
│     └─ 按需导入的样式排在自定义变量之后 ❌                   │
│                                                             │
│  4. CSS 变量解析顺序                                        │
│     └─ 后加载的 Element Plus 变量覆盖自定义变量 ❌           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 三、整改方案

### 3.1 方案概述

采用 **"SCSS 变量覆盖 + CSS 优先级保护"** 的双重保障方案：

1. **修改样式导入方式**：从 `css` 改为 `scss`，支持 SCSS 变量覆盖
2. **添加 SCSS 层面变量覆盖**：在引入 Element Plus 之前覆盖其 SCSS 变量
3. **添加 CSS 优先级保护**：在 `:root` 变量后添加 `!important`
4. **修正导出配置**：确保 SCSS 文件正确导出

### 3.2 技术方案对比

| 方案 | 优点 | 缺点 | 选择 |
|------|------|------|------|
| 方案1：仅添加 !important | 简单快速 | 治标不治本，后续维护困难 | ❌ |
| 方案2：仅改为 SCSS 导入 | 从源头解决 | 需要配置 SCSS 编译 | ⚠️ |
| **方案3：SCSS + !important** | **双重保障，彻底解决** | **需要修改多个文件** | ✅ |

### 3.3 整改架构图

```
┌─────────────────────────────────────────────────────────────┐
│                   整改后的样式加载链路                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. vite.config.mts 配置                                    │
│     └─ ElementPlusResolver({ importStyle: 'sass' })         │
│                                                             │
│  2. @udp/styles 引入                                         │
│     ├─ @udp-core/design (设计令牌)                          │
│     └─ ele/index.scss                                       │
│        ├─ SCSS 变量覆盖 (新增) ✅                            │
│        ├─ Element Plus 样式引入                              │
│        └─ :root CSS 变量 + !important (增强) ✅              │
│                                                             │
│  3. ElementPlusResolver 按需导入                             │
│     └─ 组件样式 (使用 scss，继承变量覆盖) ✅                 │
│                                                             │
│  4. 最终 CSS 输出                                           │
│     └─ 自定义变量优先，Element Plus 继承自定义值 ✅           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 四、详细代码整改记录

### 4.1 文件修改清单

| 序号 | 文件路径 | 修改类型 | 风险等级 |
|------|----------|----------|----------|
| 1 | `apps/admin/vite.config.mts` | 配置修改 | 低 |
| 2 | `packages/styles/src/ele/index.scss` | 核心修改 | 中 |
| 3 | `packages/styles/package.json` | 配置修正 | 低 |

---

### 4.2 详细修改内容

#### 修改 #1：apps/admin/vite.config.mts

**文件路径**：`D:/zdhx/work/udp-foundation/udp-web/apps/admin/vite.config.mts`

**修改位置**：第 45-51 行（plugins 配置）

**修改前**：
```typescript
plugins: [
  AutoImport({
    resolvers: [ElementPlusResolver()],
  }),
  Components({
    resolvers: [ElementPlusResolver()],
  }),
  codeInspectorPlugin({
    bundler: 'vite',
  }),
],
```

**修改后**：
```typescript
plugins: [
  AutoImport({
    resolvers: [ElementPlusResolver()],
  }),
  Components({
    // 使用 SCSS 样式导入，确保可以通过 SCSS 变量覆盖 Element Plus 主题
    resolvers: [ElementPlusResolver({ importStyle: 'sass' })],
  }),
  codeInspectorPlugin({
    bundler: 'vite',
  }),
],
```

**修改说明**：
- 在 `ElementPlusResolver` 中添加 `{ importStyle: 'sass' }` 配置
- 这样按需导入时会使用 SCSS 样式而非编译后的 CSS
- SCSS 样式可以继承我们在上层定义的 SCSS 变量覆盖

---

#### 修改 #2：apps/admin/vite.config.mts (optimizeDeps)

**文件路径**：`D:/zdhx/work/udp-foundation/udp-web/apps/admin/vite.config.mts`

**修改位置**：第 36-43 行（optimizeDeps 配置）

**修改前**：
```typescript
optimizeDeps: {
  exclude: ['jiti'],
  include: [
    'element-plus/es/components/tabs/style/css',
    'element-plus/es/components/breadcrumb/style/css',
    'element-plus/es/components/breadcrumb-item/style/css',
  ],
},
```

**修改后**：
```typescript
optimizeDeps: {
  exclude: ['jiti'],
  include: [
    // 改为使用 SCSS 样式，以便通过 SCSS 变量覆盖
    'element-plus/es/components/tabs/style/scss',
    'element-plus/es/components/breadcrumb/style/scss',
    'element-plus/es/components/breadcrumb-item/style/scss',
  ],
},
```

**修改说明**：
- 将预优化的样式路径从 `/style/css` 改为 `/style/scss`
- 确保 Vite 预构建时也使用 SCSS 版本

---

#### 修改 #3：packages/styles/src/ele/index.scss（核心修改）

**文件路径**：`D:/zdhx/work/udp-foundation/udp-web/packages/styles/src/ele/index.scss`

**修改位置**：文件开头（第 1-18 行）

**修改前**：
```scss
// Element Plus 样式引入
@use 'element-plus/theme-chalk/src/index.scss';
@use 'element-plus/theme-chalk/src/var.scss';

// UDP 设计令牌和变量覆盖（必须在 Element Plus 之后）
//@use '../../../@core/base/design/src/index.ts';

// UDP Element Plus 变量覆盖
// @use './variables.scss';

// UDP Element Plus 组件样式覆盖
@use './element-plus/index.scss' as el-override;
```

**修改后**：
```scss
// ============================================
// 重要：在引入 Element Plus 之前先定义 SCSS 变量覆盖
// ============================================
@use 'element-plus/theme-chalk/src/common/var.scss' as (
  $colors: (
    'primary': (
      'base': #2563eb,
    ),
    'success': (
      'base': #10b981,
    ),
    'warning': (
      'base': #f59e0b,
    ),
    'danger': (
      'base': #ef4444,
    ),
    'error': (
      'base': #ef4444,
    ),
    'info': (
      'base': #6b7280,
    ),
  ),
  $font-size: (
    'extra-large': 20px,
    'large': 16px,
    'medium': 14px,
    'small': 12px,
    'extra-small': 11px,
  ),
  $border-radius: (
    'base': 6px,
    'small': 4px,
    'large': 8px,
    'round': 20px,
    'circle': 100%,
  ),
) with (
  $colors: (
    'primary': (
      'base': hsl(217 86% 54%),
    ),
    'success': (
      'base': hsl(156 84% 42%),
    ),
    'warning': (
      'base': hsl(21 96% 64%),
    ),
    'danger': (
      'base': hsl(9 100% 65%),
    ),
    'error': (
      'base': hsl(9 100% 65%),
    ),
    'info': (
      'base': hsl(0 0% 60%),
    ),
  ),
);

// Element Plus 样式引入
@use 'element-plus/theme-chalk/src/index.scss';
@use 'element-plus/theme-chalk/src/var.scss';

// UDP 设计令牌和变量覆盖（必须在 Element Plus 之后）
//@use '../../../@core/base/design/src/index.ts';

// UDP Element Plus 变量覆盖
// @use './variables.scss';

// UDP Element Plus 组件样式覆盖
@use './element-plus/index.scss' as el-override;
```

**修改说明**：
- 新增 `@use 'element-plus/theme-chalk/src/common/var.scss'` 配置
- 使用 `with` 子句覆盖 Element Plus 的 SCSS 变量
- 颜色值使用 HSL 格式，匹配项目设计令牌
- 在引入 Element Plus 主样式之前完成变量覆盖

---

#### 修改 #4：packages/styles/src/ele/index.scss（:root 变量增强）

**文件路径**：`D:/zdhx/work/udp-foundation/udp-web/packages/styles/src/ele/index.scss`

**修改位置**：第 19-112 行（:root 变量定义）

**修改前**（示例）：
```scss
:root {
  // 文字
  --el-text-color-primary: hsl(var(--foreground)/1);
  --el-text-color-regular: hsl(var(--foreground-regular)/1);
  // ... 其他变量

  // Primary 颜色
  --el-color-primary: hsl(var(--primary));
  --el-color-primary-dark-2: hsl(var(--primary-active));
  // ... 其他变量
}
```

**修改后**（示例）：
```scss
// ============================================
// CSS 变量覆盖 - 使用 !important 确保优先级
// 这些变量会覆盖 Element Plus 的默认变量值
// ============================================
:root {
  // 文字
  --el-text-color-primary: hsl(var(--foreground)/1) !important;
  --el-text-color-regular: hsl(var(--foreground-regular)/1) !important;
  // ... 其他变量

  // Primary 颜色
  --el-color-primary: hsl(var(--primary)) !important;
  --el-color-primary-dark-2: hsl(var(--primary-active)) !important;
  // ... 其他变量
}
```

**完整修改列表**：
- 所有 `--el-*` CSS 变量（约 50+ 个）均添加 `!important`
- 保持变量值和顺序不变
- 添加注释说明用途

---

#### 修改 #5：packages/styles/package.json

**文件路径**：`D:/zdhx/work/udp-foundation/udp-web/packages/styles/package.json`

**修改位置**：第 13-30 行（exports 配置）

**修改前**：
```json
"exports": {
  ".": {
    "types": "./src/index.ts",
    "default": "./src/index.ts"
  },
  "./antd": {
    "default": "./src/antd/index.css"
  },
  "./ele": {
    "default": "./src/ele/index.css"
  },
  "./naive": {
    "default": "./src/naive/index.css"
  },
  "./global": {
    "default": "./src/global/index.scss"
  }
}
```

**修改后**：
```json
"exports": {
  ".": {
    "types": "./src/index.ts",
    "default": "./src/index.ts"
  },
  "./antd": {
    "default": "./src/antd/index.css"
  },
  "./ele": {
    "default": "./src/ele/index.scss"
  },
  "./naive": {
    "default": "./src/naive/index.css"
  },
  "./global": {
    "default": "./src/global/index.scss"
  }
}
```

**修改说明**：
- 将 `"./ele"` 的导出路径从 `index.css` 修正为 `index.scss`
- 确保外部引用时使用 SCSS 文件

---

## 五、验证方案

### 5.1 本地验证步骤

```bash
# 1. 清理缓存
pnpm clean

# 2. 重新安装依赖
pnpm install

# 3. 开发环境验证
pnpm run dev:admin
```

**验证点**：
- [ ] 开发服务器正常启动
- [ ] 页面样式正常显示
- [ ] 控制台无 SCSS 编译错误

### 5.2 生产构建验证

```bash
# 1. 生产构建
pnpm run build:admin

# 2. 本地预览构建结果
pnpm run preview --filter=@udp/admin
```

**验证点**：
- [ ] 构建成功无错误
- [ ] 构建产物大小合理
- [ ] 预览页面样式正确

### 5.3 CSS 变量验证

**浏览器开发者工具检查**：

1. 打开浏览器开发者工具（F12）
2. 选择任意 Element Plus 组件
3. 查看 Styles 面板中的 CSS 变量

**预期结果**：

```css
/* 应该显示自定义值 */
:root {
  --el-color-primary: hsl(217 86% 54%) !important;
  --el-color-success: hsl(156 84% 42%) !important;
  --el-color-warning: hsl(21 96% 64%) !important;
  --el-color-danger: hsl(9 100% 65%) !important;
  --el-border-radius-base: 6px !important;
}

/* 而不是 Element Plus 默认值 */
:root {
  --el-color-primary: #409eff; /* ❌ 错误 */
}
```

### 5.4 视觉回归测试

| 组件 | 检查项 | 预期结果 |
|------|--------|----------|
| Button | 主色调 | UCD 蓝色 (hsl(217 86% 54%)) |
| Input | 边框圆角 | 6px |
| Checkbox | 选中颜色 | UCD 蓝色 |
| Radio | 选中颜色 | UCD 蓝色 |
| Switch | 开启颜色 | UCD 蓝色 |
| Table | 边框样式 | 符合设计规范 |

---

## 六、风险评估与回滚方案

### 6.1 风险评估

| 风险项 | 风险等级 | 影响范围 | 缓解措施 |
|--------|----------|----------|----------|
| SCSS 编译失败 | 中 | 构建过程 | 确保 sass 依赖已安装 |
| 样式加载异常 | 低 | 页面显示 | 保留 CSS 备份方案 |
| 性能影响 | 低 | 构建时间 | 可接受（+5-10秒） |

### 6.2 回滚方案

**如果整改后出现问题，执行以下回滚**：

```bash
# 方法1：Git 回滚
git checkout HEAD~1 -- apps/admin/vite.config.mts
git checkout HEAD~1 -- packages/styles/src/ele/index.scss
git checkout HEAD~1 -- packages/styles/package.json

# 方法2：手动恢复
# 撤销 vite.config.mts 中的 { importStyle: 'sass' }
# 撤销 ele/index.scss 中的 SCSS 变量覆盖
# 撤销 !important 添加
```

---

## 七、后续优化建议

### 7.1 短期优化（1-2周）

1. **统一颜色管理**
   - 建议创建单一的颜色配置文件
   - Element Plus SCSS 变量与设计令牌使用同一数据源

2. **添加构建检查**
   - 在 CI/CD 中添加 CSS 变量验证脚本
   - 自动检测变量是否被正确覆盖

### 7.2 长期优化（1-3个月）

1. **考虑替换 Element Plus**
   - 评估是否完全自定义组件库
   - 或迁移到更灵活的 UI 框架

2. **设计令牌系统升级**
   - 使用 Style Dictionary 或类似工具
   - 实现设计到代码的自动化同步

---

## 八、附录

### 8.1 相关文档

- [Element Plus 主题定制文档](https://element-plus.org/zh-CN/guide/theming.html)
- [SCSS 变量覆盖官方文档](https://sass-lang.com/documentation/at-rules/use#with)
- [UCD 翼构统一设计规范 v2.0](./设计规范整改方案计划书.md)

### 8.2 变量映射表

| UCD 设计令牌 | Element Plus 变量 | 默认值 | 自定义值 |
|-------------|------------------|--------|----------|
| `--primary` | `--el-color-primary` | #409eff | hsl(217 86% 54%) |
| `--success` | `--el-color-success` | #67c23a | hsl(156 84% 42%) |
| `--warning` | `--el-color-warning` | #e6a23c | hsl(21 96% 64%) |
| `--destructive` | `--el-color-danger` | #f56c6c | hsl(9 100% 65%) |
| `--radius` | `--el-border-radius-base` | 4px | 6px |

### 8.3 联系人

| 角色 | 姓名 | 联系方式 |
|------|------|----------|
| 前端负责人 | - | - |
| UI 设计师 | - | - |
| DevOps | - | - |

---

## 九、审批记录

| 审批人 | 角色 | 审批意见 | 日期 |
|--------|------|----------|------|
| | 前端负责人 | | |
| | 技术负责人 | | |
| | 项目经理 | | |

---

**文档结束**
