# SearchBox 搜索组件

基于 @udp/ui 的 Form 组件封装的搜索查询组件，支持收缩展开功能。

## 功能特性

- ✅ **基于 Form 组件**：继承所有表单字段类型和验证功能
- ✅ **收缩展开**：支持收缩/展开模式，优化页面空间利用
- ✅ **灵活配置**：支持自定义搜索项、按钮文本、布局等
- ✅ **插槽支持**：支持自定义搜索字段和操作按钮
- ✅ **即时搜索**：支持字段变化时自动触发搜索
- ✅ **参数映射**：支持字段名与搜索参数名的映射
- ✅ **配套 Hook**：提供 useSearch Hook 处理复杂搜索逻辑

## 基础用法

```vue
<template>
  <SearchBox
    v-model="searchParams"
    :items="searchItems"
    @search="handleSearch"
    @reset="handleReset"
  />
</template>

<script setup>
import { ref } from 'vue';
import { SearchBox } from '#/components/search-box';

const searchParams = ref({});

const searchItems = [
  {
    prop: 'name',
    label: '用户名',
    type: 'input',
    showInCollapsed: true,
    placeholder: '请输入用户名',
  },
  {
    prop: 'status',
    label: '状态',
    type: 'select',
    showInCollapsed: true,
    options: [
      { label: '正常', value: 'active' },
      { label: '禁用', value: 'inactive' },
    ],
  },
  {
    prop: 'createTime',
    label: '创建时间',
    type: 'daterange',
    showInCollapsed: false, // 展开时才显示
  },
];

const handleSearch = (params) => {
  console.log('搜索参数:', params);
  // 执行搜索逻辑
};

const handleReset = (params) => {
  console.log('重置参数:', params);
};
</script>
```

## 高级用法 - 配合 useSearch Hook

```vue
<template>
  <div>
    <SearchBox
      v-model="searchHook.searchParams.value"
      :items="searchItems"
      :loading="searchHook.isLoading.value"
      @search="searchHook.search"
      @reset="searchHook.reset"
    />

    <Table
      :data="tableData"
      :loading="searchHook.isLoading.value"
      @refresh="searchHook.reSearch"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import {
  SearchBox,
  useSearch,
  createSearchItems,
} from '#/components/search-box';
import { getUserList } from '#/api/user';

const tableData = ref([]);

// 创建搜索配置
const searchItems = createSearchItems([
  {
    prop: 'username',
    label: '用户名',
    type: 'input',
    showInCollapsed: true,
  },
  {
    prop: 'status',
    label: '状态',
    type: 'select',
    showInCollapsed: true,
    options: [
      { label: '全部', value: '' },
      { label: '正常', value: 'active' },
      { label: '禁用', value: 'inactive' },
    ],
    defaultValue: '',
  },
  {
    prop: 'role',
    label: '角色',
    type: 'select',
    showInCollapsed: false,
    options: [
      { label: '管理员', value: 'admin' },
      { label: '普通用户', value: 'user' },
    ],
  },
]);

// 使用搜索 Hook
const searchHook = useSearch({
  initialParams: { status: 'active' },
  immediate: true,
  beforeSearch: (params) => {
    // 搜索前处理参数
    console.log('搜索前参数:', params);
    return params;
  },
  afterSearch: async (params) => {
    // 执行实际的搜索 API
    try {
      const response = await getUserList(params);
      tableData.value = response.data.list;
    } catch (error) {
      console.error('搜索失败:', error);
    }
  },
  afterReset: (params) => {
    console.log('重置后参数:', params);
  },
});
</script>
```

## 组件 Props

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `items` | `SearchItemConfig[]` | `[]` | 搜索项配置 |
| `modelValue` | `Record<string, any>` | `{}` | 搜索参数 |
| `showReset` | `boolean` | `true` | 是否显示重置按钮 |
| `showCollapse` | `boolean` | `true` | 是否显示收缩展开按钮 |
| `defaultCollapsed` | `boolean` | `true` | 默认是否收缩 |
| `collapsedRows` | `number` | `1` | 收缩状态下显示的最大行数 |
| `columns` | `number` | `4` | 每行显示的字段数 |
| `searchText` | `string` | `'查询'` | 搜索按钮文本 |
| `resetText` | `string` | `'重置'` | 重置按钮文本 |
| `expandText` | `string` | `'展开'` | 展开按钮文本 |
| `collapseText` | `string` | `'收起'` | 收缩按钮文本 |
| `immediate` | `boolean` | `false` | 是否立即搜索 |
| `labelWidth` | `string` | `'auto'` | 标签宽度 |
| `loading` | `boolean` | `false` | 是否正在搜索 |

