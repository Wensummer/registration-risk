# 命名规范

SQL 文件名应能一眼看出模块用途，优先匹配目标版本目录下的既有风格。

- `{module}-init.sql`：模块初始化表结构或初始化数据。
- `{module}_manage.sql`：管理类功能脚本，匹配 `form_manage.sql` 等现有风格。
- `udp_{module}_{dbType}.sql`：数据库类型相关的一组脚本，匹配 `udp_uacenter_mysql.sql` 等现有风格。

表命名：

- 统一使用 `udp_` 前缀。
- 业务表优先使用 `udp_{业务模块}_{表名}`。
- 全部小写，下划线分隔。
- 字段名全部小写，下划线分隔。

字段命名：

- 主键：`id`
- 租户：`tenant_id`
- 逻辑删除：`del_flag`
- 审计字段：`create_user`、`create_time`、`update_user`、`update_time`
- 排序：`record_sort`
- 状态：优先使用 `{business}_status` 或 `status`，注释中写清枚举。
