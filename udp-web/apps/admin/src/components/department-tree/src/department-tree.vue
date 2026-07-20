<script setup lang="ts">
import type { VxeTreeProps } from 'vxe-pc-ui';

import { computed, nextTick, onMounted, reactive, ref } from 'vue';

import { Drawer, Icon, IconButton } from '@udp/component-ui';

import { useDebounceFn } from '@vueuse/core';
import { ElMessage, ElMessageBox } from 'element-plus';
import { VxeIcon, VxeTree, VxeUI } from 'vxe-pc-ui';
// 导入默认的语言
import zhCN from 'vxe-pc-ui/lib/language/zh-CN';

import {
  deleteDepartment,
  listDepartmentForOrder,
  moveDownDepartment,
  moveUpDepartment,
} from '#/api/department';
import DepartmentForm from '#/views/sys/department/components/department-form.vue';

defineProps({
  needOperator: {
    type: Boolean,
    default: false,
  },
});
const emits = defineEmits(['nodeClick']);
VxeUI.setI18n('zh-CN', zhCN);
VxeUI.setLanguage('zh-CN');

VxeUI.component(VxeIcon);

const departmentTreeRef = ref();
const activeNodeId = ref<string>('');

interface NodeVO {
  children: NodeVO[];
  departName: string;
  id: string;
  hasChild: boolean;
}

const searchValue = ref('');

// 获取组织树节点列表
const getNodeListApi = (params: any) => {
  return (
    listDepartmentForOrder({ ...params, status: 1 }).then((res) => {
      return res.map((item: any, index: number) => ({
        ...item,
        isFirst: index === 0,
        isLast: index === res.length - 1,
      }));
    }) || []
  );
};

// 组织树配置项
const treeOptions = reactive<VxeTreeProps<NodeVO>>({
  transform: true,
  lazy: true,
  keyField: 'id',
  titleField: 'departName',
  hasChildField: 'hasChild',
  nodeConfig: {
    isHover: true,
  },
  maxHeight: '100%',
  virtualYConfig: {
    // 虚拟滚动
    enabled: true,
    gt: 50, // 当超过500行时开启虚拟滚动
  },
  loadMethod({ node }) {
    return getNodeListApi({
      departId: node.id,
      ...(searchValue.value ? { departName: searchValue.value } : {}),
    });
  },
  data: [],
});

// 刷新组织树数据
const refreshTree = (row?: any) => {
  if (row) {
    // 获取父节点node
    const parentNode = departmentTreeRef.value?.getNodeById(row?.parentId);
    // 获取当前节点node
    const currentNode = departmentTreeRef.value?.getNodeById(row?.id);
    if (parentNode) {
      // 重新加载父节点子应用
      departmentTreeRef.value?.reloadExpandNode(parentNode);
    }
    if (currentNode) {
      // 重新加载当前节点
      departmentTreeRef.value?.toggleExpandByNodeId(row.id);
    }
  } else {
    departmentTreeRef.value?.clearAllExpandNode();
  }
};

/* 新增/编辑组织抽屉 */
const drawerVisible = ref(false);
const drawerType = ref<'add' | 'edit' | 'view'>('add');
const drawerTitleMap: Record<string, string> = { add: '新增组织', edit: '编辑组织', view: '查看组织' };
const drawerTitle = computed(() => {
  return drawerTitleMap[drawerType.value];
});
const departmentFormRef = ref<typeof DepartmentForm>();
const editRow = ref<any>(null);

// 处理新增组织
const handleAdd = (row?: any) => {
  drawerType.value = 'add';
  editRow.value = row || treeOptions.data?.[0] || null;
  console.log('editRow', editRow.value);
  drawerVisible.value = true;
};
// 处理编辑组织
const handleEdit = (row: any) => {
  drawerType.value = 'edit';
  editRow.value = row;
  console.log('editRow', editRow.value);
  drawerVisible.value = true;
};

// 处理抽屉提交事件
const handleAddSuccess = async () => {
  try {
    const flag = await departmentFormRef.value?.handleSubmit();
    if (flag) {
      // 更新父节点的子节点列表
      refreshTree(editRow.value);
      // 先关闭抽屉
      handleDrawerClosed();
    }
  } catch (error) {
    console.error('刷新数据失败', error);
    ElMessage.error('刷新数据失败');
  }
};

// 处理抽屉关闭事件
const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};

// 部门下移
const handleMoveDownDepartment = async (node: any) => {
  await moveDownDepartment(node.id);
  // 刷新父节点的子节点列表
  refreshTree(node);
};
// 部门上移
const handleMoveUpDepartment = async (node: any) => {
  await moveUpDepartment(node.id);
  // 刷新父节点的子节点列表
  refreshTree(node);
};

// 处理删除组织
const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除组织"${row.departName}"吗？删除后将同时删除所有子组织，此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      },
    );
    await deleteDepartment({ id: row.id });
    ElMessage.success('删除成功');
    // 刷新父节点的子节点列表
    refreshTree(row);
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error);
    }
  }
};

