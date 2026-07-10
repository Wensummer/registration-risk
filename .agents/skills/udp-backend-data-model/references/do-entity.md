# DO 实体规则

DO 实体放在 `admin-core` 的 `mapper/entity` 包中。

典型写法：

```java
@Data
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@TableName("udp_module_table")
public class XxxDO extends BaseDO implements Serializable {
    @Serial
    private static final long serialVersionUID = 1L;

    @TableId(value = "id", type = IdType.ASSIGN_ID)
    private Long id;
}
```

规则：

- 表名使用 `@TableName("udp_xxx")`。
- 主键使用 `@TableId(value = "id", type = IdType.ASSIGN_ID)`。
- 字段名与数据库字段不完全一致时，显式加 `@TableField("column_name")`。
- 继承 `BaseDO` 时不要重复声明审计、租户、逻辑删除字段。
- 继承 `BaseDO` 且需要 builder 时使用 `@SuperBuilder`，避免父类字段 builder 问题。
- 实体字段必须与 deploy SQL 对齐。
