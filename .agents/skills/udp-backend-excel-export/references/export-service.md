# 导出服务

导出逻辑应复用列表查询条件，避免导出和页面查询口径不一致。

规则：

- 使用同一个 `QueryXxxRequest` 或导出专用 Request 承载筛选条件。
- 如果前端支持选择字段导出，后端只导出被选择字段。
- DO 或 Response 转为 `XxxExcelModel` 后再写出。
- 使用项目已有 Excel 工具，不重复造导出框架。
- 不为了导出修改分页查询的默认行为。

## 核心模板

```java
@Override
public void exportXxx(ExportXxxRequest request, HttpServletResponse response) {
    QueryXxxRequest query = Optional.ofNullable(request)
        .map(ExportXxxRequest::getQuery)
        .orElseGet(QueryXxxRequest::new);

    List<XxxDO> list = xxxMapper.selectList(buildQueryWrapper(query));
    List<XxxExcelModel> rows = list.stream()
        .map(this::toExcelModel)
        .collect(Collectors.toList());

    List<String> selectedFields = Optional.ofNullable(request)
        .map(ExportXxxRequest::getSelectedFields)
        .orElse(Collections.emptyList());

    excelExportService.export(response, rows, XxxExcelModel.class, selectedFields);
    UdpLogger.info(MODEL_NAME, LOG_EXPORT, "count={}", rows.size());
}
```

`excelExportService.export` 是占位写法；实际使用项目已有 Excel 工具和参数签名。