## 搜索项配置 (SearchItemConfig)

继承自 Form 组件的 `FormItemConfig`，新增以下属性：

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `showInCollapsed` | `boolean` | `true` | 是否在收缩状态下显示 |
| `searchKey` | `string` | - | 搜索时的字段映射，如果不设置则使用 prop |
| `defaultValue` | `any` | - | 默认值 |

## 组件事件

| 事件名 | 参数 | 说明 |
| --- | --- | --- |
| `update:modelValue` | `(value: SearchParams)` | 搜索参数更新 |
| `search` | `(params: SearchParams)` | 触发搜索 |
| `reset` | `(params: SearchParams)` | 触发重置 |
| `field-change` | `(key: string, value: any, params: SearchParams)` | 字段值变化 |

## 组件方法

通过 ref 可以调用以下方法：

| 方法名 | 参数 | 返回值 | 说明 |
| --- | --- | --- | --- |
| `search` | - | - | 触发搜索 |
| `reset` | - | - | 重置搜索 |
| `setSearchParams` | `(params: SearchParams)` | - | 设置搜索参数 |
| `clearSearchParams` | - | - | 清空搜索参数 |
| `getSearchParams` | - | `SearchParams` | 获取当前搜索参数 |
| `validate` | - | `Promise<boolean>` | 验证表单 |
| `toggleCollapse` | - | - | 切换收缩状态 |

## useSearch Hook

### 参数

```typescript
interface UseSearchOptions {
  initialParams?: SearchParams; // 初始搜索参数
  immediate?: boolean; // 是否立即搜索
  beforeSearch?: (params: SearchParams) => SearchParams; // 搜索前处理
  afterSearch?: (params: SearchParams, result: any) => void; // 搜索后处理
  afterReset?: (params: SearchParams) => void; // 重置后处理
}
```

### 返回值

```typescript
{
  // 状态
  searchParams: Ref<SearchParams>    // 搜索参数
  searchState: {                     // 搜索状态
    loading: boolean
    searched: boolean
    lastSearchParams: SearchParams
  }

  // 计算属性
  isSearched: ComputedRef<boolean>   // 是否已搜索
  isLoading: ComputedRef<boolean>    // 是否正在搜索
  hasParams: ComputedRef<boolean>    // 是否有搜索参数

  // 方法
  search: (params?: SearchParams) => Promise<SearchParams>
  reset: () => Promise<SearchParams>
  reSearch: () => Promise<SearchParams>
  setSearchParams: (params: SearchParams) => void
  updateSearchParams: (params: Partial<SearchParams>) => void
  clearSearchParams: () => void
  getSearchParams: () => SearchParams
  getValidSearchParams: () => SearchParams
  watchSearchParams: (callback: Function, options?: WatchOptions) => WatchStopHandle
  createDebouncedSearch: (delay?: number) => Function
}
```

## 辅助函数

### createSearchItem

创建单个搜索配置项：

```typescript
const searchItem = createSearchItem({
  prop: 'username',
  label: '用户名',
  type: 'input',
  showInCollapsed: true,
  placeholder: '请输入用户名',
});
```

### createSearchItems

批量创建搜索配置项：

```typescript
const searchItems = createSearchItems([
  {
    prop: 'username',
    label: '用户名',
    type: 'input'
  },
  {
    prop: 'status',
    label: '状态',
    type: 'select',
    options: [...]
  }
])
```

## 样式定制

组件使用 CSS 变量，可以通过覆盖样式来定制外观：

```scss
.search-box {
  --search-box-padding: 16px;
  --search-box-gap: 16px;
  --search-box-border-radius: 8px;
  --search-box-border-color: var(--el-border-color-light);
}
```
