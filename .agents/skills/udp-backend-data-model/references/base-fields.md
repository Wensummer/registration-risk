# 公共字段

每张业务表默认包含：

- `id`
- `create_user`
- `create_time`
- `update_user`
- `update_time`
- `del_flag`
- `tenant_id`
- optional `record_sort`

如果 DO 继承 `BaseDO`，不要重复声明已经由 `BaseDO` 提供的字段。

SQL 字段建议：

```sql
id bigint NOT NULL COMMENT '主键ID'
create_user bigint DEFAULT NULL COMMENT '创建者'
create_time datetime DEFAULT NULL COMMENT '创建时间'
update_user bigint DEFAULT NULL COMMENT '更新者'
update_time datetime DEFAULT NULL COMMENT '更新时间'
del_flag tinyint DEFAULT '0' COMMENT '删除标识(0-正常,1-删除)'
tenant_id bigint NOT NULL COMMENT '租户ID'
record_sort int DEFAULT '0' COMMENT '记录排序'
```

字段是否 `NOT NULL` 要结合现有同库脚本风格和业务要求，不机械套用。
