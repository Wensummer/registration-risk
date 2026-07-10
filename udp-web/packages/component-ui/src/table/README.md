# BaseTable 通用表格组件

基于 Element Plus `el-table` 封装的通用表格组件，提供丰富的功能和灵活的配置选项。

## 特性

- 🚀 **简单易用**: 只需传入 `columns` 和 `data` 即可快速渲染表格
- 🔧 **功能丰富**: 支持选择、排序、分页、工具栏等功能
- 🎨 **高度可定制**: 支持插槽、自定义渲染等
- 📱 **响应式**: 支持自适应布局
- 🔌 **配套 Hook**: 提供 `useTable` Hook 处理复杂逻辑
- ⚙️ **列设置**: 支持列显隐控制和拖拽排序

## 基础用法

```vue
<template>
  <BaseTable :data="data" :columns="columns" />
</template>

<script setup>
import BaseTable from '#/components/BaseTable';

const data = [
  { id: 1, name: '张三', age: 25 },
  { id: 2, name: '李四', age: 30 },
];

const columns = [
  { prop: 'name', label: '姓名' },
  { prop: 'age', label: '年龄' },
];
</script>
```

## 完整功能示例

```vue
<template>
  <Table
    :data="data"
    :columns="columns"
    :loading="loading"
    :pagination="pagination"
    selection
    show-index
    show-action
    show-toolbar
    show-pagination
    @refresh="handleRefresh"
    @selection-change="handleSelectionChange"
    :on-add="handleAdd"
    :on-edit="handleEdit"
    :on-delete="handleDelete"
  >
    <!-- 自定义状态列 -->
    <template #status="{ row }">
      <el-tag :type="row.status === 1 ? 'success' : 'danger'">
        {{ row.status === 1 ? '启用' : '禁用' }}
      </el-tag>
    </template>
  </Table>
</template>
```

## 列设置功能

表格组件内置了列设置功能，支持：

- 🎯 **列显隐控制**: 通过复选框控制列的显示和隐藏
- 🔄 **拖拽排序**: 拖拽调整列的显示顺序
- 🔒 **固定列保护**: 固定列和必须列无法隐藏或移动
- 💾 **设置保存**: 保存用户的列设置偏好

### 启用列设置

只需要设置 `show-toolbar` 属性即可启用列设置功能：

```vue
<template>
  <Table :data="data" :columns="columns" show-toolbar show-setting />
</template>
```

### 列配置说明

```typescript
const columns = [
  {
    prop: 'name',
    label: '姓名',
    fixed: true, // 固定列，无法拖拽排序
  },
  {
    prop: 'email',
    label: '邮箱',
    hidden: false, // 控制列的初始显隐状态
  },
  {
    prop: 'phone',
    label: '手机号',
    width: 150, // 列宽会在设置面板中显示
  },
];
```

### 列设置特性

- **必须列**: `selection`、`index`、`action` 类型的列以及 `id`、`name`、`title` 等关键字段会被标记为必须列，无法隐藏
- **固定列**: 设置了 `fixed` 属性的列无法拖拽移动位置
- **批量操作**: 支持全选、全不选、重置等批量操作
- **变更确认**: 关闭设置面板时如有未保存的更改会提示确认
- **即时生效**: 保存设置后立即更新表格显示

### 使用示例

```vue
<template>
  <Table
    :data="tableData"
    :columns="columns"
    show-toolbar
    show-setting
    show-refresh
    selection
    show-pagination
  />
</template>

<script setup>
const columns = [
  { prop: 'id', label: 'ID', width: 80, fixed: 'left' },
  { prop: 'name', label: '姓名', width: 120 },
  { prop: 'email', label: '邮箱', width: 200 },
  { prop: 'phone', label: '手机号', width: 150, hidden: true }, // 默认隐藏
  { prop: 'department', label: '部门', width: 120 },
  { prop: 'status', label: '状态', width: 100 },
];
</script>
```

## 使用 useTable Hook

```vue
<template>
  <Table
    :data="data"
    :columns="columns"
    :loading="loading"
    :pagination="pagination"
    selection
    show-pagination
    @refresh="refresh"
    @selection-change="handleSelectionChange"
    @size-change="handleSizeChange"
    @current-page-change="handleCurrentPageChange"
    :on-delete="deleteRow"
    :on-batch-delete="batchDelete"
  />
</template>

<script setup>
import { useTable } from '#/hooks/useTable';
import BaseTable from '#/components/BaseTable';

const columns = [
  { prop: 'name', label: '姓名' },
  { prop: 'email', label: '邮箱' },
  { prop: 'status', label: '状态' },
];

// 配置 API
const api = {
  list: (params) => axios.get('/api/users', { params }),
  delete: (id) => axios.delete(`/api/users/${id}`),
  batchDelete: (ids) => axios.post('/api/users/batch-delete', { ids }),
};

// 使用 Hook
const {
  loading,
  data,
  pagination,
  refresh,
  deleteRow,
  batchDelete,
  handleSizeChange,
  handleCurrentPageChange,
  handleSelectionChange,
} = useTable({
  api,
  initParams: { status: 1 },
});
</script>
```

## Props 属性

### 基础属性

