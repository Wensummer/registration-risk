<script lang="ts" setup>
import type { SearchItemConfig, TableColumn } from '@udp/component-ui';

import { computed, onMounted, reactive, ref } from 'vue';

import { Icon, Search, Table, useTable } from '@udp/component-ui';

import { getCommonFieldList, getDataModelingData } from '#/api/data-modeling';

const props = defineProps({
  editData: {
    type: Object,
    default: () => {},
  },
});

const fieldOptions = computed(() => {
  return columns.value.map((item) => {
    return {
      label: item.prop,
      value: item.prop,
    };
  });
});

// 查询
const searchParams = ref({});
const searchItems = reactive<SearchItemConfig[]>([
  {
    prop: 'columnName',
    label: '字段',
    type: 'select',
    placeholder: '请选择字段',
    options: fieldOptions,
  },
  {
    prop: 'keyword',
    label: '关键词',
    type: 'input',
    placeholder: '请输入所选字段的关键词',
  },
]);

// 列表信息
const columns = ref<TableColumn[]>([]);

// 使用 Hook
const {
  loading,
  data,
  pagination,
  refresh,
  reset,
  search,
  handleSizeChange,
  handleCurrentPageChange,
  handleSelectionChange,
} = useTable({
  api: {
    list: (params: any) =>
      getDataModelingData({
        current: params.current,
        size: params.size,
        ...params.model,
        tableModelId: props.editData?.id,
      }),
  },
});

async function getColumns(tableModelId: string) {
  const fields = await getCommonFieldList(tableModelId);
  columns.value = fields
    ?.filter((item) => item.syncStatus !== 2)
    ?.map((item) => {
      return {
        prop: item.columnName,
        label: item.columnName,
        minWidth: item.columnName
          ? `${Math.max(item.columnName.length * 12, 60)}px`
          : '80px',
      };
    });
}

onMounted(() => {
  getColumns(props.editData?.id);
});
</script>

<template>
  <div class="flex h-full w-full flex-col">
    <div
      class="mb-4 flex items-center rounded-sm border border-orange-200 bg-orange-50 p-3 text-sm text-orange-500"
    >
      <Icon name="ep:info-filled" class="mr-2 text-orange-500" :size="20" />
      请确保模型与数据表已同步，以避免数据字段不匹配的问题。
    </div>
    <Table
      class="flex-1"
      :data="data"
      :columns="columns"
      :loading="loading"
      :pagination="pagination"
      show-toolbar
      show-pagination
      :show-action="false"
      :show-layout="false"
      layout-type="table"
      @refresh="refresh"
      @selection-change="handleSelectionChange"
      @size-change="handleSizeChange"
      @current-page-change="handleCurrentPageChange"
    >
      <template #top-actions>
        <Search
          class="w-[1000px]"
          v-model="searchParams"
          :items="searchItems"
          @search="search"
          @reset="reset"
        />
      </template>
    </Table>
  </div>
</template>
<style scoped lang="scss">
.base-table :deep(.search-form .el-form-item) {
  margin-bottom: 0;
}
</style>
