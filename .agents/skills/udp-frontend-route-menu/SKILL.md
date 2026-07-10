---
name: udp-frontend-route-menu
description: Use for UDP admin frontend routes, menu records, metadata, button permission keys, and route-to-page wiring. Use also for Chinese prompts like 前端路由, 菜单配置, 菜单权限, 按钮权限.
---

# UDP Frontend Route Menu

Use this skill when a frontend page needs route, menu, or permission wiring.

Before implementation, read the relevant reference files listed below.

## Rules

- Inspect existing admin route and menu conventions before editing.
- Keep route paths, component paths, menu names, and permission keys consistent.
- Button permission keys should match backend `@AuthPermission` values where applicable.
- Do not add route/menu entries for pages that are only embedded child components.

## References

- Routes: `references/route-conventions.md`
- Menus: `references/menu-conventions.md`
- Permissions: `references/permission-conventions.md`
