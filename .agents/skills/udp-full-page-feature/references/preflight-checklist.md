# 完整功能生成前确认清单

生成完整管理功能前，必须先向用户展示这份确认清单，并等待用户明确确认后再创建或修改文件。

每一项都要标注来源或状态：

- 用户已明确提供。
- 从代码库可靠推断。
- 需要用户确认。
- 本次不需要。

如果存在 `需要用户确认` 的项目，先提问并停止执行。只有用户明确回复确认、继续、按这个来、可以开始等含义后，才进入实现。

用户明确要求“先试做 / 原型验证 / 不用确认直接做”时，可以跳过等待确认，但必须在动手前写明本次采用的假设。

## 基础信息

- 功能名称：例如“大模型 API Key 管理”。
- 业务对象英文名：例如 `LlmApiKey`。
- Java 包名：例如 `com.hx.udp.llm`。
- 后端 admin-api 目录：例如 `udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-api/src/main/java/com/hx/udp/llm`。
- 后端 admin-core 目录：例如 `udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-core/src/main/java/com/hx/udp/llm`。
- 前端 API 目录：业务功能默认 `udp-web/apps/admin/src/api/biz/llm-api-key`。
- 前端页面目录：业务功能默认 `udp-web/apps/admin/src/views/biz/llm-api-key`。

## 数据库

- 数据库类型：`mysql`、`dm`、`pg`、`kb`。
- deploy 版本：例如 `udp813`、`udp814`。
- SQL 文件名：例如 `llm-api-key-init.sql`。
- 是否需要菜单和按钮权限初始化 SQL。

## 后端

- 模块位置：通常是 `udp-framework-admin-api` + `udp-framework-admin-core`。
- 是否需要分页、新增、编辑、删除、批量删除。
- 是否需要启用/停用状态接口。
- 是否需要唯一性校验。
- 是否需要 Excel 导出。
- 是否存在敏感字段，需要脱敏或加密规则。

## 前端

- 页面类型：列表页、表单抽屉、详情页、轻量页。
- 菜单 URL：业务功能默认 `/biz/llm-api-key`；系统管理功能才使用 `/sys/...`。
- 状态 Tab：默认需要；确认分组维度，例如状态、类型、流程阶段。
- 信息展示区：默认需要；确认指标卡、提示信息和数据来源。
- 是否需要批量操作。
- 按钮权限 key：例如 `llmApiKey.create`。

## 人工确认

- 后端接口、权限、日志和导出行为是否符合预期。
- 前端列表、表单、详情、路由菜单和按钮权限是否符合预期。
- 数据库脚本是否进入正确 deploy 版本目录。
- 是否需要用户在本地运行构建、测试或联调。

## 确认输出格式

```md
完整功能生成前确认：

- 功能名称：...（用户已明确提供 / 从代码库可靠推断 / 需要用户确认）
- 业务对象英文名：...
- 后端 admin-api 目录：...
- 后端 admin-core 目录：...
- 数据库类型：...
- deploy 版本：...
- 后端模块位置：...
- 前端页面类型和目录：...
- 状态 Tab 分组维度：...
- 信息展示区数据来源：...
- 菜单 URL 和权限 key：...
- 是否包含 Excel 导出：...
- 是否包含批量操作：...
- 是否包含状态变更：...
- 是否包含敏感字段处理：...
- 人工确认事项：...

请确认以上信息是否正确。确认后我再开始生成完整功能。
```
