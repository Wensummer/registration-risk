# 后端实施流程

推荐顺序：

1. 定位模块根目录和 Java 包名。
2. 先读同类模块，后台管理 CRUD 优先参考角色管理。
3. 确认表结构和 DO 字段是否已存在。
4. 在 `admin-api` 中定义 FeignClient、Request、Response。
5. 在 `admin-core` 中定义 DO、Mapper。
6. 实现 Service 接口和 ServiceImpl。
7. 实现 Controller，并在适合时实现 FeignClient 接口。
8. 补 `@AuthPermission`、`@AuthMapper`、`UdpLogger`。
9. 如前端需要导出，再补 ExcelModel 和 export 方法。
10. 整理后端改动文件、契约检查结果和需要人工确认的事项。

关键原则：

- Controller 包装 `Result<T>`。
- Service 返回裸类型。
- 写操作加 `@Transactional(rollbackFor = Exception.class)`。
- 禁止手写 SQL、Mapper XML 和 MyBatis 注解 SQL。
- 查询/更新优先使用 `LambdaQueryWrapper`、`LambdaUpdateWrapper`。
