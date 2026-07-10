# Controller 规则

Controller 负责请求入口、权限注解、调用 Service、包装 `Result<T>`。

- `@RestController`
- `@RequestMapping("/api/xxx")`
- 如果存在 FeignClient，Controller 实现该接口。
- 方法使用 `@PostMapping`。
- 请求体使用 `@RequestBody`。
- 返回 `Result.success(service.method(...))`。
- Service 返回裸类型，Controller 负责包装 `Result`。
- 权限注解按 `udp-backend-permission-log` 规则添加。

示例：

```java
@RestController
@RequestMapping("/api/xxx")
public class XxxController implements XxxFeignClient {

    @Resource
    private XxxService xxxService;

    @Override
    @PostMapping("/page")
    public Result<PageResult<QueryXxxResponse>> page(@RequestBody PageParam<QueryXxxRequest> page) {
        return Result.success(xxxService.queryPageXxx(page));
    }
}
```
