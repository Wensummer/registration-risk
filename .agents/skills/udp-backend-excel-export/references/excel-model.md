# Excel 模型

Excel 模型通常放在 `admin-core` 的 `model` 包：

```text
udp-framework-admin-core/src/main/java/com/hx/udp/{module}/model/
```

规则：

- 类名通常为 `XxxExcelModel`。
- 使用 EasyExcel 时，字段加 `@ExcelProperty("中文列名")`。
- Excel 字段应来自列表可查询的数据，不要凭空新增。
- 枚举字段导出前应转换为中文展示值。
