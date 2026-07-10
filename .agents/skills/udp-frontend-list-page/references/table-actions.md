# 表格和操作规则

列表区使用现有 `Table` 组件，并保留原生工具栏：

```vue
<Table
  show-toolbar
  show-top-actions
  show-pagination
  ...
>
  <template #top-actions>
    <!-- 左侧业务按钮 -->
  </template>
</Table>
```

## 业务按钮

标准列表页的全局业务按钮放在 `#top-actions` 左侧：

- 新增、创建。
- 导入、导出。
- 批量删除。
- 批量启用、停用。
- 批量分配、同步、复制、扫描等业务动作。

轻量列表或宫格页如果筛选栏右侧空间充足，可以把业务按钮放在 `BusinessFilterBar` 的 `#actions`，不再额外创建一行空操作区。

## 表格工具

表格工具保持在原 `Table` 右侧工具栏：

- 列设置。
- 刷新。
- 表格、卡片布局切换。

除非用户明确要求，不要用自定义原型按钮替换原有右侧工具栏。

## 表格和卡片布局切换

页面需要在表格和卡片之间切换时，优先把切换入口放在原 `Table` 右侧工具栏区域，保持和列设置、刷新等工具同一视觉层级。

参考伪代码：

```vue
<script setup lang="ts">
type ViewMode = 'table' | 'card';

const viewMode = ref<ViewMode>('table');

function handleViewModeChange(mode: ViewMode) {
  viewMode.value = mode;
}
</script>

<template>
  <Table
    v-if="viewMode === 'table'"
    show-toolbar
    show-top-actions
    show-pagination
    ...
  >
    <template #top-actions>
      <!-- 左侧业务按钮 -->
    </template>

    <template #toolbar-actions>
      <ViewModeToggle
        :model-value="viewMode"
        @update:model-value="handleViewModeChange"
      />
    </template>
  </Table>

  <div v-else class="flex h-full min-h-0 flex-col">
    <div class="flex items-center justify-between border-b px-4 py-3">
      <div class="flex items-center gap-2">
        <!-- 左侧业务按钮，和表格模式保持一致 -->
      </div>
      <div class="flex items-center gap-2">
        <ViewModeToggle
          :model-value="viewMode"
          @update:model-value="handleViewModeChange"
        />
      </div>
    </div>

    <div class="min-h-0 flex-1 overflow-auto p-4">
      <!-- 卡片列表或宫格 -->
    </div>

    <Pagination
      v-if="showPagination"
      v-model:page="query.pageNo"
      v-model:page-size="query.pageSize"
      :total="total"
      @change="search"
    />
  </div>
</template>
```

如果项目已有表格工具栏插槽、布局切换组件或分页组件，优先复用现有命名和 API；上面的 `toolbar-actions`、`ViewModeToggle`、`Pagination` 只是占位示意。

## 列规则

列设计优先可读、可扫、保留业务语义：

- 主身份字段可以使用信息单元格，但不要隐藏用户预期会单独查看的重要字段。
- 编码、编号等字段在用于搜索、导出、审计时保持独立列。
- 枚举字段使用标签组件。
- 数量字段可以做轻量强调。
- 状态字段使用 `StatusTag` 或一致的自定义状态标签。
- 操作列密集时可以使用图标按钮和 tooltip，但必须保留原操作能力。

角色管理页参考：

- `角色信息` 只展示图标和角色名称。
- `角色编码` 保持独立列。
- `角色类型` 使用 `RoleTypeTag`。
- `角色成员` 和 `菜单绑定` 保持独立数量列。

## 历史行为

改造列表页时必须保留历史行为：

- 新增、编辑仍打开原抽屉或弹窗。
- 权限、成员管理仍打开原抽屉或弹窗。
- 删除仍使用原删除流程。
- 启用、停用仍使用原确认和接口。
- 导出仍使用现有 `ExportButton` 和导出 API。

新增批量操作时：

- 启用表格 `selection`。
- 未选择数据时禁用批量按钮。
- 优先复用已有批量 API。
- 破坏性或状态变更操作必须包裹确认。
- 操作成功后清空表格选择。
