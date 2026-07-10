# Service 规则

Service 接口负责定义业务能力，返回裸类型，便于 Service 之间复用。

- 同模块已有 MyBatis-Plus 风格时，继承 `IService<XxxDO>`。
- 不返回 `Result<T>`。
- 方法名带业务对象，例如 `createXxx`、`updateXxx`、`queryPageXxx`。
- 写操作的事务放在 ServiceImpl 方法上。

常见方法：

```java
SaveXxxResponse createXxx(SaveXxxRequest request);

UpdateXxxResponse updateXxx(UpdateXxxRequest request);

PageResult<QueryXxxResponse> queryPageXxx(PageParam<QueryXxxRequest> page);

DeleteXxxResponse deleteXxx(DeleteXxxRequest request);

Void deleteBatchXxx(DeleteBatchXxxRequest request);
```
