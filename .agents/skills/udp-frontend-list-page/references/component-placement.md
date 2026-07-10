# 组件放置规则

通用可复用组件放在 `udp-web/packages/component-ui/src`，并从 `udp-web/packages/component-ui/src/index.ts` 导出。

页面或领域专属组件放在页面旁边，例如：

```text
udp-web/apps/admin/src/views/sys/role/components/
```

## 通用组件

适合进入 `component-ui`：

- `BusinessPageTabs`
- `BusinessFilterBar`
- `BusinessAlert`
- `MetricCardGrid`
- `IconActionGroup`

判断标准：组件不绑定具体业务对象，能被多个后台页面复用。

## 页面专属组件

适合放在页面 `components` 目录：

- `RoleInfoCell`
- `RoleTypeTag`
- 页面专属告警构造逻辑。
- 页面专属统计项构造逻辑。

判断标准：组件名称、字段、枚举或行为绑定具体业务对象。
