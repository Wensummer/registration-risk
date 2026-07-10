# AuthPermission 规则

需要按钮权限或数据权限的 Controller 方法使用 `@AuthPermission`。

示例：

```java
@AuthPermission(value = "role.query", button = true, authMapper = {
    @AuthMapper(mapperClassName = "com.hx.udp.auth.mapper.RoleMapper", mapperMethod = {"selectPage", "selectList"})
})
```

规则：

- 权限 key 与前端按钮 `v-access:code` 保持一致。
- 查询：`xxx.query`
- 新增：`xxx.create` 或按现有模块 `xxx.add`
- 编辑：`xxx.update`
- 删除：`xxx.delete`
- 导出：`xxx.export`
- 启停：`xxx.updateStatus`
- 新模块建议统一用动词全称，除非同模块已有 `add` 风格。
