# 企业登记注册合规风险监测子应用

这是基于 UDP 统一前端框架新建的独立子应用。旧 `frontend` 保持不变，迁移工作全部在本目录完成。

## 1. 启动

在 `udp-web` 根目录执行：

```bash
pnpm install
pnpm dev:registration-risk
```

本地地址：

```text
http://localhost:3020
```

本地 FastAPI 默认地址：

```text
http://127.0.0.1:8000
```

如后端端口变化，只修改 `.env.development` 的 `VITE_GLOB_API_URL`。

## 2. 已搭好的能力

- Vue 3 + TypeScript + Vite。
- UDP 公共组件、布局、主题和设计 Token。
- 顶部导航布局。
- Wujie 子应用接入。
- 主应用菜单和按钮权限接收。
- 本地开发菜单。
- 统一请求、Satoken 和 401 回主应用。
- 独立的构建目录 `registration-risk-dist`。

本地开发菜单已有四个页面骨架：

```text
/overview         监管总览
/warnings         风险预警
/rectification    整改工单
/rule-labels      规则与标签
```

接入主应用后，页面菜单以主应用下发数据为准。

## 3. 两人并行开发边界

### 组员 A：监测分析链

负责：

```text
src/views/overview/
src/views/warnings/
src/api/overview/
src/api/warnings/
```

主要内容：

- 监管总览。
- 宏观、中观、微观下钻。
- 风险预警列表。
- 预警详情和证据链。
- 从预警发起整改。

### 组员 B：规则治理与处置链

负责：

```text
src/views/rectification/
src/views/rule-labels/
src/api/rectification/
src/api/rule-labels/
src/components/assistant/
```

主要内容：

- 整改工单闭环。
- 规则表、标签字典和挂载对象。
- 规则详情和版本信息。
- Chatbot 入口及问答面板。

### 公共文件

下面的文件不要两人同时修改，由一人统一维护或修改前先沟通：

```text
package.json
.env*
vite.config.mts
src/api/request.ts
src/router/
src/layouts/
src/preferences.ts
```

## 4. 旧前端迁移方法

不要把旧 `frontend` 整个复制进来。按“业务能力迁移”处理：

1. 确认旧页面服务于哪个业务入口。
2. 在本应用对应的 `views` 目录重建页面。
3. 保留可复用的字段、图表配置和业务计算逻辑。
4. 页面布局改用 UDP 公共组件和设计 Token。
5. 接口函数移入对应的 `src/api/<模块>`。
6. 删除旧页面中的模拟跳转、侧边栏、项目说明和 PPT 文案。
7. 联通真实 FastAPI 接口。
8. 验证“预警发现 → 查看证据 → 发起整改 → 回传 → 复核销号”。

迁移对应关系：

| 旧前端内容 | 新位置 |
|---|---|
| 首页和三级分析 | `views/overview` |
| 预警列表、预警详情 | `views/warnings` |
| 整改回传闭环 | `views/rectification` |
| 规则表、标签体系 | `views/rule-labels` |
| 智能辅助 | `components/assistant` |
| 汇报说明、项目介绍 | 不进入业务系统 |

## 5. 页面开发约定

- 使用 `<script setup lang="ts">`。
- 使用 Composition API。
- 事件处理函数使用 `handle` 前缀。
- 页面外壳使用 `MainContainer`。
- 搜索、表格优先使用 `@udp/component-ui`。
- 接口必须拆分为 `index.ts` 和 `types.ts`。
- 不在页面中硬编码接口域名、令牌和颜色。
- 不自行增加侧边栏；导航由统一布局和主应用管理。
- 不用 LLM 结果直接生成预警结论，页面只展示规则引擎输出。

## 6. 提交前检查

```bash
pnpm --filter @udp/registration-risk typecheck
pnpm build:registration-risk
```

当前验证状态：

- `pnpm build:registration-risk` 已通过，13 个构建任务成功。
- 本子应用自身的 TypeScript 错误已清零。
- `typecheck` 仍会报告 `packages` 下统一框架已有的基线类型错误；不要在业务分支顺手修改这些公共包，统一另开治理任务。

检查内容：

- 页面 URL 与主应用菜单 URL 一致。
- 所有按钮可以操作或有明确禁用原因。
- 加载、空数据、接口失败三种状态完整。
- 预警必须能查看规则、法条和字段证据。
- 从预警可以进入整改工单。
- 整改结果可以回到预警并显示最新状态。
- 不修改旧 `frontend`。

## 7. 主应用接入参数

```text
包名：@udp/registration-risk
应用编码：registration-risk
开发端口：3020
构建目录：registration-risk-dist
生产基础路径：/registration-risk/
```

正式联调前需要主应用负责人确认应用编码、入口地址、菜单 URL 和权限码。

## 8. Git 协作方式

本应用使用独立仓库：

```text
git@github.com:Wensummer/registration-risk.git
```

`living-circle-qt` 仅作为本地只读运行底座，不上传、不修改。组员先准备统一框架，再把本仓库克隆到应用目录：

```bash
cd living-circle-qt/udp-web/apps
git clone git@github.com:Wensummer/registration-risk.git
```

日常提交、分支和 Pull Request 均在 `registration-risk` 仓库中完成。不要把统一框架源码提交到本仓库。
