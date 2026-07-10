# 批量接口契约

批量接口必须使用明确的 DTO，不要直接收裸数组，除非同模块已有强约定。

推荐字段：

```java
private List<Long> ids;
```

规则：

- DTO 命名：`DeleteBatchXxxRequest`、`BatchUpdateXxxStatusRequest`。
- 集合字段命名要表达业务含义，例如 `ids`、`roleIds`、`userIds`。
- 空集合校验放在 Service 层，Controller 不承担业务校验。
- 删除、启停、批量状态变更必须在前端做二次确认。
- 批量操作成功后，前端清空表格选择并刷新列表。
