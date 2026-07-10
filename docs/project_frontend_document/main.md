# UDP-Foundation 前端项目文档

> **项目版本**: v8.1.0
> **最后更新**: 2025-02-11
> **协议**: RIPER-5 v6.0

---

## 项目概览

UDP-Foundation 是一个**企业级工作流管理平台**（OA/BPM系统），基于 **Vue 3 + TypeScript** 构建的 Monorepo 架构项目。

### 核心价值

- **可视化流程设计** - 基于 BPMN.js 的图形化流程建模
- **低代码表单配置** - 拖拽式表单设计器
- **多端适配** - PC端 + 移动端全覆盖
- **企业级特性** - 多租户、权限控制、审计追踪

### 技术架构总览

```
┌─────────────────────────────────────────────────────────────────┐
│                         UDP-Foundation                           │
├─────────────────────────────────────────────────────────────────┤
│  Applications                                                   │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐   │
│  │  wflow  │ │  admin  │ │  demo   │ │ mobile  │ │ fileMgr │   │
│  │ 工作流   │ │ 后台管理 │ │  演示   │ │ 移动端  │ │ 文件管理 │   │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘   │
├─────────────────────────────────────────────────────────────────┤
│  Shared Packages                                                │
│  ┌──────┐ ┌────────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌────────┐    │
│  │@core │ │component│ │hooks │ │stores│ │ utils│ │ types  │    │
│  │核心包 │ │   UI   │ │钩子  │ │状态  │ │工具  │ │ 类型   │    │
│  └──────┘ └────────┘ └──────┘ └──────┘ └──────┘ └────────┘    │
├─────────────────────────────────────────────────────────────────┤
│  Build System                                                   │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐                            │
│  │  Vite   │ │  Turbo  │ │   pnpm  │                            │
│  │  构建   │ │  编排   │ │  包管理 │                            │
│  └─────────┘ └─────────┘ └─────────┘                            │
└─────────────────────────────────────────────────────────────────┘
```

---

## 文档导航

| 文档 | 描述 | 状态 |
|------|------|------|
| [前端分析报告](./research_report.md) | 完整的技术栈分析和代码质量评估 | ✅ |
| [架构设计文档](./architecture.md) | 系统架构、模块设计、技术选型 | ✅ |
| [开发指南](./development_guide.md) | 环境配置、开发规范、最佳实践 | ✅ |
| [组件开发规范](./component_standards.md) | 组件开发规范和模式 | 📝 |

---

## 快速开始

### 环境要求

```bash
Node.js >= 20.10.0
pnpm >= 9.12.0
```

### 安装依赖

```bash
# 克隆项目
git clone <repository-url>
cd udp-foundation/udp-web

# 安装依赖
pnpm install
```

### 启动开发服务器

```bash
# 启动 wflow 工作流应用
pnpm dev:wflow

# 启动 admin 后台管理
pnpm dev:admin

# 启动 mobile 移动端
pnpm dev:mobile
```

### 构建生产版本

```bash
# 构建所有应用
pnpm build

# 构建指定应用
pnpm build:wflow
pnpm build:admin
```

---

## 项目结构

```
udp-foundation/
├── udp-web/                        # 前端项目根目录
│   ├── apps/                       # 应用层
│   │   ├── wflow/                  # 工作流应用 (主应用)
│   │   ├── admin/                  # 后台管理应用
│   │   ├── mobile/                 # 移动端应用
│   │   ├── demo/                   # 演示应用
│   │   └── fileManage/             # 文件管理应用
│   ├── packages/                   # 共享包
│   │   ├── @core/                  # 核心共享包
│   │   ├── component-ui/           # UI组件库
│   │   ├── form-create-designer/   # 表单设计器
│   │   ├── hooks/                  # Vue Hooks
│   │   ├── preferences/            # 偏好配置
│   │   ├── stores/                 # Pinia 状态管理
│   │   ├── types/                  # TypeScript 类型定义
│   │   └── utils/                  # 工具函数
│   ├── internal/                   # 内部工具配置
│   │   ├── vite-config/            # Vite 配置
│   │   ├── lint-configs/           # ESLint/Prettier 配置
│   │   ├── tailwind-config/        # Tailwind CSS 配置
│   │   └── tsconfig/               # TypeScript 配置
│   ├── scripts/                    # 构建和部署脚本
│   ├── package.json                # 根 package.json
│   ├── pnpm-workspace.yaml         # pnpm 工作空间配置
│   └── turbo.json                  # Turbo 构建配置
├── udp-server/                     # 后端项目（可选）
└── project_document/               # 项目文档（当前目录）
```

