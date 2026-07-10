# MySQL DDL 注意事项

MySQL 脚本以 `deploy/mysql/{version}` 下的现有文件为格式基准。

常见风格：

- 标识符通常使用反引号。
- 主键 ID 使用 `bigint`。
- 时间字段使用 `datetime`。
- 表和字段使用 `COMMENT`。
- `del_flag` 常见写法为 `tinyint(1) NOT NULL DEFAULT '0' COMMENT '删除标识(0-正常,1-删除)'`。
- 字符串字段优先匹配同版本文件的字符集和排序规则。

## 核心模板

```sql
CREATE TABLE `udp_module_xxx` (
  `id` bigint NOT NULL COMMENT '主键ID',
  `name` varchar(128) NOT NULL COMMENT '名称',
  `code` varchar(64) DEFAULT NULL COMMENT '编码',
  `status` tinyint(1) NOT NULL DEFAULT '1' COMMENT '状态(1-启用,0-停用)',
  `remark` varchar(512) DEFAULT NULL COMMENT '备注',
  `create_user` bigint DEFAULT NULL COMMENT '创建人',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_user` bigint DEFAULT NULL COMMENT '更新人',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `del_flag` tinyint(1) NOT NULL DEFAULT '0' COMMENT '删除标识(0-正常,1-删除)',
  `tenant_id` bigint DEFAULT NULL COMMENT '租户ID',
  `record_sort` int DEFAULT NULL COMMENT '排序',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_module_xxx_code_tenant` (`code`, `tenant_id`, `del_flag`),
  KEY `idx_module_xxx_tenant_status` (`tenant_id`, `status`)
) COMMENT='XXX管理';
```

字段、索引和默认值必须按实际业务调整；模板只提供 UDP 管理表的基础骨架。
