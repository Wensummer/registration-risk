---
name: udp-frontend-feature
description: Orchestrate UDP admin frontend features and delegate list, form, detail, route, menu, and API-wrapper work to specialized frontend skills. Use also for Chinese prompts like 新增前端页面, 后台页面, 管理页面, 列表表单详情.
---

# UDP Frontend Feature

Use this skill when creating or refactoring UDP admin frontend pages.

Before implementation, read the workflow, page routing, and checklist references listed below.

## Scope

This is the frontend orchestration skill. Delegate details to:

- List pages: `udp-frontend-list-page`
- Form pages, drawers, dialogs: `udp-frontend-form-page`
- Detail pages: `udp-frontend-detail-page`
- Routes, menus, button permissions: `udp-frontend-route-menu`

## Workflow

1. Read the existing page, API wrapper, route, and comparable modules first.
2. Decide whether the feature is a standard list, lightweight list/grid, form, detail, or route/menu-only task.
3. Keep frontend API fields aligned with backend request/response models.
4. Preserve existing CRUD, export, pagination, dialogs, drawers, and row actions when refactoring.
5. Summarize changed files and manual confirmation items. Run build, typecheck, or browser verification only when explicitly requested.

## Invocation Map

- “新增前端页面 / 后台页面 / 管理页面”：use this skill.
- “新增列表页 / 改造列表页 / 后台管理列表 / 角色管理页风格”：use `udp-frontend-list-page`.
- “新增表单 / 编辑表单 / 抽屉表单 / 弹窗表单”：use `udp-frontend-form-page`.
- “详情页 / 查看详情 / 详情面板”：use `udp-frontend-detail-page`.
- “前端路由 / 菜单配置 / 按钮权限 / 权限 key”：use `udp-frontend-route-menu`.

## References

- Page routing: `references/page-type-routing.md`
- Workflow: `references/frontend-workflow.md`
- Checklist: `references/acceptance-checklist.md`
