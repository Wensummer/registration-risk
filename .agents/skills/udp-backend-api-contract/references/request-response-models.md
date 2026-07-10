# Request / Response 模型

模型放在 `admin-api` 的 `model` 包中，命名保持动作清晰：

- `SaveXxxRequest`
- `UpdateXxxRequest`
- `QueryXxxRequest`
- `QueryXxxResponse`
- `DeleteXxxRequest`
- `SaveXxxResponse`
- `UpdateXxxResponse`
- `DeleteXxxResponse`

规则：

- 默认使用 Lombok `@Data`。
- 需要继承保存请求时，`UpdateXxxRequest extends SaveXxxRequest` 是可接受模式。
- 有构造器/Builder 需求时再使用 `@NoArgsConstructor`、`@AllArgsConstructor`、`@SuperBuilder`。
- 字段注释使用中文业务含义。
- 前端需要展示的字段进入 `QueryXxxResponse`。
- 前端查询条件进入 `QueryXxxRequest`。
- 不要把 DO 直接暴露给前端。

## 核心模板

```java
@Data
public class SaveXxxRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 名称
     */
    private String name;

    /**
     * 状态：1-启用；0-停用
     */
    private Integer status;
}

@Data
public class UpdateXxxRequest extends SaveXxxRequest {

    private static final long serialVersionUID = 1L;

    /**
     * 主键 ID
     */
    private Long id;
}

@Data
public class QueryXxxRequest implements Serializable {

    private static final long serialVersionUID = 1L;

    /**
     * 关键词
     */
    private String keyword;

    /**
     * 状态
     */
    private Integer status;
}

@Data
public class QueryXxxResponse implements Serializable {

    private static final long serialVersionUID = 1L;

    private Long id;
    private String name;
    private Integer status;
    private LocalDateTime createTime;
}
```

字段以实际 SQL 和页面需求为准；模板只表达分层和命名方式。
