# 比翼框架迁移翼构操作指南（vue3）

## 1. 克隆项目代码

通过 git clone 拉取翼构框架代码。例如标品仓库地址：`http://10.1.160.67/CodeGroup-yx6374/bp-yhdz-ht.git`

## 2. 按迁移文档改造

参照《比翼框架改造 —> 迁移翼构文档》第 15、16 点，修改 `udp-web/apps/admin` 模块。（如迁移的是标品项目，已完成修改，无需再次操作。）

## 3. 迁移比翼模块

将比翼 Vue2 代码文件夹（排除 `.git`、`node_modules`）整体放入翼构项目的 `udp-web/apps` 目录下，取名 `项目-v2`（如 `wggl-v2`）。同时新建一个 `项目-v3` 的文件夹（如 `wggl-v3`），用于 AI 迁移。

## 4. 配置菜单

### 4.1 配置静态路由

在代码目录 `src/router/routes/index.ts` 中添加静态路由。可基于原比翼菜单平铺数据，使用 `convertMenu.cjs` 脚本完成菜单格式转化，并将结果导入后端库。（由于各项目菜单结构存在差异，菜单配置完成后务必逐项验证，确保菜单层级、路由跳转和按钮权限均正常。）

### 4.2 线上环境创建菜单

在翼构部署的线上环境中，进入"应用菜单"模块：

- **新建应用**：appCode 需与《迁移翼构文档》16.4 节保持一致。
- **新建菜单**：URL 填写项目启动地址（部署后需改为实际部署地址）。

### 4.3 菜单配置注意事项

1. **详情页菜单归属**：新建详情页菜单时，应建在对应的功能分类下，不要建在父级菜单目录下。
2. **按钮权限一致性**：
   - 若使用 `convertMenu.cjs` 脚本完成菜单转化并导入后端库，按钮权限使用导入的 `permissionCode`，无需修改。
   - 若在线上环境手动新增菜单，需先查看详情接口返回的按钮权限字段，确保与实际配置一致，避免两者不匹配。

## 5. AI 迁移提示词

### 5.1 接口迁移规则

- 迁移接口时不许随意更改接口名
- 不同接口对应不同的路径前缀
- 按照路径前缀的数据返回格式 `body` 或 `data` 来判断接口返回数据的层级

### 5.2 样式与组件规范

- **不要写行内样式**
- 组件尽量使用通用的 Form、Table 组件
- 使用 `@udp/component-ui` 的 Drawer 组件替代 `el-drawer`， 不用原生 ElDrawer
- `el-cascader`、`el-date-picker`（date、daterange、datetime 类型）、`el-select`、`el-select-v2`、`el-time-picker`、`el-tree-select`、`el-tooltip`
`el-dropdown` 都要加 `:teleported="false"` `:popper-options="{ strategy: 'fixed' }"`
- 公用 Search 组件要加属性 `:teleported="false"`
- 公用 Table 组件要加 `:pagination-teleported="false"`

### 5.3 页面布局规范

- 页面统一使用 **MainContainer + EventCategoryTree + Search + Table** 的布局结构

### 5.4 功能迁移要求

- 查找 `项目-v2` 对应页面迁移功能
- 不许省略功能步骤，难度大的也要实现


- **用户信息统一管理**：检查 `项目-v2` 中是否有将 `userId`、`userName`、`deptId` 单独存入 `localStorage`/`sessionStorage` 的操作，如有需移除。`userId`、`userName`、`deptId` 统一从 `localStorage` 中的 `userInfo` 对象中获取。
- **脱敏配置**：参考 `udp-web/apps/wggl-v3/src/views/wgyManage/index.vue` 中 `idCardChange` 的逻辑实现。
- **Token 统一**：将 `项目-v2` 中所有通过 `localStorage`/`sessionStorage` 读取 token 的地方，统一改为读取 `sub-app-token`；同时检查 Vuex store 中是否有 token 相关的读取，一并处理。