# Mapper 规则

Mapper 默认放在 `admin-core` 的 `mapper` 包中，实体放在 `mapper/entity` 包中。

推荐模式：

```java
@Mapper
public interface XxxMapper extends BaseMapperX<XxxDO> {
}
```

规则：

- 优先继承 `BaseMapperX<XxxDO>`。
- 不写 Mapper XML。
- 不使用 `@Select`、`@Update`、`@Delete`、`@Insert`。
- 复杂查询先用 `LambdaQueryWrapper`，确实无法表达时再和用户确认。
