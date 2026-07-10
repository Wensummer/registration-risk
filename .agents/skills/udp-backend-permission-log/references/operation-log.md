# 操作日志常量

ServiceImpl 中推荐定义模块名和操作常量：

```java
private static final String MODEL_NAME = "xxx管理";
private static final String LOG_CREATE = "创建";
private static final String LOG_UPDATE = "更新";
private static final String LOG_DELETE = "删除";
private static final String LOG_BATCH_DELETE = "批量删除";
private static final String LOG_QUERY = "查询";
private static final String LOG_PAGE = "分页查询";
```

规则：

- `MODEL_NAME` 使用中文模块名。
- 写操作成功后记录 info。
- 数据库写入失败时记录 warn。
- 非预期异常记录 error，并把异常对象作为最后一个参数。
- 日志参数优先使用 `key=value` 形式。
