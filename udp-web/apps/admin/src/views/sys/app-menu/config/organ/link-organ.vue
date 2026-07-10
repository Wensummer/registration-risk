<script setup lang="ts">
import type { SearchItemConfig } from '@udp/component-ui';

import { computed, onMounted, ref } from 'vue';

import { Search } from '@udp/component-ui';

import { allDeptThin } from '#/api/department';
import { findParent } from '#/utils/treeUtil';

interface TreeNode {
  id: string;
  departName: string;
  departCode?: string;
  parentId: string;
  hasChild?: boolean;
  disabled?: boolean;
  children?: TreeNode[];
}

const props = defineProps<{
  applicationId: string;
  initSelectIds: string[];
}>();

const searchFormRef = ref();
const searchForm = computed(() => searchFormRef.value?.searchModel);

const searchItems: SearchItemConfig[] = [
  {
    prop: 'departName',
    label: '机构名称',
    type: 'input',
    placeholder: '请输入组织名称',
  },
];

const treeRef = ref();
const treeData = ref<TreeNode[]>([]);
const allFlatData = ref<TreeNode[]>([]);

/**
 * 将扁平化数据转换为树形结构
 * @param flatData 扁平化的部门数据
 * @param parentId 父节点ID
 */
const buildTree = (
  flatData: TreeNode[],
  parentId: string = '0',
): TreeNode[] => {
  const result: TreeNode[] = [];
  for (const item of flatData) {
    if (item.parentId === parentId) {
      const children = buildTree(flatData, item.id);
      result.push({
        ...item,
        disabled: props.initSelectIds.includes(item.id),
        children: children.length > 0 ? children : undefined,
      });
    }
  }
  return result;
};

/**
 * 加载树数据
 */
const loadTreeData = async () => {
  const res = await allDeptThin();
  allFlatData.value = (res || []).map((item: any) => ({
    ...item,
    disabled: props.initSelectIds.includes(item.id),
  }));
  treeData.value = buildTree(allFlatData.value);
  treeRef.value?.setCheckedKeys(props.initSelectIds);

  // 初始加载后展开所有节点
  setTimeout(() => {
    expandAllNodes();
  }, 0);
};

/**
 * 展开所有节点
 */
const expandAllNodes = () => {
  const allKeys = getAllNodeKeys(treeData.value);
  treeRef.value?.setExpandedKeys(allKeys);
};

/**
 * 获取所有节点的key
 */
const getAllNodeKeys = (nodes: TreeNode[]): string[] => {
  const keys: string[] = [];
  const traverse = (nodeList: TreeNode[]) => {
    nodeList.forEach((node) => {
      keys.push(node.id);
      if (node.children && node.children.length > 0) {
        traverse(node.children);
      }
    });
  };
  traverse(nodes);
  return keys;
};

/**
 * 过滤树数据
 * @param filterText 过滤关键词
 */
const filterTreeData = (filterText: string) => {
  if (!filterText) {
    treeData.value = buildTree(allFlatData.value);
    return;
  }

  const matchedIds = new Set<string>();
  const lowerFilterText = filterText.toLowerCase();

  // 找到所有匹配的节点及其父节点
  const findMatchedNodes = (nodes: TreeNode[], parents: TreeNode[]) => {
    for (const node of nodes) {
      if (node.departName?.toLowerCase().includes(lowerFilterText)) {
        matchedIds.add(node.id);
        // 添加所有父节点
        for (const parent of parents) {
          matchedIds.add(parent.id);
        }
      }
      if (node.children) {
        findMatchedNodes(node.children, [...parents, node]);
      }
    }
  };

  const fullTree = buildTree(allFlatData.value);
  findMatchedNodes(fullTree, []);

  // 只保留匹配的节点
  const filterTree = (nodes: TreeNode[]): TreeNode[] => {
    return nodes
      .filter((node) => matchedIds.has(node.id))
      .map((node) => ({
        ...node,
        children: node.children ? filterTree(node.children) : undefined,
      }));
  };

  treeData.value = filterTree(fullTree);

  // 查询后也全部展开
  setTimeout(() => {
    expandAllNodes();
  }, 0);
};

