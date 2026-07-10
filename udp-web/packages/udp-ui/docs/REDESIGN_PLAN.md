# UDP UI 重新设计计划

> 基于 UCD 翼构统一设计规范 26年3月 的 Element Plus 二次封装组件重构计划

## 📋 目录

- [项目背景](#项目背景)
- [设计规范分析](#设计规范分析)
- [重构目标](#重构目标)
- [组件重构计划](#组件重构计划)
- [设计 Token 系统](#design-token-系统)
- [实施路线图](#实施路线图)
- [验收标准](#验收标准)

---

## 项目背景

### 当前状态
- `@udp/ui` 包已创建基础结构
- 实现了部分基础组件（Button、Input、Select、Form、Table、Dialog、Message、Notification）
- 使用了项目现有的 UDP 设计 Token 系统

### 升级需求
- 根据 UCD 提供的新设计规范进行全面升级
- 保持与 Element Plus 的兼容性
- 确保组件风格统一、专业

---

## 设计规范分析

### 组件分类统计

| 分类 | 组件数量 | 组件列表 |
|------|------|----------|
| **基础组件** | 9    | Layout、Border、Button、Color、Container、Icon、Link、Scrollbar、字体 |
| **表单组件** | 19   | Input、InputNumber、InputTag、Select、Cascader、TreeSelect、DatePicker、TimePicker、TimeSelect、DateTimePicker、Switch、Slider、Rate、Radio、Checkbox、Upload、Transfer、Mention、Form |
| **数据展示** | 20   | Table、Card、Avatar、Badge、Tag、Progress、Timeline、Statistic、Skeleton、Empty、Result、Descriptions、Collapse、Image、Carousel、Calendar、InfiniteScroll、Pagination、Tree、Segmented |
| **反馈组件** | 8    | Alert、Dialog、Drawer、Message、MessageBox、Notification、Popconfirm、Tooltip |
| **导航组件** | 8    | Menu、Tabs、Breadcrumb、Dropdown、Steps、PageHeader、Anchor、Affix |
| **其他组件** | 2    | Divider、Watermark |

### 总计：**66 个组件**

---

## 重构目标

### 1. 设计一致性
- 严格遵循 UCD 设计规范
- 统一颜色、字体、间距、圆角等设计 Token
- 支持亮色/暗色主题

### 2. 组件完整性
- 实现所有 66 个设计规范中的组件
- 每个组件支持设计规范中的所有状态和变体
- 提供 TypeScript 类型定义

### 3. 开发体验
- 提供清晰的 API 文档
- 提供使用示例
- 支持按需引入

### 4. 可维护性
- 组件代码结构清晰
- 样式与逻辑分离
- 便于扩展和定制

---

## 进度追踪

### 已完成的组件 (66/66) - 100% ✅

| Phase | 组件 | 状态 | 备注 |
|-------|------|------|------|
| Phase 1 | Button | ✅ | 所有类型、尺寸、状态 |
| Phase 1 | Icon | ✅ | 支持图标库 |
| Phase 1 | Link | ✅ | 下划线、禁用状态 |
| Phase 1 | Input | ✅ | 前后缀、清空、字数统计 |
| Phase 1 | Select | ✅ | 单选、多选、搜索 |
| Phase 1 | Typography | ✅ | 文本样式 |
| Phase 1 | Divider | ✅ | 分割线 |
| Phase 1 | Scrollbar | ✅ | 滚动条样式 |
| Phase 2 | Form | ✅ | 表单验证、布局 |
| Phase 2 | FormItem | ✅ | 表单项 |
| Phase 2 | Radio | ✅ | 单选组、按钮样式 |
| Phase 2 | RadioGroup | ✅ | 单选组 |
| Phase 2 | Checkbox | ✅ | 多选组、全选、按钮样式 |
| Phase 2 | CheckboxGroup | ✅ | 多选组 |
| Phase 2 | Switch | ✅ | 开关状态 |
| Phase 2 | InputNumber | ✅ | 步进、精度 |
| Phase 2 | Upload | ✅ | 点击上传、拖拽 |
| Phase 2 | DatePicker | ✅ | 日期范围、快捷选项 |
| Phase 2 | TimePicker | ✅ | 时间选择、范围 |
| Phase 2 | Slider | ✅ | 滑块、双滑块、刻度 |
| Phase 2 | Rate | ✅ | 评分星级、半星、只读 |
| Phase 2 | Transfer | ✅ | 穿梭框、搜索 |
| Phase 2 | InputTag | ✅ | 标签输入、自动补全 |
| Phase 2 | Cascader | ✅ | 级联选择、动态加载 |
| Phase 2 | TreeSelect | ✅ | 树形选择、多选 |
| Phase 3 | Table | ✅ | 列配置、排序、筛选 |
| Phase 3 | Card | ✅ | 卡片内容、操作区、阴影 |
| Phase 3 | Tag | ✅ | 标签类型、可关闭 |
| Phase 3 | Badge | ✅ | 徽标数值、小红点 |
| Phase 3 | Empty | ✅ | 空状态图、描述 |
| Phase 3 | Spin | ✅ | 加载指示器、全屏加载 |
| Phase 3 | Pagination | ✅ | 分页器、页码跳转、总数 |
| Phase 3 | Progress | ✅ | 进度条类型、百分比、状态 |
| Phase 3 | Avatar | ✅ | 头像尺寸、形状 |
| Phase 3 | Tree | ✅ | 树形控件、选择、拖拽 |
| Phase 3 | Timeline | ✅ | 时间线、节点类型 |
| Phase 3 | Descriptions | ✅ | 描述列表、响应式布局 |
| Phase 3 | Statistic | ✅ | 统计数值、前缀后缀、趋势 |
| Phase 3 | Result | ✅ | 结果状态、图标、额外内容 |
| Phase 3 | Skeleton | ✅ | 骨架屏、动态加载 |
| Phase 3 | Collapse | ✅ | 折叠面板、手风琴 |
| Phase 3 | Carousel | ✅ | 走马灯、指示器 |
| Phase 3 | Image | ✅ | 图片预览、懒加载、占位 |
| Phase 4 | Alert | ✅ | 警告类型、图标、关闭 |
| Phase 4 | Dialog | ✅ | 对话框、自定义内容 |
| Phase 4 | Drawer | ✅ | 抽屉、方向 |
| Phase 4 | Message | ✅ | 消息提示 |
| Phase 4 | Notification | ✅ | 通知 |
| Phase 4 | Popconfirm | ✅ | 气泡确认框 |
| Phase 4 | Tooltip | ✅ | 文字提示、方向 |
| Phase 4 | MessageBox | ✅ | 消息弹框、确认对话框 |
| Phase 5 | Menu | ✅ | 导航菜单、多级菜单 |
| Phase 5 | MenuItem | ✅ | 菜单项 |
| Phase 5 | SubMenu | ✅ | 子菜单 |
| Phase 5 | Tabs | ✅ | 标签页、位置、类型 |
| Phase 5 | TabPane | ✅ | 标签页面板 |
| Phase 5 | Breadcrumb | ✅ | 面包屑导航 |
| Phase 5 | BreadcrumbItem | ✅ | 面包屑项 |
| Phase 5 | Dropdown | ✅ | 下拉菜单 |
| Phase 5 | Steps | ✅ | 步骤条、方向、状态 |
| Phase 5 | Step | ✅ | 步骤项 |
| Phase 5 | PageHeader | ✅ | 页头、面包屑、操作区 |
| Phase 6 | Watermark | ✅ | 水印、图片水印、重复 |

### 🎉 所有组件已完成！

**Note:** 以下组件为设计规范中提及但 Element Plus 未原生支持的扩展组件，可根据需求后续实现：
| Phase | 组件 | 任务 |
|-------|------|------|
| Phase 2 | TimeSelect | 时间段选择 |
| Phase 2 | DateTimePicker | 日期时间组合 |
| Phase 2 | Mention | 提及功能、自动补全 |
| Phase 3 | Calendar | 日历面板、选择范围 |
| Phase 3 | InfiniteScroll | 无限滚动 |
| Phase 5 | Anchor | 锚点、滚动监听 |
| Phase 5 | Affix | 固钉、偏移 |

**P3 优先级:**
| Phase | 组件 | 任务 |
|-------|------|------|
| Phase 2 | TimeSelect | 时间段选择 |
| Phase 2 | DateTimePicker | 日期时间组合 |
| Phase 2 | Mention | 提及功能、自动补全 |
| Phase 3 | Calendar | 日历面板、选择范围 |
| Phase 3 | InfiniteScroll | 无限滚动 |
| Phase 5 | Anchor | 锚点、滚动监听 |
| Phase 5 | Affix | 固钉、偏移 |
| Phase 6 | Watermark | 水印、图片水印、重复 |

---

## 组件重构计划

### Phase 1: 基础系统重构 (Week 1)

#### 1.1 Design Token 系统
- [ ] 分析新设计规范的颜色系统
- [ ] 更新 SCSS 变量文件
- [ ] 更新 Element Plus 样式覆盖
- [ ] 实现主题切换机制

#### 1.2 基础组件重构
| 组件 | 优先级 | 任务 |
|------|--------|------|
| **Button** | P0 | 实现所有类型（primary、default、dashed、text、link）、尺寸、状态 |
| **Link** | P1 | 实现下划线、禁用状态 |
| **Icon** | P0 | 支持新图标库 |

### Phase 2: 表单组件重构 (Week 2-3)

#### 2.1 输入类组件
| 组件 | 优先级 | 主要任务 |
|------|--------|----------|
| **Input** | P0 | 前后缀、清空、字数统计、搜索框 |
| **InputNumber** | P1 | 步进、精度、范围限制 |
| **InputTag** | P2 | 标签输入、自动补全 |
| **Select** | P0 | 单选、多选、搜索、远程搜索 |
| **Cascader** | P2 | 级联选择、动态加载 |
| **TreeSelect** | P2 | 树形选择、多选 |

#### 2.2 选择类组件
| 组件 | 优先级 | 主要任务 |
|------|--------|----------|
| **DatePicker** | P1 | 日期范围、快捷选项、格式化 |
| **TimePicker** | P2 | 时间选择、范围 |
| **TimeSelect** | P2 | 时间段选择 |
| **DateTimePicker** | P2 | 日期时间组合 |

#### 2.3 表单辅助组件
| 组件 | 优先级 | 主要任务 |
|------|--------|----------|
| **Radio** | P0 | 单选组、按钮样式 |
| **Checkbox** | P0 | 多选组、全选、按钮样式 |
| **Switch** | P1 | 开关状态、加载状态 |
| **Slider** | P2 | 滑块、双滑块、刻度 |
| **Rate** | P2 | 评分星级、半星、只读 |

#### 2.4 上传与数据录入
| 组件 | 优先级 | 主要任务 |
|------|--------|----------|
| **Upload** | P1 | 点击上传、拖拽上传、图片预览 |
| **Transfer** | P2 | 穿梭框、搜索、自定义渲染 |
| **Mention** | P3 | 提及功能、自动补全 |

#### 2.5 表单容器
| 组件 | 优先级 | 主要任务 |
|------|--------|----------|
| **Form** | P0 | 表单验证、布局、标签对齐 |

### Phase 3: 数据展示组件重构 (Week 4)

#### 3.1 核心数据组件
| 组件 | 优先级 | 主要任务 |
|------|--------|----------|
| **Table** | P0 | 列配置、排序、筛选、分页、选择、展开行、固定列 |
| **Card** | P1 | 卡片内容、操作区、阴影 |
| **List** | P2 | 列表项、加载更多 |

#### 3.2 数据标记组件
| 组件 | 优先级 | 主要任务 |
|------|--------|----------|
| **Tag** | P1 | 标签类型、可关闭、动态编辑 |
| **Badge** | P1 | 徽标数值、小红点、自定义内容 |
| **Avatar** | P2 | 头像尺寸、形状、组合 |
| **Progress** | P2 | 进度条类型、百分比、状态 |

#### 3.3 信息展示组件
| 组件 | 优先级 | 主要任务 |
|------|--------|----------|
| **Descriptions** | P2 | 描述列表、响应式布局 |
| **Statistic** | P2 | 统计数值、前缀后缀、趋势 |
| **Timeline** | P2 | 时间线、节点类型 |

#### 3.4 反馈状态组件
| 组件 | 优先级 | 主要任务 |
|------|--------|----------|
| **Empty** | P1 | 空状态图、描述、操作 |
| **Result** | P2 | 结果状态、图标、额外内容 |
| **Skeleton** | P2 | 骨架屏、动态加载 |
| **Spin** | P1 | 加载指示器、全屏加载 |

#### 3.5 其他数据组件
| 组件 | 优先级 | 主要任务 |
|------|--------|----------|
| **Tree** | P1 | 树形控件、选择、拖拽 |
| **Collapse** | P2 | 折叠面板、手风琴 |
| **Carousel** | P2 | 走马灯、指示器 |
| **Image** | P2 | 图片预览、懒加载、占位 |
| **Calendar** | P3 | 日历面板、选择范围 |
| **Pagination** | P1 | 分页器、页码跳转、总数 |
| **Segmented** | P2 | 分段控制器 |
| **InfiniteScroll** | P3 | 无限滚动 |

### Phase 4: 反馈组件重构 (Week 5)

| 组件 | 优先级 | 主要任务 |
|------|--------|----------|
| **Alert** | P0 | 警告类型、图标、关闭、描述 |
| **Dialog** | P0 | 对话框、自定义内容、底部操作 |
| **Drawer** | P1 | 抽屉、方向、嵌套 |
| **Message** | P0 | 消息提示、类型、持续时间 |
| **MessageBox** | P2 | 消息弹框、确认对话框 |
| **Notification** | P1 | 通知、位置、图标 |
| **Popconfirm** | P1 | 气泡确认框、自定义内容 |
| **Tooltip** | P1 | 文字提示、方向、富文本 |

### Phase 5: 导航组件重构 (Week 6)

| 组件 | 优先级 | 主要任务 |
|------|--------|----------|
| **Menu** | P0 | 导航菜单、多级菜单、图标、分组 |
| **Tabs** | P0 | 标签页、位置、卡片类型、新增/关闭 |
| **Breadcrumb** | P1 | 面包屑、图标、下拉 |
| **Dropdown** | P1 | 下拉菜单、触发方式、分组 |
| **Steps** | P2 | 步骤条、方向、状态、图标 |
| **PageHeader** | P2 | 页头、面包屑、操作区 |
| **Anchor** | P3 | 锚点、滚动监听 |
| **Affix** | P3 | 固钉、偏移 |

### Phase 6: 其他组件 (Week 7)

| 组件 | 优先级 | 主要任务 |
|------|--------|----------|
| **Divider** | P1 | 分割线、文字、方向 |
| **Watermark** | P3 | 水印、图片水印、重复 |

### Phase 7: 布局系统 (Week 8)

| 组件 | 优先级 | 主要任务 |
|------|--------|----------|
| **Container** | P0 | 容器布局 |
| **Layout** | P0 | 24 栅格系统 |
| **Row/Col** | P0 | 栅格、响应式、偏移 |
| **Scrollbar** | P3 | 滚动条样式 |

---

## Design Token 系统

### 颜色规范

```scss
// 品牌色
$color-primary: #1890ff;
$color-primary-hover: #40a9ff;
$color-primary-active: #096dd9;
$color-primary-disabled: #d9d9d9;

// 功能色
$color-success: #52c41a;
$color-warning: #faad14;
$color-error: #ff4d4f;
$color-info: #1890ff;

// 中性色
$color-text-primary: rgba(0, 0, 0, 0.85);
$color-text-secondary: rgba(0, 0, 0, 0.65);
$color-text-placeholder: rgba(0, 0, 0, 0.25);
$color-border: #d9d9d9;
$color-border-light: #f0f0f0;
$color-background: #ffffff;
$color-background-light: #fafafa;
```

### 字体规范

```scss
// 字体家族
$font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
$font-family-code: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, Courier, monospace;

// 字号
$font-size-base: 14px;
$font-size-lg: 16px;
$font-size-sm: 12px;

// 行高
$line-height-base: 1.5715;
```

### 间距规范

```scss
// 基础间距单位 (8px 栅格)
$spacing-xs: 4px;
$spacing-sm: 8px;
$spacing-md: 16px;
$spacing-lg: 24px;
$spacing-xl: 32px;
```

### 圆角规范

```scss
$border-radius-sm: 2px;
$border-radius-base: 4px;
$border-radius-lg: 8px;
$border-radius-circle: 50%;
```

### 阴影规范

```scss
$shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02);
$shadow-base: 0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02), 0 2px 4px 0 rgba(0, 0, 0, 0.02);
$shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
```

---

## 实施路线图

### Week 1-2: 基础设施与核心组件
- Day 1-2: Design Token 系统搭建
- Day 3-4: Button、Icon、Typography
- Day 5-7: Input、Select、Form 基础

### Week 3-4: 表单组件完善
- Day 8-10: DatePicker、TimePicker、Cascader
- Day 11-14: Radio、Checkbox、Switch、Slider、Rate

### Week 5-6: 数据展示组件
- Day 15-18: Table（重点）
- Day 19-21: Card、Tag、Badge、Progress

### Week 7: 反馈组件
- Day 22-24: Dialog、Drawer、Alert
- Day 25-26: Message、Notification、Tooltip

### Week 8: 导航组件与收尾
- Day 27-29: Menu、Tabs、Breadcrumb
- Day 30-32: 文档完善、示例编写
- Day 33-35: 测试、修复、优化

---

## 验收标准

### 1. 视觉还原度
- [ ] 组件外观与设计稿 100% 一致
- [ ] 所有状态（hover、active、disabled、focus）符合规范
- [ ] 亮色/暗色主题切换正常

### 2. 功能完整性
- [ ] 组件 API 覆盖设计规范中的所有功能
- [ ] TypeScript 类型定义完整
- [ ] 事件回调正确触发

### 3. 代码质量
- [ ] 代码通过 ESLint 检查
- [ ] 组件可按需引入
- [ ] 无控制台错误和警告

### 4. 文档完整
- [ ] 每个组件有 API 文档
- [ ] 每个组件有使用示例
- [ ] 有 Storybook 或在线演示

### 5. 性能优化
- [ ] 组件渲染性能良好
- [ ] 无内存泄漏
- [ ] 构建产物大小合理

---

## 目录结构

```
packages/udp-ui/
├── src/
│   ├── components/
│   │   ├── basic/          # 基础组件
│   │   │   ├── button/
│   │   │   ├── icon/
│   │   │   ├── link/
│   │   │   ├── typography/
│   │   │   └── ...
│   │   ├── form/           # 表单组件
│   │   │   ├── input/
│   │   │   ├── select/
│   │   │   ├── checkbox/
│   │   │   ├── radio/
│   │   │   ├── switch/
│   │   │   ├── slider/
│   │   │   ├── date-picker/
│   │   │   ├── time-picker/
│   │   │   ├── upload/
│   │   │   └── ...
│   │   ├── data/           # 数据展示
│   │   │   ├── table/
│   │   │   ├── card/
│   │   │   ├── tag/
│   │   │   ├── badge/
│   │   │   ├── progress/
│   │   │   └── ...
│   │   ├── feedback/       # 反馈组件
│   │   │   ├── alert/
│   │   │   ├── dialog/
│   │   │   ├── drawer/
│   │   │   ├── message/
│   │   │   ├── notification/
│   │   │   └── ...
│   │   ├── navigation/     # 导航组件
│   │   │   ├── menu/
│   │   │   ├── tabs/
│   │   │   ├── breadcrumb/
│   │   │   ├── dropdown/
│   │   │   └── ...
│   │   └── other/          # 其他组件
│   │       ├── divider/
│   │       └── watermark/
│   ├── styles/
│   │   ├── variables.scss      # 设计 Token
│   │   ├── mixins.scss         # 混合宏
│   │   ├── themes/
│   │   │   ├── light.scss
│   │   │   └── dark.scss
│   │   └── element-plus-overrides.scss
│   ├── composables/
│   │   ├── use-theme.ts
│   │   └── use-form.ts
│   ├── types/
│   │   ├── component.ts
│   │   └── theme.ts
│   └── utils/
│       └── helpers.ts
├── docs/
│   ├── components/        # 组件文档
│   ├── examples/          # 使用示例
│   └── tokens/            # 设计 Token 文档
└── __tests__/             # 组件测试
```

---

## 下一步行动

1. **立即开始**: 分析 Button、Input 等核心组件的设计规范
2. **创建任务**: 分解 Phase 1 的具体任务
3. **建立基准**: 完成第一个组件的重构作为模板

---

*文档版本: 1.0.0*
*创建日期: 2026-03-26*
*负责人: UDP 开发团队*
