# QueryWrapper / UpdateWrapper 规则

数据访问优先使用：

- `LambdaQueryWrapper`
- `LambdaUpdateWrapper`
- `BaseMapperX`

禁止：

- 手写 SQL。
- Mapper XML。
- `@Select`、`@Update`、`@Delete`、`@Insert`。
- 存储过程。

查询建议：

- 基础查询统一包含租户条件和 `delFlag = 0`。
- keyword 使用 `like` 或 `and(w -> ...or()...)`。
- 枚举、状态、类型使用 `eq`。
- 排序优先按业务排序字段，再按创建时间或 id。

更新建议：

- 简单更新使用 `LambdaUpdateWrapper`。
- 条件包含 `id`、`tenantId`、`delFlag = 0`。
- 显式设置 `updateUser`、`updateTime`。
- 更新返回行数为 0 时记录 warn 并抛业务异常。
