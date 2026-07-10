# Deploy 目录规则

`deploy` 目录按“数据库类型 / UDP 版本”组织，生成 SQL 前必须先确认这两个维度。

```text
deploy/
├── dm/udp810|udp811|udp812|udp813
├── kb/udp811|udp812|udp813
├── mysql/udp810|udp811|udp812|udp813
└── pg/udp811|udp812|udp813
```

新增 SQL 时使用：

```text
deploy/{dbType}/{version}/{module-file}.sql
```

执行规则：

1. 先确认数据库类型：`mysql`、`dm`、`pg`、`kb`。
2. 再确认版本目录：如 `udp813`、`udp814`。
3. 检查 `deploy/{dbType}/{version}/` 是否存在。
4. 如果不存在，创建该版本目录。
5. 如果存在，直接在该目录新增模块 SQL 文件。
6. 多数据库脚本只为用户明确要求的数据库类型生成，不默认四套全生成。

当前仓库已存在的最新版本是 `udp813`。如果用户没有给版本，但明确是新功能试跑，可以优先询问；若不能中断，可临时采用 `udp813` 并在结果中说明假设。
