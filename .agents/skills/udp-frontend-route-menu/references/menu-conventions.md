# 菜单规则

菜单记录通常通过 SQL 或后端菜单管理维护。新增页面时要和 `udp-database-design` 协同。

规则：

- 菜单名称面向业务用户，简短清晰。
- 页面菜单 `menu_type = 1`。
- 按钮权限 `menu_type = 2`。
- 页面菜单 URL 必须映射到前端页面路径。
- `parent_id`、`parent_codes` 要参考目标父级菜单。
- `application_id` 要与后台管理应用保持一致。

## 菜单和按钮 SQL 骨架

```sql
-- 页面菜单
INSERT INTO udp_sys_menu (
  id,
  parent_id,
  parent_codes,
  menu_name,
  menu_code,
  menu_type,
  url,
  component,
  permission,
  application_id,
  record_sort,
  create_time,
  update_time,
  del_flag,
  tenant_id
) VALUES (
  ${menuId},
  ${parentId},
  '${parentCodes}',
  'XXX管理',
  'xxx',
  1,
  '/sys/xxx',
  NULL,
  'xxx.query',
  ${applicationId},
  ${recordSort},
  NOW(),
  NOW(),
  0,
  ${tenantId}
);

-- 按钮权限
INSERT INTO udp_sys_menu (
  id,
  parent_id,
  parent_codes,
  menu_name,
  menu_code,
  menu_type,
  permission,
  application_id,
  record_sort,
  create_time,
  update_time,
  del_flag,
  tenant_id
) VALUES
  (${createId}, ${menuId}, '${buttonParentCodes}', '新增', 'xxx.create', 2, 'xxx.create', ${applicationId}, 1, NOW(), NOW(), 0, ${tenantId}),
  (${updateId}, ${menuId}, '${buttonParentCodes}', '编辑', 'xxx.update', 2, 'xxx.update', ${applicationId}, 2, NOW(), NOW(), 0, ${tenantId}),
  (${deleteId}, ${menuId}, '${buttonParentCodes}', '删除', 'xxx.delete', 2, 'xxx.delete', ${applicationId}, 3, NOW(), NOW(), 0, ${tenantId}),
  (${exportId}, ${menuId}, '${buttonParentCodes}', '导出', 'xxx.export', 2, 'xxx.export', ${applicationId}, 4, NOW(), NOW(), 0, ${tenantId});
```

字段名、时间函数、主键生成方式和 `menu_type` 取值必须以同版本 deploy SQL 中已有菜单初始化脚本为准；这个模板只表达页面菜单和按钮权限的对应关系。
