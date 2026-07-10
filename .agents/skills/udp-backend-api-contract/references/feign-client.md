# FeignClient 规则

以角色管理为基准：

- 放在 `udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-api/src/main/java/com/hx/udp/{module}/feign/`。
- 命名为 `{Entity}FeignClient`。
- 使用 `@FeignClient(name = "${feign.platform-service-name:udp-platform}", contextId = "xxxFeignClient")`。
- 方法优先使用 `@PostMapping`。
- Controller 在 `admin-core` 中实现这个 Feign 接口。
- 常规返回值使用 `Result<T>`。
- 导出方法可按现有风格返回 `void`。

常见方法：

- `/create`
- `/update`
- `/page`
- `/delete`
- `/deleteBatch`
- `/update/status`
- `/excel/export`

路径防错：

- 正确：`udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-api/...`
- 错误：`udp-backend/udp-framework/udp-framework-admin-api/...`

## 核心模板

```java
@FeignClient(
    name = "${feign.platform-service-name:udp-platform}",
    contextId = "xxxFeignClient"
)
public interface XxxFeignClient {

    @PostMapping("/api/xxx/create")
    Result<SaveXxxResponse> createXxx(@RequestBody SaveXxxRequest request);

    @PostMapping("/api/xxx/update")
    Result<UpdateXxxResponse> updateXxx(@RequestBody UpdateXxxRequest request);

    @PostMapping("/api/xxx/page")
    Result<PageResult<QueryXxxResponse>> queryPageXxx(
        @RequestBody(required = false) PageParam<QueryXxxRequest> page
    );

    @PostMapping("/api/xxx/delete")
    Result<DeleteXxxResponse> deleteXxx(@RequestBody DeleteXxxRequest request);

    @PostMapping("/api/xxx/deleteBatch")
    Result<DeleteXxxResponse> deleteBatchXxx(@RequestBody DeleteBatchXxxRequest request);

    @PostMapping("/api/xxx/update/status")
    Result<UpdateXxxResponse> updateXxxStatus(@RequestBody UpdateXxxStatusRequest request);
}
```

如果项目同类 FeignClient 已经有 `path`、`url`、`fallbackFactory` 或统一常量写法，优先跟随现有模式。
