# 前端实施流程

1. 先读现有页面、API 文件、路由和同类模块。
2. 列表页优先参考角色管理页的新规范。
3. 创建或更新 API wrapper 和类型。
4. 实现页面和页面专属 components。
5. 新增/编辑使用抽屉或弹窗时，保持打开、回填、提交、关闭、刷新流程清晰。
6. 按需接入路由、菜单元数据和按钮权限。
7. 整理前端人工确认项，包括页面交互、接口字段、路由菜单和按钮权限。

如用户明确要求运行验证命令，再按用户指定范围执行，并说明命令结果。

## 生成位置硬约束

完整后台管理前端默认使用下面的位置。业务功能默认放在 `biz` 目录；系统管理功能才放在 `sys` 目录。

```text
业务 API wrapper:
udp-web/apps/admin/src/api/biz/{feature}/index.ts
udp-web/apps/admin/src/api/biz/{feature}/types.ts

业务页面入口:
udp-web/apps/admin/src/views/biz/{feature}/index.vue

业务页面专属组件:
udp-web/apps/admin/src/views/biz/{feature}/components/

业务页面专属类型或工具:
udp-web/apps/admin/src/views/biz/{feature}/types.ts
udp-web/apps/admin/src/views/biz/{feature}/utils.ts
```

示例：

```text
菜单 URL: /biz/llm-api-key
API wrapper: udp-web/apps/admin/src/api/biz/llm-api-key/index.ts
页面入口: udp-web/apps/admin/src/views/biz/llm-api-key/index.vue
组件目录: udp-web/apps/admin/src/views/biz/llm-api-key/components/
```

系统管理页面示例：

```text
菜单 URL: /sys/role
页面入口: udp-web/apps/admin/src/views/sys/role/index.vue
```

如果现有同类业务模块使用其他目录，优先跟随同类模块；否则新增业务代码使用 `biz`，不要新建 `business` 或误放到 `sys`。

## API wrapper 核心模板

分页接口必须保持 `PageParam<QueryXxxRequest>` 结构，不要把查询条件和分页参数平铺到同一层。

```ts
export interface QueryXxxRequest {
  keyword?: string;
  status?: number;
}

export interface QueryXxxResponse {
  id: string;
  name: string;
  status: number;
  createTime?: string;
}

export interface PageParam<T> {
  current: number;
  size: number;
  model?: T;
}

export function queryXxxPage(params: PageParam<QueryXxxRequest>) {
  return request.post<PageResult<QueryXxxResponse>>('/api/xxx/page', params);
}

export function createXxx(data: SaveXxxRequest) {
  return request.post<SaveXxxResponse>('/api/xxx/create', data);
}

export function updateXxx(data: UpdateXxxRequest) {
  return request.post<UpdateXxxResponse>('/api/xxx/update', data);
}

export function deleteXxx(data: DeleteXxxRequest) {
  return request.post<DeleteXxxResponse>('/api/xxx/delete', data);
}
```

列表页调用分页时：

```ts
await queryXxxPage({
  current: pagination.current,
  size: pagination.size,
  model: {
    keyword: query.keyword,
    status: query.status,
  },
});
```

`request.post`、`PageResult`、分页字段名以现有 API wrapper 为准；模板只强调请求层级和接口分工。
