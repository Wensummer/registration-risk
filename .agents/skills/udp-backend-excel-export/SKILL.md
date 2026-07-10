---
name: udp-backend-excel-export
description: Use for UDP backend Excel export: Excel models, selected-field export, export service methods, and frontend export button contracts. Use also for Chinese prompts like Excel 导出, 导出接口, 按选择字段导出, ExcelModel.
---

# UDP Backend Excel Export

Use this skill when a backend feature needs Excel export.

Before implementation, read the relevant reference files listed below.

## Rules

- Add export only when the user or existing frontend page requires it.
- Keep Excel model classes in the core module's `model` package when nearby modules do.
- Use existing UDP Excel utilities and selected-field patterns.
- Reuse the same query request and filters as the list page.
- Do not invent export-only fields that are not available from backend data.

## References

- Excel model: `references/excel-model.md`
- Selected fields: `references/selected-fields-export.md`
- Export service: `references/export-service.md`
