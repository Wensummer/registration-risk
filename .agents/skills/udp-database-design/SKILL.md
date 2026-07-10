---
name: udp-database-design
description: Use for UDP database table design and deploy SQL under deploy/{mysql,dm,pg,kb}/{udpVersion}. Confirm database type and version first. Use also for Chinese prompts like 数据库设计, 建表 SQL, deploy 脚本, 初始化 SQL.
---

# UDP Database Design

Use this skill when the task involves database table design, deploy SQL, migration SQL, or schema changes for UDP.

Before implementation, read the relevant reference files listed below.

## Required Confirmation

Before writing SQL, confirm:

- Database type: `mysql`, `dm`, `pg`, or `kb`.
- UDP version directory: for example `udp813` or `udp814`.
- Module or feature name for the SQL filename.

If the user asks for multiple database types, generate one SQL file under each matching `deploy/{dbType}/{version}/` directory.

## Directory Rule

Deploy SQL belongs under:

```text
deploy/{dbType}/{version}/
```

Examples:

```text
deploy/mysql/udp813/form_manage.sql
deploy/dm/udp812/udp_uacenter_dm.sql
deploy/pg/udp813/user-depart-init.sql
deploy/kb/udp813/file-info-init.sql
```

If the version directory does not exist, create it. If it exists, add the new SQL file there.

## SQL Rules

- Table names use the `udp_` prefix.
- Business tables usually follow `udp_{module}_{name}`.
- Include common fields unless an existing nearby table proves otherwise:
  - `id`
  - `create_user`
  - `create_time`
  - `update_user`
  - `update_time`
  - `del_flag`
  - `tenant_id`
  - optional `record_sort`
- Use comments for tables and columns.
- Keep enum comments explicit, for example `1-启用；0-停用`.
- Match the SQL dialect and formatting style of existing files in the same deploy database/version directory.

## References

- Directory conventions: `references/deploy-directory.md`
- Naming: `references/naming-conventions.md`
- Dialect notes: `references/mysql-ddl.md`, `references/dm-ddl.md`, `references/pg-ddl.md`, `references/kb-ddl.md`
- Checklist: `references/migration-checklist.md`