/**
 * 获取选中的节点
 */
const selectionRows = () => {
  const checkedNodes = treeRef.value?.getCheckedNodes() || [];
  // 过滤掉已禁用的节点（已关联的组织）
  const selectedNodes = checkedNodes.filter(
    (node: TreeNode) => !props.initSelectIds.includes(node.id),
  );
  // 将部门数据转换为 AppAuthOrgan 格式
  return selectedNodes.map((dept: any) => ({
    orgId: dept.id,
    orgCode: dept.departCode,
    orgName: dept.departName,
    parentId: dept.parentId,
  }));
};

/**
 * 搜索
 */
const search = () => {
  const departName = searchForm.value?.departName || '';
  filterTreeData(departName);
};

/**
 * 重置
 */
const reset = () => {
  searchFormRef.value.clearSearchParams();
  filterTreeData('');
};

/**
 * 遍历子级，设置选中状态
 * @param children - 子节点数组
 * @param checked - 是否选中
 */
const traverseChildren = (
  children: TreeNode[] | undefined,
  checked: boolean,
) => {
  if (!children || children.length === 0) return;
  children.forEach((child) => {
    treeRef.value?.setChecked(child.id, checked, false);
    traverseChildren(child.children, checked);
  });
};

/**
 * 遍历父级，设置选中状态
 * @param node - 当前节点
 * @param list - 树数据列表
 */
const traverseParent = (node: TreeNode, list: TreeNode[]) => {
  let current = node;
  while (current) {
    const parent = findParent(list, current.id);
    if (parent) {
      treeRef.value?.setChecked(parent.id, true, false);
      current = parent;
    } else {
      break;
    }
  }
};

/**
 * 多选框选中变化事件
 * 选中某元素时同步选中其父级元素，取消选中时同步取消选中其子级元素
 * @param data - 当前节点数据
 * @param checkedInfo - 选中状态信息
 * @param checkedInfo.checkedKeys - 选中的节点key数组
 * @param checkedInfo.checkedNodes - 选中的节点数组
 */
const onCheck = (
  data: TreeNode,
  checkedInfo: {
    checkedKeys: string[];
    checkedNodes: TreeNode[];
  },
) => {
  const isChecked = checkedInfo.checkedKeys.includes(data.id);
  if (isChecked) {
    // 选中时：递归向上选中所有父节点
    traverseParent(data, treeData.value);
  } else {
    // 取消选中时：递归向下取消所有子节点
    traverseChildren(data.children, false);
  }
};

onMounted(() => {
  loadTreeData();
});

defineExpose({
  selectionRows,
});
</script>

<template>
  <div class="flex h-full w-full flex-col overflow-hidden">
    <Search
      ref="searchFormRef"
      :items="searchItems"
      :grid-cols="2"
      @search="search"
      @reset="reset"
    />

    <div class="flex-1 overflow-auto">
      <el-tree
        ref="treeRef"
        :data="treeData"
        :props="{
          label: 'departName',
          children: 'children',
          disabled: 'disabled',
        }"
        show-checkbox
        node-key="id"
        check-strictly
        :expand-on-click-node="false"
        check-on-click-node
        :default-expand-all="true"
        @check="onCheck"
      >
        <template #default="{ node, data }">
          <span class="custom-tree-node">
            <span>{{ node.label }}</span>
            <span v-if="data.departCode" class="ml-2 text-xs text-gray-400">
              ({{ data.departCode }})
            </span>
          </span>
        </template>
      </el-tree>
    </div>
  </div>
</template>

<style scoped>
.custom-tree-node {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  padding-right: 8px;
  font-size: 14px;
}
</style>
