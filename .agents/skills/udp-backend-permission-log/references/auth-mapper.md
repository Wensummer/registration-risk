# AuthMapper 规则

`@AuthMapper` 用于把权限扫描和 Mapper 方法绑定起来，通常写在 Controller 的 `@AuthPermission` 中。

常见 mapper 方法：

- `selectPage`
- `selectList`
- `updateById`
- `delete`

规则：

- `mapperClassName` 必须使用完整类名。
- `mapperMethod` 必须写真实存在或框架提供的方法名。
- 查询接口通常绑定 `selectPage`、`selectList`。
- 更新接口通常绑定 `updateById` 或实际更新方法。
- 删除接口通常绑定 `delete`。
