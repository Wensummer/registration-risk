---
name: udp-backend-core-crud
description: Use for UDP admin-core CRUD implementation: Controller, Service, ServiceImpl, Mapper, pagination, writes, status changes, wrappers, and Result handling. Use also for Chinese prompts like 后端 CRUD, Controller, ServiceImpl, Mapper, 分页查询, 新增修改删除.
---

# UDP Backend Core CRUD

Use this skill for `udp-framework-admin-core` CRUD implementation.

Before implementation, read the relevant reference files listed below.

## Placement

```text
udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-core/src/main/java/com/hx/udp/{module}/
├── controller/{Entity}Controller.java
├── service/{Entity}Service.java
├── service/impl/{Entity}ServiceImpl.java
├── mapper/{Entity}Mapper.java
└── mapper/entity/{Entity}DO.java
```

## Rules

- Controller handles request mapping and `Result<T>` wrapping.
- Service returns raw business types, not `Result<T>`.
- ServiceImpl uses `@Service`.
- Use `@Resource` for injection.
- Use `@Transactional(rollbackFor = Exception.class)` on write methods.
- Use `UdpRuntimeException` with existing `ErrorCode` values.
- Use `UdpLogger` instead of `log`.
- Use `BaseMapperX`, `LambdaQueryWrapper`, and `LambdaUpdateWrapper`.
- Do not add handwritten SQL, mapper XML, or MyBatis annotations unless the user explicitly approves a different pattern.

## References

- Controller: `references/controller.md`
- Service: `references/service.md`
- ServiceImpl: `references/service-impl.md`
- Mapper: `references/mapper.md`
- Query/update wrappers: `references/query-update-wrapper.md`
