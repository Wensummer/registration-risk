# 达梦 DDL 注意事项

达梦脚本以 `deploy/dm/{version}` 下的现有文件为格式基准。

注意：

- 标识符是否使用双引号。
- `varchar`、`bigint`、`datetime/timestamp` 的本地写法。
- 表和字段注释通常使用独立的 `COMMENT ON TABLE`、`COMMENT ON COLUMN`。
- 同一模块多数据库脚本要保持字段语义一致。