| 属性    | 类型                              | 默认值      | 说明           |
| ------- | --------------------------------- | ----------- | -------------- |
| data    | `TableData[]`                     | `[]`        | 表格数据       |
| columns | `TableColumn[]`                   | `[]`        | 列配置         |
| loading | `boolean`                         | `false`     | 加载状态       |
| border  | `boolean`                         | `true`      | 是否显示边框   |
| stripe  | `boolean`                         | `true`      | 是否显示斑马纹 |
| size    | `'large' \| 'default' \| 'small'` | `'default'` | 表格尺寸       |

### 功能配置

| 属性           | 类型      | 默认值  | 说明               |
| -------------- | --------- | ------- | ------------------ |
| selection      | `boolean` | `false` | 是否显示多选列     |
| showIndex      | `boolean` | `false` | 是否显示序号列     |
| showAction     | `boolean` | `false` | 是否显示操作列     |
| showToolbar    | `boolean` | `false` | 是否显示工具栏     |
| showRefresh    | `boolean` | `true`  | 是否显示刷新按钮   |
| showSetting    | `boolean` | `true`  | 是否显示列设置按钮 |
| showLayout     | `boolean` | `true`  | 是否显示布局切换   |
| showPagination | `boolean` | `false` | 是否显示分页       |

### 回调函数

| 属性          | 类型                   | 说明             |
| ------------- | ---------------------- | ---------------- |
| onAdd         | `() => void`           | 新增按钮点击回调 |
| onEdit        | `(row, index) => void` | 编辑按钮点击回调 |
| onView        | `(row, index) => void` | 查看按钮点击回调 |
| onDelete      | `(row, index) => void` | 删除按钮点击回调 |
| onBatchDelete | `(rows) => void`       | 批量删除回调     |

## 列配置 (TableColumn)

```typescript
interface TableColumn {
  prop?: string; // 字段名
  label?: string; // 列标题
  width?: string | number; // 列宽度
  minWidth?: string | number; // 最小宽度
  fixed?: boolean | 'left' | 'right'; // 固定列
  sortable?: boolean | 'custom'; // 是否可排序
  align?: 'left' | 'center' | 'right'; // 对齐方式
  showOverflowTooltip?: boolean; // 溢出提示
  slot?: string; // 插槽名称
  headerSlot?: string; // 表头插槽名称
  render?: Component | Function; // 自定义渲染函数
  hidden?: boolean; // 是否隐藏（列设置功能）
  // ... 更多 el-table-column 属性
}
```

### 列设置相关属性

- `hidden`: 控制列的显隐状态，`true` 为隐藏，`false` 为显示
- `fixed`: 固定列无法通过拖拽改变位置
- 特殊列类型（`selection`、`index`、`action`）和关键字段会被自动标记为必须列

## 插槽

### 默认插槽

通过 `column.slot` 配置自定义列内容：

```vue
<template #status="{ row, column, $index }">
  <el-tag :type="row.status === 1 ? 'success' : 'danger'">
    {{ row.status === 1 ? '启用' : '禁用' }}
  </el-tag>
</template>
```

### 特殊插槽

- `toolbar`: 工具栏右侧自定义内容
- `action`: 操作列自定义内容

## 事件

| 事件名              | 参数                      | 说明         |
| ------------------- | ------------------------- | ------------ |
| refresh             | -                         | 刷新按钮点击 |
| selection-change    | `selection: TableData[]`  | 选择项变化   |
| size-change         | `size: number`            | 分页大小变化 |
| current-page-change | `page: number`            | 当前页变化   |
| row-click           | `row, column, event`      | 行点击       |
| sort-change         | `{ column, prop, order }` | 排序变化     |

## useTable Hook

### 配置选项

```typescript
interface UseTableOptions {
  api?: {
    list?: (params: any) => Promise<any>;
    delete?: (id: string | number) => Promise<any>;
    batchDelete?: (ids: (string | number)[]) => Promise<any>;
  };
  initParams?: Record<string, any>; // 初始查询参数
  immediate?: boolean; // 是否立即请求
  dataTransform?: (data: any) => { list: TableData[]; total: number };
  beforeRequest?: (params: any) => any;
  afterRequest?: (data: any) => void;
  onError?: (error: any) => void;
}
```

### 返回值

```typescript
const {
  // 状态
  loading, // 加载状态
  data, // 表格数据
  selectedRows, // 选中行
  pagination, // 分页信息
  queryParams, // 查询参数

  // 方法
  getList, // 获取列表
  refresh, // 刷新
  reset, // 重置
  search, // 搜索
  deleteRow, // 删除行
  batchDelete, // 批量删除

  // 事件处理
  handleSizeChange,
  handleCurrentPageChange,
  handleSelectionChange,
  clearSelection,
} = useTable(options);
```

## 样式定制

组件使用 Tailwind CSS 类名，可以通过以下方式自定义样式：

```vue
<style scoped>
:deep(.el-table) {
  /* 自定义表格样式 */
}

:deep(.action-column .cell) {
  /* 自定义操作列样式 */
}
</style>
```

## 完整示例

查看 `#/views/examples/TableExample.vue` 文件获取完整的使用示例。
