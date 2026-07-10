---
name: udp-backend-data-model
description: Use for UDP backend data models: DO entities, BaseDO fields, MyBatis annotations, BaseMapperX, tenant fields, soft delete, and sensitive fields. Use also for Chinese prompts like DO 实体, 实体映射, BaseDO, BaseMapperX, 租户字段, 逻辑删除.
---

# UDP Backend Data Model

Use this skill for Java DO entities and mapper definitions that correspond to database tables.

Before implementation, read the relevant reference files listed below.

## Rules

- DO classes live under `mapper/entity`.
- Use `@TableName("udp_xxx")`.
- Use `@TableId(value = "id", type = IdType.ASSIGN_ID)` for primary keys.
- Use `@TableField` for explicit column mappings.
- Extend `BaseDO` when existing module style does.
- Mapper extends `BaseMapperX<XxxDO>`.
- Keep DO fields aligned with deploy SQL and API response mapping.

## References

- DO entity: `references/do-entity.md`
- Base fields: `references/base-fields.md`
- Tenant and soft delete: `references/tenant-soft-delete.md`
- Sensitive fields: `references/sensitive-fields.md`