// 初始化组织树数据
const initTreeData = () => {
  getNodeListApi({
    departId: '0',
    ...(searchValue.value ? { departName: searchValue.value } : {}),
  }).then((res) => {
    departmentTreeRef.value?.clearAllExpandNode();
    treeOptions.data = res.map((item: any) => ({
      ...item,
      children: null,
    }));
    activeNodeId.value = '';
    console.log('data', treeOptions.data);
    nextTick(() => {
      const node = departmentTreeRef.value?.getNodeById(res[0]?.id);
      departmentTreeRef.value?.reloadExpandNode(node);
    });
  });
};

// 处理节点点击事件
const onNodeClick = (node: any) => {
  const currentNode = node?.node;
  if (currentNode) {
    if (activeNodeId.value === currentNode.id) {
      activeNodeId.value = '';
      departmentTreeRef.value?.clearCurrentNode();
    } else {
      activeNodeId.value = currentNode.id;
      departmentTreeRef.value?.setCurrentNode(currentNode);
    }
    console.log('node', node);
    emits('nodeClick', currentNode);
  }
};

// 处理搜索框输入事件
const handleSearchDebounce = useDebounceFn(() => initTreeData(), 500);

onMounted(() => {
  initTreeData();
});
</script>

<template>
  <div class="tree-container flex h-full w-full flex-col overflow-hidden">
    <div class="mb-4 flex w-full items-center gap-2">
      <!-- 搜索框 -->
      <el-input
        v-model="searchValue"
        placeholder="请输入组织名称"
        clearable
        @input="handleSearchDebounce"
      >
        <template #prefix>
          <Icon name="mdi:magnify" :size="18" />
        </template>
      </el-input>
      <IconButton
        v-if="needOperator"
        class="px-3"
        icon-type="add"
        @click="handleAdd(null)"
      />
    </div>
    <div class="w-full flex-1">
      <vxe-tree
        ref="departmentTreeRef"
        v-bind="treeOptions"
        class="w-full"
        @node-click="onNodeClick"
      >
        <!-- 标题 -->
        <template #title="{ node }">
          <div
            class="department-tree__node-trigger"
            :class="{ 'is-active': activeNodeId === node.id }"
          >
            <div class="department-tree__node">
              <span class="truncat text-foreground">{{ node.departName }}</span>
            </div>
          </div>
        </template>
        <!-- 操作 -->
        <template v-if="needOperator" #extra="{ node }">
          <el-popover placement="bottom" :show-arrow="false" :offset="-2">
            <template #reference>
              <div
                class="operator-box flex h-full w-full cursor-pointer items-center"
              >
                <Icon name="material-symbols:more-horiz" :size="18" />
              </div>
            </template>
            <div class="flex flex-col items-start gap-2">
              <el-link
                target="_blank"
                underline="never"
                @click="handleEdit(node)"
              >
                编辑组织
              </el-link>
              <el-link
                target="_blank"
                underline="never"
                @click="handleAdd(node)"
              >
                新增子组织
              </el-link>
              <el-link
                v-if="!node.isFirst"
                target="_blank"
                underline="never"
                @click="handleMoveUpDepartment(node)"
              >
                上移
              </el-link>
              <el-link
                v-if="!node.isLast"
                target="_blank"
                underline="never"
                @click="handleMoveDownDepartment(node)"
              >
                下移
              </el-link>
              <!-- fjl modify: 注释删除按钮 -->
              <!-- <el-link
                :disabled="node.parentId === '0'"
                v-if="!node.isLast"
                type="danger"
                target="_blank"
                underline="never"
                @click="handleDelete(node)"
              >
                删除
              </el-link> -->
            </div>
          </el-popover>
        </template>
      </vxe-tree>
    </div>
    <Drawer
      v-model="drawerVisible"
      :title="drawerTitle"
      :type="drawerType"
      size="600px"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <DepartmentForm
        ref="departmentFormRef"
        :edit-data="editRow"
        :type="drawerType"
      />
    </Drawer>
  </div>
</template>

<style scoped>
.tree-container {
  --vxe-ui-tree-node-height: 32px;
}

:deep(.vxe-tree--node) {
  padding: 0;
}

:deep(.vxe-tree--node-item) {
  transition: background-color 0.2s;
}

:deep(.vxe-tree--node-item-inner) {
  padding: 0 4px;
}

:deep(.vxe-tree--node-item-title) {
  background-color: transparent;
}

.department-tree__node-trigger {
  display: flex;
  width: 100%;
  height: 100%;
}

:deep(.vxe-tree--node-trigger) {
  box-sizing: border-box;
  display: flex;
  flex: 1;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  transition: color 0.2s;
}

.operator-box {
  visibility: hidden;
}

:deep(.vxe-tree--node-item.is--current),
:deep(.vxe-tree--node-item:hover) {
  @apply rounded-lg dark:bg-gray-700;

  background-color: var(hsl(var(--primary) / 15%));
}

:deep(.vxe-tree--node-item:hover .operator-box) {
  visibility: visible;
}

.department-tree__node {
  display: flex;
  gap: 8px;
  align-items: center;
  width: 100%;
  cursor: pointer;
}

.department-tree__node :deep(.udp-icon) {
  display: inline-flex;
  align-items: center;
}
</style>
