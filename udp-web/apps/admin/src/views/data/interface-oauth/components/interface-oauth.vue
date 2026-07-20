<script setup lang="tsx">
import type { RenderContentFunction } from 'element-plus';

import type { DataInterface, InterfaceTree } from '#/api/data-interface/types';

import { onMounted, ref } from 'vue';

import { Icon } from '@udp/component-ui';

import { Search as SearchIcon } from '@element-plus/icons-vue';

import { getDataInterfaceTree } from '#/api/data-interface';

type Props = {
  hasTab?: boolean;
  selectList?: DataInterface[];
};

const props = withDefaults(defineProps<Props>(), {
  hasTab: true,
  selectList: () => [],
});

// 当前已选账号列表
const selections = ref<DataInterface[]>(props.selectList || []);

// 搜索文本
const searchText = ref('');

// 搜索账号结果列表
const treeData = ref<InterfaceTree[]>([]);

// 搜索账号
const search = async () => {
  loadInterfaceTree();
};

const loadInterfaceTree = async () => {
  treeData.value = await getDataInterfaceTree({
    dataInterfaceName: searchText.value || '',
  });
};

// 树结构配置
const treeProps = {
  children: 'children',
  label: 'name',
  value: 'id',
};

// 清空已选
const handleClear = () => {
  selections.value = [];
};

// 全部数据节点点击
const handleNodeClick = (data: any) => {
  if (
    +data.type === 1 &&
    !selections.value.some((item) => +item.id === +data.id)
  ) {
    selections.value.push(data as DataInterface);
  }
};

// 删除已选
const handleDelete = (item: DataInterface) => {
  selections.value = selections.value.filter((i) => i.id !== item.id);
};

// 渲染树结构内容
const renderContent: RenderContentFunction = (h, { node, data }) => {
  console.log(node, data);
  return h(
    'div',
    {
      class: 'w-full flex items-center gap-2',
    },
    [
      h(Icon, {
        name: +data.type === 1 ? 'mdi:file' : 'mdi:folder-open',
        class: 'text-gray-500 dark:text-gray-400',
      }),
      h('span', null, node.label),
    ],
  );
};

// 生命周期
onMounted(() => {
  loadInterfaceTree();
});

// 暴露方法
defineExpose({
  selections: () => selections.value,
});
</script>

<template>
  <div class="flex w-full items-center gap-4">
    <div class="flex-1">
      <el-input v-model="searchText" placeholder="请输入接口名称" clearable>
        <template #append>
          <el-button :icon="SearchIcon" @click="search" />
        </template>
      </el-input>
      <div
        class="mt-4 h-[45vh] w-full flex-1 rounded-[var(--radius)] border-[1px] border-gray-200 dark:border-gray-700"
      >
        <!-- 全部数据 -->
        <el-tree
          class="h-full w-full overflow-y-auto bg-transparent py-2"
          :data="treeData"
          :props="treeProps"
          default-expand-all
          node-key="id"
          :render-content="renderContent"
          @node-click="handleNodeClick"
        />
      </div>
    </div>
    <div class="flex-1">
      <div class="flex w-full items-center justify-between">
        <div>已选（{{ selections.length }}）</div>
        <el-button type="danger" link @click="handleClear">清空列表</el-button>
      </div>
      <!-- 已选列表 -->
      <div
        class="mt-4 h-[45vh] w-full flex-1 overflow-y-auto rounded-[var(--radius)] border-[1px] border-gray-200 px-4 py-2 dark:border-gray-700"
      >
        <template v-if="selections.length > 0">
          <div
            v-for="item in selections"
            :key="item.id"
            class="flex w-full items-center justify-between rounded-lg border-b border-gray-100 px-2 py-4 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
          >
            <div>{{ item.name }}</div>
            <Icon
              class="text-gray-500 hover:scale-125 dark:text-gray-400"
              name="mdi:close"
              clickable
              @click="handleDelete(item)"
            />
          </div>
        </template>
        <el-empty v-else description="暂无数据" />
      </div>
    </div>
  </div>
</template>