---

## 应用说明

### wflow - 工作流管理平台

**核心功能**：
- BPMN 流程设计与建模
- 动态表单配置与管理
- 流程实例监控与追踪
- 任务分配与处理
- 组织架构与权限管理

**技术特点**：
- BPMN.js 流程引擎集成
- 低代码表单设计器
- Element Plus 企业 UI 组件
- 移动端响应式适配

### admin - 后台管理系统

**核心功能**：
- 用户管理
- 角色权限管理
- 系统配置
- 数据字典管理
- 审计日志

### mobile - 移动端应用

**核心功能**：
- 移动端任务处理
- 审批流程
- 消息通知
- 移动端专用UI

---

## 技术栈总览

### 核心框架

| 技术 | 版本 | 用途 |
|------|------|------|
| Vue | 3.5.13 | 渐进式 JavaScript 框架 |
| TypeScript | 5.8.3 | JavaScript 类型超集 |
| Vite | 6.3.4 | 下一代前端构建工具 |
| Turbo | 2.5.2 | Monorepo 构建系统 |

### UI & 样式

| 技术 | 版本 | 用途 |
|------|------|------|
| Element Plus | 2.9.9 | PC 端 UI 组件库 |
| Vant | 4.1.0 | 移动端 UI 组件库 |
| Naive UI | 2.41.0 | 补充 UI 组件 |
| TailwindCSS | 3.4.17 | 原子化 CSS 框架 |

### 状态管理

| 技术 | 版本 | 用途 |
|------|------|------|
| Pinia | 3.0.2 | Vue 3 官方状态管理 |
| TanStack Query | - | 服务端状态管理 |
| Vuex | 4.1.0 | 遗留状态管理（逐步迁移） |

### 特色库

| 技术 | 用途 |
|------|------|
| BPMN.js | 业务流程建模 |
| Monaco Editor | 代码编辑器 |
| TinyMCE | 富文本编辑器 |
| ECharts | 数据可视化 |
| @form-create | 动态表单生成 |

---

## 开发命令速查

```bash
# ========== 开发模式 ==========
pnpm dev                 # 启动所有应用（交互式选择）
pnpm dev:wflow           # 启动 wflow 应用
pnpm dev:admin           # 启动 admin 应用
pnpm dev:mobile          # 启动 mobile 应用

# ========== 构建 ==========
pnpm build               # 构建所有应用
pnpm build:wflow         # 构建 wflow 应用
pnpm build:admin         # 构建 admin 应用
pnpm build:mobile        # 构建 mobile 应用

# ========== 代码检查 ==========
pnpm lint                # ESLint 检查
pnpm lint:fix            # ESLint 自动修复
pnpm format              # Prettier 格式化
pnpm check:type          # TypeScript 类型检查
pnpm check:dep           # 依赖检查
pnpm check:circular      # 循环依赖检查

# ========== 测试 ==========
pnpm test:unit           # 单元测试
pnpm test:e2e            # E2E 测试

# ========== 其他 ==========
pnpm clean               # 清理构建产物
pnpm reinstall           # 重新安装依赖
```

---

## 浏览器支持

| 浏览器 | 版本 |
|--------|------|
| Chrome | >= 90 |
| Firefox | >= 88 |
| Safari | >= 14 |
| Edge | >= 90 |

---

## 许可证

MIT License

---

## 联系方式

- 项目地址: [GitHub Repository]
- 问题反馈: [Issue Tracker]
- 文档: [项目文档](./)

---

**RIPER-5 状态**: 研究阶段完成 ✅
