# PostgreSQL DDL 注意事项

PostgreSQL 脚本以 `deploy/pg/{version}` 下的现有文件为格式基准。

注意：

- 表和字段注释使用 `COMMENT ON TABLE`、`COMMENT ON COLUMN`。
- 时间字段类型要匹配现有脚本。
- 为了跨数据库一致，布尔语义字段通常仍用小整数表示。
- 不要使用 MySQL 反引号。
