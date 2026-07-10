---
name: udp-full-page-feature
description: Orchestrate complete UDP management features end to end: deploy SQL, backend API/core, frontend admin pages, routes, menus, permissions, and manual confirmation notes. Use also for Chinese prompts like 新增完整后台管理功能, 前后端完整功能, 完整 CRUD 功能.
---

# UDP Full Page Feature

Use this skill when the user asks to create or implement a complete UDP business management feature across database, backend, and frontend.

Before implementation, read the preflight and workflow references listed below.

## Scope

This is an orchestration skill. Keep concrete implementation details in the specialized skills:

- Database SQL: `udp-database-design`
- Backend feature: `udp-backend-feature`
- Frontend feature: `udp-frontend-feature`

## Required Inputs

Before implementation, prepare a visible preflight confirmation for the user. Do not create or edit files for the full feature until the user explicitly confirms the preflight.

The confirmation must include:

- Business module name and object name.
- Fields, field types, required fields, enums, and unique constraints.
- Database type: `mysql`, `dm`, `pg`, or `kb`.
- UDP deploy version directory, for example `udp813` or `udp814`.
- Backend placement: framework admin, plugin, extension, or microservice.
- Frontend page type: list, form, detail, route/menu only, or combined admin feature.
- Whether Excel export, batch operations, status changes, or permission buttons are required.

Use `references/preflight-checklist.md` as the required confirmation template. Fill every item with one of:

- 用户已明确提供。
- 从代码库可靠推断。
- 需要用户确认。
- 本次不需要。

Ask for missing information that cannot be safely inferred. If any item is marked `需要用户确认`, stop and wait for the user's answer before implementation.

When a trial or prototype must proceed without confirmation, the user must explicitly say so. In that case, document assumptions before editing, especially database type, deploy version, backend package, frontend route, and whether export is included.

## Workflow

1. Read nearby existing modules first. Prefer role management for admin CRUD patterns.
2. Present the preflight confirmation and wait for explicit user confirmation.
3. Use `udp-database-design` to create or update SQL under `deploy/{dbType}/{version}/`.
4. Use `udp-backend-feature` to create backend API contracts and core implementation.
5. Use `udp-frontend-feature` to create or refactor admin frontend pages and route/menu integration.
6. Check that frontend request/response fields match backend models.
7. Summarize the generated files, contract checks, and items for manual confirmation.

## Invocation Map

- 用户说“新增完整后台管理功能 / 前后端都做 / 数据库后端前端一体生成”：use this skill.
- 用户只说“数据库设计 / 建表 SQL / deploy 脚本”：use `udp-database-design`.
- 用户只说“后端接口 / 后端 CRUD / admin-api admin-core”：use `udp-backend-feature`.
- 用户只说“前端页面 / 后台页面 / 列表表单详情”：use `udp-frontend-feature`.
- 用户说“完整管理页面”但没有提数据库或后端：ask whether backend and deploy SQL are included; if unclear and the module is new, assume full feature and use this skill.

## References

- Full flow: `references/implementation-order.md`
- Preflight: `references/preflight-checklist.md`
- Contract checks: `references/frontend-backend-database-contract.md`
- Example: `references/examples-llm-api-key.md`
