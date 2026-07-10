---
name: udp-frontend-list-page
description: Use for UDP admin frontend list pages in udp-web/apps/admin, including role-management-style upgrades, filters, tables, cards, actions, and batch operations. Use also for Chinese prompts like 新增列表页, 改造列表页, 后台管理列表, 角色管理页风格.
---

# UDP Frontend List Page

Use this skill when creating or refactoring list-management pages in `udp-web/apps/admin`.

Before implementation, read the relevant reference files listed below for page regions, table actions, component placement, workflow, styling guardrails, and pattern files.

## Scope

This skill covers frontend list pages only:

- Admin list pages and CRUD table pages.
- Role-management-style list page upgrades.
- Default status tabs, filter bars, information display regions, table actions, and batch operations.
- Reusable `@udp/component-ui` list-page primitives used by admin pages.

Out of scope:

- Backend API implementation.
- Route and menu permission implementation outside the frontend page integration layer.
- Database scripts.
- Manual visual or business verification, unless the user explicitly asks you to run a command or inspect a running page.

## Required Behavior

- Preserve existing CRUD behavior, permissions, exports, pagination, row actions, drawers, and dialogs.
- Prefer additive local changes and existing project conventions.
- Use reusable `@udp/component-ui` primitives for generic layout or display behavior.
- Keep the native `Table` toolbar style for right-side utility tools.
- Put business actions in the left-side table action area, except for lightweight pages where the filter bar action slot is more appropriate.
- Create status tabs, filter bar, and information display region by default to keep pages visually full. Ask only when the user explicitly wants a minimal page or when grouping/data source is unclear.
- Summarize changed files and manual confirmation items at the end. Run build, typecheck, or browser verification only when explicitly requested.

## Invocation Map

- "Create a list page", "refactor a list page", "admin list", "role-management style list": use this skill.
- "Frontend page with list, form, route, and menu integration": use `udp-frontend-feature`.
- "Only form drawer or modal behavior": use `udp-frontend-form-page`.
- "Only detail page": use `udp-frontend-detail-page`.
- "Only route or menu permissions": use `udp-frontend-route-menu`.

## References

- Page regions: `references/page-regions.md`
- Table and actions: `references/table-actions.md`
- Component placement: `references/component-placement.md`
- Workflow: `references/frontend-list-workflow.md`
- Styling guardrails: `references/styling-guardrails.md`
- Pattern files: `references/pattern-files.md`
