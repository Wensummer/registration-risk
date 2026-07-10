# 路由规则

新增前先检查现有 admin 路由和动态菜单逻辑。

保持：

- path 与同级模块命名一致。
- component 路径与菜单 URL 可映射。
- meta 与菜单、权限行为一致。

后台内置应用通常使用后端菜单动态生成路由。菜单 URL 会映射到：

```text
../views{menu.url}/index.vue
```

例如：

```text
菜单 URL: /biz/llm-api-key
页面文件: udp-web/apps/admin/src/views/biz/llm-api-key/index.vue
```

因此新增菜单 SQL 时，前端页面目录必须与菜单 URL 对齐。

## 核心模板

```ts
{
  path: '/biz/xxx',
  name: 'BizXxx',
  component: () => import('@/views/biz/xxx/index.vue'),
  meta: {
    title: 'XXX管理',
    icon: 'setting',
    permissions: ['xxx.query'],
  },
}
```

如果项目使用后端菜单动态生成路由，通常不需要手写这段 route；应保证菜单 `url` 和页面目录可按 `../views{url}/index.vue` 映射。

业务功能默认使用 `/biz/{feature}` 和 `views/biz/{feature}`；系统管理功能才使用 `/sys/{feature}` 和 `views/sys/{feature}`。不要新建 `views/business`，当前仓库业务目录约定是 `biz`。
