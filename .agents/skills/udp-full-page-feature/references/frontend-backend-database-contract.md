# 数据库 / 后端 / 前端契约检查

完整功能交付前检查：

- SQL 表字段与 DO 字段、`@TableField` 对齐。
- DO 字段与 Response 转换逻辑对齐。
- Request 校验与数据库必填、前端表单校验一致。
- 前端 API 路径与 Controller `@RequestMapping`、方法路径一致。
- 前端表格字段、筛选字段与后端 QueryRequest 一致。
- 枚举值在 SQL 注释、后端模型、前端 tag/select 中一致。
- 前端按钮权限 key 与后端 `@AuthPermission` 一致。
- 菜单 URL 与前端页面目录一致。
- 敏感字段不在查询响应中泄露原始值。
