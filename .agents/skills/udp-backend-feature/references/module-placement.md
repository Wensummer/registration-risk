# 模块放置规则

框架后台管理功能优先遵循角色管理的 `admin-api` / `admin-core` 拆分：

```text
udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-api
└── src/main/java/com/hx/udp/{module}
    ├── feign/
    └── model/

udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-core
└── src/main/java/com/hx/udp/{module}
    ├── controller/
    ├── service/
    │   └── impl/
    ├── mapper/
    │   └── entity/
    └── model/
```

典型职责：

- `admin-api`：外部契约，包含 FeignClient、Request、Response。
- `admin-core`：内部实现，包含 Controller、Service、ServiceImpl、Mapper、DO、ExcelModel。

## 生成位置硬约束

完整后台管理功能默认使用下面的完整模块路径，不要省略中间目录：

```text
admin-api:
udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-api/src/main/java/com/hx/udp/{module}/
├── feign/{Entity}FeignClient.java
└── model/{Action}{Entity}Request.java
└── model/{Action}{Entity}Response.java

admin-core:
udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-core/src/main/java/com/hx/udp/{module}/
├── controller/{Entity}Controller.java
├── service/{Entity}Service.java
├── service/impl/{Entity}ServiceImpl.java
├── mapper/{Entity}Mapper.java
├── mapper/entity/{Entity}DO.java
└── model/{Entity}ExcelModel.java
```

如果用户指定插件、扩展或微服务模块，先读取同类模块目录，再按同类模块结构生成；不要把插件代码误放到 framework admin。

插件或扩展模块不要强行套 admin 目录，先查最近似的 `udp-framework-plugin` 或 `udp-extension` 模块，保持它的既有包结构。

注意：路径必须写全。不要误写成：

```text
udp-backend/udp-framework/udp-framework-admin-api
```

正确路径包含中间的 `udp-framework-admin`：

```text
udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-api
```
