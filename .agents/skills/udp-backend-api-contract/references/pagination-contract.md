# 分页接口契约

后端分页接口使用 `PageParam<QueryXxxRequest>`，返回 `PageResult<QueryXxxResponse>`。

常见 Feign 方法：

```java
Result<PageResult<QueryXxxResponse>> page(@RequestBody(required = false) PageParam<QueryXxxRequest> page);
```

返回值必须设置：

- `records`
- `total`
- `current`
- `size`
- `pages`，如果分页对象可直接提供。

规则：

- `QueryXxxRequest` 只放查询条件。
- 当前页和每页数量由 `PageParam` 承载。
- 前端查询时传：

```ts
{
  current,
  size,
  model: {
    keyword,
    status,
  },
}
```

- 如果需要查询全部，优先参考现有模块是否使用 `current = -1` 语义，不要自行发明。
