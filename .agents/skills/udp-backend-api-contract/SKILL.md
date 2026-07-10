---
name: udp-backend-api-contract
description: Use for UDP admin-api contracts: Feign clients, Request/Response models, pagination, batch, status, and export contracts. Use also for Chinese prompts like 接口契约, FeignClient, 请求响应模型, 分页接口, 批量接口, 导出接口.
---

# UDP Backend API Contract

Use this skill for `udp-framework-admin-api` Feign clients and request/response models.

Before implementation, read the relevant reference files listed below.

## Placement

```text
udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-api/src/main/java/com/hx/udp/{module}/
├── feign/{Entity}FeignClient.java
└── model/{Action}{Entity}Request.java
└── model/{Action}{Entity}Response.java
```

## Rules

- Feign clients return `Result<T>` except file export methods when existing style returns `void`.
- Pagination uses `PageParam<QueryXxxRequest>` and returns `Result<PageResult<QueryXxxResponse>>`.
- Use `@RequestBody(required = false)` only when nearby code supports nullable body behavior.
- Keep request and response DTOs in the `model` package.
- Prefer action-specific classes: `SaveXxxRequest`, `UpdateXxxRequest`, `QueryXxxRequest`, `DeleteXxxRequest`.
- Batch operations use explicit request classes such as `DeleteBatchXxxRequest`.

## References

- Feign: `references/feign-client.md`
- Models: `references/request-response-models.md`
- Pagination: `references/pagination-contract.md`
- Batch: `references/batch-contract.md`
