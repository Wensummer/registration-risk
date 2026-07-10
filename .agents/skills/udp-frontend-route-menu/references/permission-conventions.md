# 前端权限规则

前端按钮权限 key 必须与后端 `@AuthPermission` 一致。

常见动作：

- `xxx.query`
- `xxx.create`
- `xxx.update`
- `xxx.delete`
- `xxx.export`
- `xxx.updateStatus`

规则：

- 按钮使用 `v-access:code` 或组件 action 的 `access` 字段。
- 表格行操作也要配置权限。
- 批量按钮权限与对应后端批量接口一致。
- 菜单 SQL 中的按钮权限记录也使用同一组 key。

## 核心模板

```vue
<Button v-access="'xxx.create'" @click="openCreate">
  新增
</Button>

<Button v-access="'xxx.export'" @click="handleExport">
  导出
</Button>

<IconActionGroup
  :actions="[
    { key: 'edit', label: '编辑', access: 'xxx.update', onClick: () => openEdit(row) },
    { key: 'delete', label: '删除', access: 'xxx.delete', danger: true, onClick: () => handleDelete(row) },
  ]"
/>
```

权限 key 必须和后端 `@AuthPermission("xxx.update")`、菜单按钮初始化 SQL 保持同一个字符串。
