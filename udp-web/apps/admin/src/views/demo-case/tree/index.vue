<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Icon } from '@udp/component-ui';

// 树形数据接口
interface TreeData {
  id: number;
  label: string;
  children?: TreeData[];
  disabled?: boolean;
}

// 基础数据
const treeData = ref<TreeData[]>([
  {
    id: 1,
    label: '一级 1',
    children: [
      {
        id: 11,
        label: '二级 1-1',
        children: [
          { id: 111, label: '三级 1-1-1' },
          { id: 112, label: '三级 1-1-2' },
        ],
      },
      { id: 12, label: '二级 1-2' },
    ],
  },
  {
    id: 2,
    label: '一级 2',
    children: [
      { id: 21, label: '二级 2-1' },
      { id: 22, label: '二级 2-2' },
    ],
  },
  {
    id: 3,
    label: '一级 3',
    children: [
      { id: 31, label: '二级 3-1' },
      { id: 32, label: '二级 3-2' },
    ],
  },
]);

// 带禁用的数据
const treeDataWithDisabled = ref<TreeData[]>([
  {
    id: 1,
    label: '一级 1',
    children: [
      { id: 11, label: '二级 1-1', disabled: true },
      { id: 12, label: '二级 1-2' },
    ],
  },
  {
    id: 2,
    label: '一级 2',
    disabled: true,
    children: [
      { id: 21, label: '二级 2-1' },
      { id: 22, label: '二级 2-2' },
    ],
  },
]);

// 懒加载数据
const lazyTreeData = ref<TreeData[]>([
  {
    id: 1,
    label: '一级 1',
    children: [],
  },
  {
    id: 2,
    label: '一级 2',
    children: [],
  },
]);

const lazyLoad = (node: any, resolve: any) => {
  setTimeout(() => {
    const id = node.data.id;
    const nodes = [
      { id: `${id}-1`, label: `懒加载节点 ${id}-1` },
      { id: `${id}-2`, label: `懒加载节点 ${id}-2` },
    ];
    resolve(nodes);
  }, 500);
};

// 选择相关
const defaultCheckedKeys = ref([12]);
const defaultSelectedKeys = ref([]);

const handleCheckChange = (data: any, checkedStatus: any) => {
  console.log('选中变化：', data, checkedStatus);
};

const handleNodeClick = (data: any) => {
  ElMessage.info(`点击了节点：${data.label}`);
};

// 过滤
const filterText = ref('');
const treeRef = ref();

const filterNode = (value: string, data: any) => {
  if (!value) return true;
  return data.label.includes(value);
};

// 监听过滤文本变化
import { watch } from 'vue';
watch(filterText, (val) => {
  treeRef.value?.filter(val);
});

// 可拖拽
const allowDrag = (node: any) => {
  return !node.data?.disabled;
};

const allowDrop = (draggingNode: any, dropNode: any, type: any) => {
  if (dropNode.data?.label === '一级 2') {
    return type !== 'inner';
  }
  return true;
};

const handleNodeDrop = () => {
  ElMessage.success('拖拽成功');
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Tree 树形控件 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        用清晰的层级结构展示信息，可展开或折叠
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        基础的树形结构展示
      </p>
      <UdpTree :data="treeData" default-expand-all @node-click="handleNodeClick" />
    </div>

    <!-- 区域2：带复选框 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带复选框
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 show-checkbox 属性显示复选框
      </p>
      <UdpTree
        :data="treeData"
        show-checkbox
        default-expand-all
        :default-checked-keys="defaultCheckedKeys"
        @check-change="handleCheckChange"
      />
    </div>

    <!-- 区域3：可选择 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        可选择
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 highlight-current 属性高亮当前选中节点
      </p>
      <div class="flex gap-8 flex-wrap">
        <div class="flex-1 min-w-[200px]">
          <UdpTree
            :data="treeData"
            show-checkbox
            default-expand-all
            node-key="id"
            :default-checked-keys="defaultCheckedKeys"
          />
        </div>
        <div class="flex-1 min-w-[200px]">
          <UdpTree
            :data="treeData"
            show-checkbox
            node-key="id"
            :default-checked-keys="defaultCheckedKeys"
            :default-expanded-keys="[2, 3]"
          />
        </div>
      </div>
    </div>

    <!-- 区域4：禁用状态 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        禁用状态
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        可将树节点设置为禁用状态
      </p>
      <UdpTree :data="treeDataWithDisabled" show-checkbox default-expand-all />
    </div>

    <!-- 区域5：默认展开和默认选中 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        默认展开和默认选中
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 default-expanded-keys 和 default-checked-keys 属性
      </p>
      <UdpTree
        :data="treeData"
        show-checkbox
        node-key="id"
        :default-expanded-keys="[2, 3]"
        :default-checked-keys="[11]"
      />
    </div>

    <!-- 区域6：懒加载 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        懒加载
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        点击节点时动态加载子节点
      </p>
      <UdpTree :data="lazyTreeData" :load="lazyLoad" lazy node-key="id" />
    </div>

    <!-- 区域7：自定义节点内容 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义节点内容
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 scoped slot 自定义节点内容
      </p>
      <div class="flex gap-8 flex-wrap">
        <div class="flex-1 min-w-[200px]">
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">带图标</h4>
          <UdpTree :data="treeData" default-expand-all>
            <template #default="{ node, data }">
              <span class="flex items-center gap-2">
                <Icon name="mdi:folder-open" class="text-[#409eff]" />
                {{ node.label }}
              </span>
            </template>
          </UdpTree>
        </div>
        <div class="flex-1 min-w-[200px]">
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">带操作按钮</h4>
          <UdpTree :data="treeData" default-expand-all>
            <template #default="{ node, data }">
              <span class="flex items-center justify-between w-full pr-4">
                <span>{{ node.label }}</span>
                <UdpButton type="primary" size="small" link>
                  操作
                </UdpButton>
              </span>
            </template>
          </UdpTree>
        </div>
      </div>
    </div>

    <!-- 区域8：过滤 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        过滤
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        通过关键字过滤树节点
      </p>
      <div class="mb-4">
        <UdpInput
          v-model="filterText"
          placeholder="输入关键字过滤"
          clearable
          style="width: 200px"
        >
          <template #prefix>
            <Icon name="mdi:magnify" />
          </template>
        </UdpInput>
      </div>
      <UdpTree
        ref="treeRef"
        :data="treeData"
        default-expand-all
        :filter-node-method="filterNode"
      />
    </div>

    <!-- 区域9：可拖拽 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        可拖拽
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        可拖拽节点到其他节点
      </p>
      <UdpTree
        :data="treeData"
        default-expand-all
        draggable
        :allow-drag="allowDrag"
        :allow-drop="allowDrop"
        @node-drop="handleNodeDrop"
      />
    </div>

    <!-- 区域10：手风琴模式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        手风琴模式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        每次只能展开一个同级节点
      </p>
      <UdpTree :data="treeData" :props="{ children: 'children', label: 'label' }" accordion />
    </div>

    <!-- 区域11：只读 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        只读
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        节点不可拖拽，不能添加和删除
      </p>
      <UdpTree :data="treeData" default-expand-all />
    </div>

    <!-- 区域12：虚拟滚动 -->
    <div class="bg-white rounded-[var(--radius)] p-6">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        虚拟滚动
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        适用于大数据量场景，提升渲染性能
      </p>
      <UdpTree
        :data="treeData"
        :props="{ children: 'children', label: 'label' }"
        height="200"
      />
    </div>
  </div>
</template>
