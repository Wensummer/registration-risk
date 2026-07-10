# 租户隔离与逻辑删除

业务表包含 `tenant_id` 和 `del_flag` 时，查询、更新、删除都必须考虑租户隔离和逻辑删除。

查询：

- 基础查询条件包含 `tenant_id = 当前租户`。
- 基础查询条件包含 `del_flag = 0`。
- 如果当前账号或租户信息不存在，按后端规范使用防御式默认值。

更新：

- 更新条件包含 `id`、`tenant_id`、`del_flag = 0`。
- 更新时设置 `update_user`、`update_time`。

删除：

- 默认软删除，即设置 `del_flag = 1`。
- 删除条件包含 `tenant_id`，避免跨租户误删。

DO：

- 如果继承 `BaseDO`，逻辑删除注解通常已经在 `BaseDO` 中。
