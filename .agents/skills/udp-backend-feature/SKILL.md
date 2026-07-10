---
name: udp-backend-feature
description: Orchestrate UDP backend features across admin-api and admin-core, delegating contracts, data models, CRUD, permissions, logging, and export to specialized skills. Use also for Chinese prompts like 新增后端功能, 后端 CRUD, 后台接口, 后端完整模块.
---

# UDP Backend Feature

Use this skill when building or modifying backend logic for a UDP business feature.

Before implementation, read the workflow and module placement references listed below.

## Scope

This is the backend orchestration skill. Delegate details to:

- API models and Feign: `udp-backend-api-contract`
- DO and mapper: `udp-backend-data-model`
- Controller/Service CRUD: `udp-backend-core-crud`
- Permission and logging: `udp-backend-permission-log`
- Excel export: `udp-backend-excel-export`

## Workflow

1. Read the relevant backend module and comparable existing modules first.
2. For admin features, use the `udp-framework-admin-api` and `udp-framework-admin-core` split.
3. Create or update API contract classes before core implementation when frontend or Feign consumers depend on them.
4. Create data model and mapper before service logic.
5. Implement controller and service with UDP result, pagination, exception, tenant, and logging conventions.
6. Add permission and export support only when required.
7. Summarize the backend changes and list items for manual confirmation.

## Invocation Map

- “新增后端功能 / 后端完整模块”：use this skill.
- “接口契约 / FeignClient / Request Response / 分页接口”：use `udp-backend-api-contract`.
- “DO 实体 / Mapper / BaseDO / 表字段映射”：use `udp-backend-data-model`.
- “Controller ServiceImpl Mapper / CRUD 实现 / 分页新增修改删除”：use `udp-backend-core-crud`.
- “按钮权限 / AuthPermission / AuthMapper / UdpLogger / 操作日志”：use `udp-backend-permission-log`.
- “Excel 导出 / 按选择字段导出”：use `udp-backend-excel-export`.

## References

- Workflow: `references/backend-workflow.md`
- Module placement: `references/module-placement.md`
