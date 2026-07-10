# UDP UI Design Tokens

> 翼构统一设计规范 26年3月 - 设计 Token 定义

## 📋 目录

- [颜色系统](#颜色系统)
- [字体系统](#字体系统)
- [间距系统](#间距系统)
- [圆角系统](#圆角系统)
- [阴影系统](#阴影系统)
- [动画系统](#动画系统)

---

## 颜色系统

### 品牌色 (Brand Colors)

| Token | 值 | 用途 | 示例 |
|-------|-----|------|------|
| `--color-primary` | `#2270EF` | 主要品牌色 | 主按钮、链接、选中状态 |
| `--color-primary-hover` | `#41DDFF` | 主色悬停 | 按钮悬停 |
| `--color-primary-active` | `#282697` | 主色激活 | 按钮按下 |
| `--color-primary-light` | `#EDF4FE` | 主色浅色 | 主色背景、标签 |
| `--color-primary-lighter` | `#F2F5FB` | 主色极浅 | 禁用背景 |

### 功能色 (Functional Colors)

| Token | 值 | 用途 |
|-------|-----|------|
| `--color-success` | `#11C67E` | 成功状态 |
| `--color-success-hover` | `#0DA86B` | 成功悬停 |
| `--color-success-light` | `#ECFAF5` | 成功浅色背景 |
| `--color-warning` | `#FB8A4B` | 警告状态 |
| `--color-warning-hover` | `#E57A3E` | 警告悬停 |
| `--color-warning-light` | `#FFF6F1` | 警告浅色背景 |
| `--color-error` | `#FF674D` | 错误/危险状态 |
| `--color-error-hover` | `#E5553D` | 错误悬停 |
| `--color-error-light` | `#FFF3F1` | 错误浅色背景 |
| `--color-info` | `#41DDFF` | 信息状态 |
| `--color-info-hover` | `#2BC9F0` | 信息悬停 |
| `--color-info-light` | `#E6F7FD` | 信息浅色背景 |

### 中性色 (Neutral Colors)

#### 文字颜色

| Token | 值 | 用途 | 对比度 |
|-------|-----|------|--------|
| `--color-text-primary` | `#1A1A1A` | 主要文字 | 16.1:1 |
| `--color-text-secondary` | `#666666` | 次要文字 | 7.0:1 |
| `--color-text-tertiary` | `#999999` | 辅助文字 | 4.6:1 |
| `--color-text-quaternary` | `#BDBDBD` | 占位符文字 | 2.8:1 |
| `--color-text-disabled` | `#D9D9D9` | 禁用文字 | - |

#### 背景颜色

| Token | 值 | 用途 |
|-------|-----|------|
| `--color-bg-primary` | `#FFFFFF` | 主要背景 |
| `--color-bg-secondary` | `#F6F6F6` | 次要背景 |
| `--color-bg-tertiary` | `#EEEEEE` | 三级背景 |
| `--color-bg-disabled` | `#F3F3F3` | 禁用背景 |

#### 边框颜色

| Token | 值 | 用途 |
|-------|-----|------|
| `--color-border-primary` | `#D9D9D9` | 主要边框 |
| `--color-border-secondary` | `#EEEEEE` | 次要边框 |
| `--color-border-tertiary` | `#F6F6F6` | 三级边框 |
| `--color-border-disabled` | `#F3F3F3` | 禁用边框 |

---

## 字体系统

### 字体家族 (Font Family)

```css
--font-family-base: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto,
                    'Helvetica Neue', Arial, 'Noto Sans', sans-serif,
                    'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol';

--font-family-code: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo,
                    Courier, monospace;
```

### 字号 (Font Size)

| Token | 值 | 用途 |
|-------|-----|------|
| `--font-size-xs` | `12px` | 小号文字 |
| `--font-size-sm` | `13px` | 次小号文字 |
| `--font-size-base` | `14px` | 基础文字 |
| `--font-size-lg` | `16px` | 大号文字 |
| `--font-size-xl` | `18px` | 特大号文字 |
| `--font-size-xxl` | `20px` | 超大号文字 |
| `--font-size-xxxl` | `24px` | 标题文字 |

### 字重 (Font Weight)

| Token | 值 | 用途 |
|-------|-----|------|
| `--font-weight-light` | `300` | 细体 |
| `--font-weight-normal` | `400` | 常规 |
| `--font-weight-medium` | `500` | 中等 |
| `--font-weight-semibold` | `600` | 半粗 |
| `--font-weight-bold` | `700` | 粗体 |

### 行高 (Line Height)

| Token | 值 | 用途 |
|-------|-----|------|
| `--line-height-xs` | `1.2` | 紧凑行高 |
| `--line-height-sm` | `1.4` | 小行高 |
| `--line-height-base` | `1.5715` | 基础行高 |
| `--line-height-lg` | `1.8` | 大行高 |

---

## 间距系统

基于 **4px 栅格系统**的间距定义：

| Token | 值 | 用途 |
|-------|-----|------|
| `--spacing-xs` | `4px` | 极小间距 |
| `--spacing-sm` | `8px` | 小间距 |
| `--spacing-md` | `12px` | 中小间距 |
| `--spacing-lg` | `16px` | 中等间距 |
| `--spacing-xl` | `20px` | 中大间距 |
| `--spacing-xxl` | `24px` | 大间距 |
| `--spacing-xxxl` | `32px` | 超大间距 |

### 组件内边距 (Padding)

| 组件 | 水平内边距 | 垂直内边距 |
|------|-----------|-----------|
| Button (sm) | `12px` | `4px` |
| Button (base) | `16px` | `8px` |
| Button (lg) | `20px` | `12px` |
| Input | `12px` | `8px` |
| Select | `12px` | `8px` |
| Dialog | `24px` | `20px` |

---

## 圆角系统

| Token | 值 | 用途 |
|-------|-----|------|
| `--border-radius-xs` | `2px` | 极小圆角 |
| `--border-radius-sm` | `4px` | 小圆角 |
| `--border-radius-base` | `6px` | 基础圆角 |
| `--border-radius-lg` | `8px` | 大圆角 |
| `--border-radius-xl` | `12px` | 特大圆角 |
| `--border-radius-circle` | `50%` | 圆形 |

### 组件圆角

| 组件 | 圆角值 |
|------|--------|
| Button | `6px` |
| Input | `6px` |
| Select | `6px` |
| Card | `8px` |
| Dialog | `12px` |
| Tag | `4px` |
| Badge | `50%` |

---

## 阴影系统

| Token | 值 | 用途 |
|-------|-----|------|
| `--shadow-xs` | `0 1px 2px rgba(0, 0, 0, 0.04)` | 极小阴影 |
| `--shadow-sm` | `0 1px 3px rgba(0, 0, 0, 0.08)` | 小阴影 |
| `--shadow-base` | `0 2px 8px rgba(0, 0, 0, 0.1)` | 基础阴影 |
| `--shadow-lg` | `0 4px 16px rgba(0, 0, 0, 0.12)` | 大阴影 |
| `--shadow-xl` | `0 8px 24px rgba(0, 0, 0, 0.15)` | 特大阴影 |

### 组件阴影

| 组件 | 阴影 |
|------|------|
| Dialog | `--shadow-xl` |
| Card | `--shadow-base` |
| Dropdown | `--shadow-lg` |
| Popover | `--shadow-lg` |

---

## 动画系统

### 过渡时长 (Transition Duration)

| Token | 值 | 用途 |
|-------|-----|------|
| `--transition-fast` | `150ms` | 快速动画 |
| `--transition-base` | `200ms` | 基础动画 |
| `--transition-slow` | `300ms` | 慢速动画 |

### 缓动函数 (Easing Function)

```css
--easing-base: cubic-bezier(0.4, 0, 0.2, 1);
--easing-enter: cubic-bezier(0, 0, 0.2, 1);
--easing-leave: cubic-bezier(0.4, 0, 1, 1);
```

---

## SCSS 变量映射

```scss
// 品牌色
$udp-primary: #2270EF;
$udp-primary-hover: #41DDFF;
$udp-primary-active: #282697;
$udp-primary-light: #EDF4FE;
$udp-primary-lighter: #F2F5FB;

// 功能色
$udp-success: #11C67E;
$udp-success-hover: #0DA86B;
$udp-success-light: #ECFAF5;

$udp-warning: #FB8A4B;
$udp-warning-hover: #E57A3E;
$udp-warning-light: #FFF6F1;

$udp-error: #FF674D;
$udp-error-hover: #E5553D;
$udp-error-light: #FFF3F1;

$udp-info: #41DDFF;
$udp-info-hover: ##2BC9F0;
$udp-info-light: ##E6F7FD;

// 中性色 - 文字
$udp-text-primary: #1A1A1A;
$udp-text-secondary: #666666;
$udp-text-tertiary: #999999;
$udp-text-quaternary: #BDBDBD;
$udp-text-disabled: #D9D9D9;

// 中性色 - 背景
$udp-bg-primary: #FFFFFF;
$udp-bg-secondary: #F6F6F6;
$udp-bg-tertiary: #EEEEEE;
$udp-bg-disabled: #F3F3F3;

// 中性色 - 边框
$udp-border-primary: #D9D9D9;
$udp-border-secondary: #EEEEEE;
$udp-border-tertiary: #F6F6F6;
$udp-border-disabled: #F3F3F3;

// 字体
$udp-font-family-base: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
$udp-font-size-xs: 12px;
$udp-font-size-sm: 13px;
$udp-font-size-base: 14px;
$udp-font-size-lg: 16px;
$udp-font-size-xl: 18px;
$udp-font-size-xxl: 20px;
$udp-font-weight-normal: 400;
$udp-font-weight-medium: 500;
$udp-font-weight-semibold: 600;

// 间距
$udp-spacing-xs: 4px;
$udp-spacing-sm: 8px;
$udp-spacing-md: 12px;
$udp-spacing-lg: 16px;
$udp-spacing-xl: 20px;
$udp-spacing-xxl: 24px;

// 圆角
$udp-border-radius-sm: 4px;
$udp-border-radius-base: 6px;
$udp-border-radius-lg: 8px;
$udp-border-radius-xl: 12px;
$udp-border-radius-circle: 50%;

// 阴影
$udp-shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08);
$udp-shadow-base: 0 2px 8px rgba(0, 0, 0, 0.1);
$udp-shadow-lg: 0 4px 16px rgba(0, 0, 0, 0.12);
$udp-shadow-xl: 0 8px 24px rgba(0, 0, 0, 0.15);
```

---

## 与 Element Plus 的映射

```css
:root {
  /* 品牌色映射到 Element Plus */
  --el-color-primary: #2270EF;
  --el-color-primary-light-3: #EDF4FE;
  --el-color-primary-light-5: #EDF4FE;
  --el-color-primary-light-7: #EDF4FE;
  --el-color-primary-light-8: #EDF4FE;
  --el-color-primary-light-9: #EDF4FE;
  --el-color-primary-dark-2: #282697;

  /* 功能色映射 */
  --el-color-success: #11C67E;
  --el-color-warning: #FB8A4B;
  --el-color-danger: #FF674D;
  --el-color-error: #FF674D;
  --el-color-info: #41DDFF;

  /* 文字颜色映射 */
  --el-text-color-primary: #1A1A1A;
  --el-text-color-regular: #666666;
  --el-text-color-secondary: #999999;
  --el-text-color-placeholder: #BDBDBD;

  /* 边框颜色映射 */
  --el-border-color: #D9D9D9;
  --el-border-color-light: #EEEEEE;
  --el-border-color-lighter: #F6F6F6;
  --el-border-color-extra-light: #F6F6F6;

  /* 填充颜色映射 */
  --el-fill-color: #F6F6F6;
  --el-fill-color-light: #EEEEEE;
  --el-fill-color-lighter: #F6F6F6;
  --el-fill-color-extra-light: #F6F6F6;
  --el-fill-color-dark: #EEEEEE;
  --el-fill-color-darker: #D9D9D9;
  --el-fill-color-blank: #FFFFFF;

  /* 背景颜色映射 */
  --el-bg-color: #FFFFFF;
  --el-bg-color-page: #F6F6F6;
  --el-bg-color-overlay: #FFFFFF;

  /* 圆角映射 */
  --el-border-radius-base: 6px;
  --el-border-radius-small: 4px;
}
```

---

*文档版本: 1.0.0*
*创建日期: 2026-03-26*
*设计来源: UCD 翼构统一设计规范 26年3月*
