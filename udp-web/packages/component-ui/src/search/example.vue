<template>
  <div class="search-example">
    <h3>基础用法</h3>
    <SearchBox
      v-model="basicSearchParams"
      :items="basicSearchItems"
      @search="handleBasicSearch"
      @reset="handleBasicReset"
    />

    <el-divider />

    <h3>高级用法 - 配合 useSearch Hook</h3>
    <SearchBox
      v-model="searchHook.searchParams.value"
      :items="advancedSearchItems"
      :loading="searchHook.isLoading.value"
      @search="searchHook.search"
      @reset="searchHook.reset"
    />

    <el-divider />

    <h3>自定义插槽</h3>
    <SearchBox
      v-model="customSearchParams"
      :items="customSearchItems"
      @search="handleCustomSearch"
    >
      <!-- 自定义用户状态字段 -->
      <template #custom-status="{ model, setValue }">
        <el-radio-group
          :model-value="model.customStatus"
          @update:model-value="setValue"
        >
          <el-radio value="all">全部</el-radio>
          <el-radio value="active">激活</el-radio>
          <el-radio value="inactive">未激活</el-radio>
        </el-radio-group>
      </template>
    </SearchBox>

    <!-- 搜索结果展示 -->
    <div class="search-results">
      <h4>搜索结果</h4>
      <pre>{{ searchResults }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { SearchBox, useSearch, createSearchItems } from '.';

// 基础用法
const basicSearchParams = ref({});
const basicSearchItems = createSearchItems([
  {
    prop: 'username',
    label: '用户名',
    type: 'input',
    showInCollapsed: true,
    placeholder: '请输入用户名',
  },
  {
    prop: 'email',
    label: '邮箱',
    type: 'input',
    showInCollapsed: true,
    placeholder: '请输入邮箱',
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
  },
  {
    prop: 'role',
    label: '角色',
    type: 'select',
    showInCollapsed: false,
    options: [
      { label: '管理员', value: 'admin' },
      { label: '编辑员', value: 'editor' },
      { label: '普通用户', value: 'user' },
    ],
  },
  {
    prop: 'createTime',
    label: '创建时间',
    type: 'daterange',
    showInCollapsed: false,
  },
]);

// 高级用法 - useSearch Hook
const advancedSearchItems = createSearchItems([
  {
    prop: 'keyword',
    label: '关键词',
    type: 'input',
    showInCollapsed: true,
    placeholder: '搜索用户名或邮箱',
  },
  {
    prop: 'department',
    label: '部门',
    type: 'cascader',
    showInCollapsed: true,
    options: [
      {
        value: 'tech',
        label: '技术部',
        children: [
          { value: 'frontend', label: '前端组' },
          { value: 'backend', label: '后端组' },
        ],
      },
      {
        value: 'product',
        label: '产品部',
        children: [
          { value: 'design', label: '设计组' },
          { value: 'pm', label: '产品组' },
        ],
      },
    ],
  },
  {
    prop: 'isActive',
    label: '激活状态',
    type: 'switch',
    showInCollapsed: false,
  },
]);

const searchHook = useSearch({
  initialParams: { keyword: '' },
  immediate: false,
  beforeSearch: (params) => {
    console.log('搜索前参数处理:', params);
    return params;
  },
  afterSearch: async (params, result) => {
    console.log('搜索完成:', params, result);
    // 这里可以调用实际的 API
  },
  afterReset: (params) => {
    console.log('重置完成:', params);
  },
});

// 自定义插槽用法
const customSearchParams = ref({});
const customSearchItems = [
  {
    prop: 'name',
    label: '姓名',
    type: 'input',
    showInCollapsed: true,
  },
  {
    prop: 'customStatus',
    label: '状态',
    type: 'custom',
    slot: 'custom-status',
    showInCollapsed: true,
  },
  {
    prop: 'score',
    label: '评分',
    type: 'slider',
    showInCollapsed: false,
    props: {
      min: 0,
      max: 100,
      step: 10,
    },
  },
];

// 搜索结果
const searchResults = ref({});

// 事件处理
const handleBasicSearch = (params: any) => {
  console.log('基础搜索:', params);
  searchResults.value = { basic: params };
};

const handleBasicReset = (params: any) => {
  console.log('基础重置:', params);
  searchResults.value = { basic: '已重置' };
};

const handleCustomSearch = (params: any) => {
  console.log('自定义搜索:', params);
  searchResults.value = { custom: params };
};
</script>

<style scoped lang="scss">
.search-example {
  max-width: 1200px;
  padding: 20px;
  margin: 0 auto;

  h3 {
    margin-bottom: 16px;
    color: var(--el-text-color-primary);
  }

  .search-results {
    padding: 16px;
    margin-top: 20px;
    background: var(--el-fill-color-extra-light);
    border-radius: 8px;

    h4 {
      margin-bottom: 12px;
      color: var(--el-text-color-regular);
    }

    pre {
      padding: 12px;
      margin: 0;
      overflow-x: auto;
      font-family: Monaco, Menlo, Consolas, monospace;
      font-size: 12px;
      line-height: 1.5;
      color: var(--el-text-color-primary);
      background: var(--el-color-white);
      border: 1px solid var(--el-border-color-light);
      border-radius: 4px;
    }
  }
}
</style>
