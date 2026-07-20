<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus';
import type { SearchItemConfig, TableColumn } from '@udp/component-ui';
import type { VxeTreeProps } from 'vxe-pc-ui';

import { computed, h, nextTick, onMounted, reactive, ref } from 'vue';

import { Drawer, Icon, Search, Table, useTable } from '@udp/component-ui';
import { useDebounceFn } from '@vueuse/core';

import { Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { VxeIcon, VxeTree, VxeUI } from 'vxe-pc-ui';
// 导入默认的语言
import zhCN from 'vxe-pc-ui/lib/language/zh-CN';

import { MainContainer } from '#/components/main-container';
import { generateAnnexNum } from '#/hooks/useUtils';

// 设置vxe-pc-ui中文语言
VxeUI.setI18n('zh-CN', zhCN);
VxeUI.setLanguage('zh-CN');
VxeUI.component(VxeIcon);

interface NodeVO {
  children: NodeVO[];
  label: string;
  id: string;
  hasChild: boolean;
}

// 模拟树数据
const mockTreeData: Record<string, any[]> = {
  0: [
    { id: '1', label: '浙江省', childrenSize: '2' },
    { id: '2', label: '江苏省', childrenSize: '2' },
    { id: '3', label: '上海市', childrenSize: '0' },
  ],
  1: [
    { id: '11', label: '杭州市', childrenSize: '2' },
    { id: '12', label: '宁波市', childrenSize: '0' },
  ],
  2: [
    { id: '21', label: '南京市', childrenSize: '0' },
    { id: '22', label: '苏州市', childrenSize: '0' },
  ],
  11: [
    { id: '111', label: '西湖区', childrenSize: '0' },
    { id: '112', label: '余杭区', childrenSize: '0' },
  ],
};

// 模拟列表数据
const mockTableData = [
  { id: '1', deptName: '西湖区', name: '西湖区网格管理中心', mobile: '0571-88888888', address: '浙江省杭州市西湖区文三路100号', description: '负责西湖区网格化管理', typeName: '网格中心', createTime: '2025-01-15 10:00:00' },
  { id: '2', deptName: '余杭区', name: '余杭区社会治理中心', mobile: '0571-66666666', address: '浙江省杭州市余杭区仓前街道', description: '负责余杭区社会治理', typeName: '治理中心', createTime: '2025-02-20 14:30:00' },
  { id: '3', deptName: '宁波市', name: '宁波市综合指挥中心', mobile: '0574-77777777', address: '浙江省宁波市鄞州区', description: '宁波市综合指挥调度', typeName: '指挥中心', createTime: '2025-03-10 09:15:00' },
  { id: '4', deptName: '南京市', name: '南京市网格化服务管理中心', mobile: '025-55555555', address: '江苏省南京市玄武区', description: '南京市网格化服务管理', typeName: '服务中心', createTime: '2025-04-05 16:00:00' },
  { id: '5', deptName: '苏州市', name: '苏州市社会治理现代化指挥中心', mobile: '0512-33333333', address: '江苏省苏州市姑苏区', description: '苏州市社会治理指挥', typeName: '指挥中心', createTime: '2025-05-18 11:20:00' },
];

// 模拟类型下拉数据
const mockTypeList = [
  { id: '1', organizationType: '网格中心' },
  { id: '2', organizationType: '治理中心' },
  { id: '3', organizationType: '指挥中心' },
  { id: '4', organizationType: '服务中心' },
];

// 树相关
const departmentTreeRef = ref();
const activeNodeId = ref<string>('');
const filterText = ref('');
const parentIds = ref<string[]>([]);
const typeList = ref<any[]>(mockTypeList);

// 获取树节点列表（模拟）
const getNodeListApi = (params: any) => {
  const parentId = String(params.id || 0);
  const list = mockTreeData[parentId] || [];
  return Promise.resolve(
    list.map((item: any, index: number, arr: any[]) => ({
      ...item,
      hasChild: item.childrenSize !== '0',
      isFirst: index === 0,
      isLast: index === arr.length - 1,
    })),
  );
};

// 组织树配置项
const treeOptions = reactive<VxeTreeProps<NodeVO>>({
  transform: true,
  lazy: true,
  keyField: 'id',
  titleField: 'label',
  hasChildField: 'hasChild',
  nodeConfig: {
    isHover: true,
  },
  maxHeight: '100%',
  virtualYConfig: {
    enabled: true,
    gt: 50,
  },
  loadMethod({ node }) {
    return getNodeListApi({
      id: node.id,
      ...(filterText.value ? { label: filterText.value } : {}),
    });
  },
  data: [],
});

// 查询表单
const searchParams = ref({
  typeId: '',
  areaId: '',
});

// 搜索配置
const searchItems = computed<SearchItemConfig[]>(() => [
  {
    prop: 'typeId',
    label: '组织类型',
    type: 'select',
    placeholder: '请选择',
    options: typeList.value.map((item: any) => ({
      label: item.organizationType,
      value: item.id,
    })),
  },
]);

// 表格列配置
const columns = reactive<TableColumn[]>([
  {
    prop: 'deptName',
    label: '所属辖区',
    minWidth: 150,
    render: ({ row }) =>
      h(
        'span',
        {
          class: 'text-primary cursor-pointer',
          onClick: () => {
            handleView(row);
          },
        },
        row.deptName,
      ),
  },
  { prop: 'name', label: '组织名称', minWidth: 150, showOverflowTooltip: true },
  { prop: 'mobile', label: '联系方式', minWidth: 120 },
  { prop: 'address', label: '地址', minWidth: 200, showOverflowTooltip: true },
  { prop: 'description', label: '简介', minWidth: 150, showOverflowTooltip: true },
  { prop: 'typeName', label: '组织类型', minWidth: 120 },
  { prop: 'createTime', label: '创建时间', minWidth: 160 },
]);

// 卡片配置
const cardOptions = ref({
  title: 'name',
  icon: 'mdi:office-building',
  columns: [
    { prop: 'deptName', label: '所属辖区', className: 'w-full truncate' },
    { prop: 'typeName', label: '组织类型' },
    { prop: 'mobile', label: '联系方式' },
    { prop: 'address', label: '地址', className: 'w-full truncate' },
  ],
  showActions: true,
  onItemClick: (row: any) => handleView(row),
});

// 操作按钮
const actionBtns = [
  {
    text: '编辑',
    type: 'primary',
    link: true,
    onClick: (row: any) => handleAction(row, 'edit'),
  },
  {
    text: '删除',
    type: 'danger',
    link: true,
    onClick: (row: any) => handleAction(row, 'delete'),
  },
];

// 配置 API（模拟）
const api = {
  list: () => Promise.resolve({
    records: mockTableData,
    total: mockTableData.length,
  }),
};

// 使用 Hook - immediate: false 因为需要等树初始化完成
const {
  loading,
  data,
  pagination,
  refresh,
  search,
  handleSizeChange,
  handleCurrentPageChange,
} = useTable({
  api,
  immediate: false,
});

// 抽屉相关
const drawerVisible = ref(false);
const drawerType = ref<'add' | 'edit' | 'view'>('add');
const submitLoading = ref(false);
const currentRow = ref<any>({});
const formRef = ref<FormInstance>();

// 所属辖区缓存数据（用于 el-tree-select 回显）
const deptCacheData = ref<{ label: string; id: string; value?: string }[]>([]);

// 表单校验规则
const rules = reactive<FormRules>({
  deptId: [{ required: true, message: '请选择所属辖区', trigger: 'change' }],
  typeId: [{ required: true, message: '请选择组织类型', trigger: 'change' }],
  name: [{ required: true, message: '请输入组织名称', trigger: 'blur' }],
});

// 加载部门树数据（模拟，用于 el-tree-select）
const loadDeptNode = (node: any, resolve: (data: any[]) => void) => {
  const parentId = String(node?.data?.id || 0);
  const list = mockTreeData[parentId] || [];
  resolve(
    list.length > 0
      ? list.map((item: any) => ({
          ...item,
          isLeaf: item.childrenSize === '0',
        }))
      : [],
  );
};

// 处理部门树选择（el-tree-select）
const handleDeptTreeChange = (value: string) => {
  detail.deptId = value || '';
};

const detail = reactive({
  id: '',
  deptId: '',
  name: '',
  typeId: '',
  typeName: '',
  mobile: '',
  address: '',
  description: '',
  longitude: '',
  latitude: '',
  annexNum: '',
  sort: 1,
});

// 防抖搜索
const handleSearchDebounce = useDebounceFn(() => initTreeData(), 500);

// 初始化树数据
const initTreeData = () => {
  getNodeListApi({ id: 0 }).then((res) => {
    departmentTreeRef.value?.clearAllExpandNode();
    treeOptions.data = res.map((item: any) => ({
      ...item,
      children: null,
    }));
    activeNodeId.value = '';
    // 默认选中第一个节点并加载数据
    if (res.length > 0) {
      const firstNode = res[0];
      searchParams.value.areaId = firstNode.id;
      parentIds.value = [firstNode.id];
      nextTick(() => {
        const node = departmentTreeRef.value?.getNodeById(firstNode.id);
        departmentTreeRef.value?.reloadExpandNode(node);
        refresh();
      });
    }
  });
};

// 处理树节点点击事件
const onNodeClick = (params: any) => {
  const node = params?.node;
  if (node) {
    if (activeNodeId.value === node.id) {
      activeNodeId.value = '';
      departmentTreeRef.value?.clearCurrentNode();
    } else {
      activeNodeId.value = node.id;
      departmentTreeRef.value?.setCurrentNode(node);
    }
    // 获取父节点路径
    const findParentPath = (treeData: any[], targetId: string, path: string[] = []): string[] | null => {
      for (const item of treeData) {
        const currentPath = [...path, item.id];
        if (item.id === targetId) {
          return currentPath;
        }
        if (item.children && item.children.length > 0) {
          const result = findParentPath(item.children, targetId, currentPath);
          if (result) return result;
        }
      }
      return null;
    };
    const path = findParentPath(treeOptions.data as any[], node.id);
    parentIds.value = path || [node.id];

    searchParams.value.areaId = node.id;
    search(searchParams.value);
  }
};

// 获取类型下拉（模拟，已通过 mockTypeList 初始化）
const getDropDownSelection = async () => {
  typeList.value = mockTypeList;
};

// 自定义重置 - 保留 areaId
const handleReset = () => {
  searchParams.value.typeId = '';
  search(searchParams.value);
};

// 新增
const handleAdd = () => {
  // 生成 annexNum: 10位随机数 + 时间戳 + 后缀
  const annexNum = generateAnnexNum('org');
  Object.assign(detail, {
    id: '',
    deptId: searchParams.value.areaId,
    name: '',
    typeId: '',
    typeName: '',
    mobile: '',
    address: '',
    description: '',
    longitude: '',
    latitude: '',
    annexNum,
    sort: 1,
  });
  // 清空缓存数据
  deptCacheData.value = [];
  drawerType.value = 'add';
  drawerVisible.value = true;
};

// 查看
const handleView = async (row: any) => {
  drawerType.value = 'view';
  await getDetail(row.id);
  drawerVisible.value = true;
};

// 编辑
const handleEdit = async (row: any) => {
  drawerType.value = 'edit';
  await getDetail(row.id);
  drawerVisible.value = true;
};

// 获取详情（模拟）
const getDetail = async (id: string) => {
  const res = mockTableData.find((item: any) => item.id === id);
  if (res) {
    Object.assign(detail, res);
    currentRow.value = res;
    detail.deptId = '1';
    deptCacheData.value = [{ label: res.deptName, id: '1', value: '1' }];
  } else {
    ElMessage.error('获取失败');
  }
};

// 删除（模拟）
const handleDelete = (row: any) => {
  ElMessageBox.confirm('是否确定删除这条数据？', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    const index = mockTableData.findIndex((item: any) => item.id === row.id);
    if (index > -1) mockTableData.splice(index, 1);
    ElMessage.success('删除成功');
    pagination.currentPage = 1;
    refresh();
  });
};

// 操作
const handleAction = (row: any, type: 'detail' | 'edit' | 'delete') => {
  if (type === 'detail') {
    handleView(row);
  } else if (type === 'edit') {
    handleEdit(row);
  } else if (type === 'delete') {
    handleDelete(row);
  }
};

// 提交（模拟）
const handleSubmit = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();
  } catch {
    return;
  }

  submitLoading.value = true;
  try {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (drawerType.value === 'add') {
      detail.id = String(Date.now());
      const typeItem = mockTypeList.find((t: any) => t.id === detail.typeId);
      mockTableData.push({
        ...detail,
        typeName: typeItem?.organizationType || '',
        createTime: new Date().toLocaleString(),
      });
    } else {
      const index = mockTableData.findIndex((item: any) => item.id === detail.id);
      if (index > -1) {
        const typeItem = mockTypeList.find((t: any) => t.id === detail.typeId);
        Object.assign(mockTableData[index], detail, { typeName: typeItem?.organizationType || '' });
      }
    }
    ElMessage.success(drawerType.value === 'add' ? '新增成功' : '编辑成功');
    drawerVisible.value = false;
    refresh();
  } catch {
    ElMessage.error(drawerType.value === 'add' ? '新增失败' : '编辑失败');
  } finally {
    submitLoading.value = false;
  }
};

// 关闭抽屉
const handleDrawerClosed = () => {
  drawerVisible.value = false;
  currentRow.value = {};
};

onMounted(() => {
  getDropDownSelection();
  initTreeData();
});
</script>

<template>
  <MainContainer>
    <!-- 左侧树 -->
    <template #side>
      <div class="left-tree">
        <div class="tree-header">
          <el-input
            v-model="filterText"
            placeholder="请输入关键字"
            clearable
            @input="handleSearchDebounce"
          >
            <template #prefix>
              <Icon name="mdi:magnify" :size="18" />
            </template>
          </el-input>
        </div>
        <div class="tree-content">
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
                  <span class="truncate text-foreground">{{ node.label }}</span>
                </div>
              </div>
            </template>
          </vxe-tree>
        </div>
      </div>
    </template>

    <!-- 搜索区域 -->
    <template #search>
      <Search
        v-model="searchParams"
        :items="searchItems"
        @search="search"
        @reset="handleReset"
      />
    </template>

    <!-- 表格区域 -->
    <Table
      :data="data"
      :columns="columns"
      :card-options="cardOptions"
      :loading="loading"
      :pagination="pagination"
      show-toolbar
      show-pagination
      show-action
      :show-layout="true"
      layout-type="table"
      action-width="180px"
      @refresh="refresh"
      @size-change="handleSizeChange"
      @current-page-change="handleCurrentPageChange"
      :column-action-btns="actionBtns"
    >
      <template #top-actions>
        <el-button type="primary" :icon="Plus" @click="handleAdd">新增</el-button>
      </template>

      <!-- 卡片操作 -->
      <template #card-actions="{ row, isHover }">
        <div class="flex w-full items-center justify-between">
          <div class="flex items-center">
            <el-button
              :type="isHover ? 'primary' : 'default'"
              link
              @click.stop="handleEdit(row)"
            >
              <Icon name="ep:edit-pen" class="mr-1" />
              编辑
            </el-button>
            <el-button
              :type="isHover ? 'danger' : 'default'"
              link
              @click.stop="handleDelete(row)"
            >
              <Icon name="ep:delete" class="mr-1" />
              删除
            </el-button>
          </div>
        </div>
      </template>
    </Table>

    <!-- 抽屉 -->
    <Drawer
      v-model="drawerVisible"
      :title="drawerType === 'add' ? '新增组织机构' : drawerType === 'edit' ? '编辑组织机构' : '查看组织机构'"
      :type="drawerType"
      size="650px"
      :show-confirm-button="drawerType !== 'view'"
      :cancel-text="drawerType === 'view' ? '关闭' : '取消'"
      :confirm-loading="submitLoading"
      @confirm="handleSubmit"
      @closed="handleDrawerClosed"
    >
      <el-form
        ref="formRef"
        :model="detail"
        :rules="rules"
        label-width="80px"
        :disabled="drawerType === 'view'"
      >
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="所属辖区" prop="deptId">
              <el-tree-select
                v-model="detail.deptId"
                lazy
                :load="loadDeptNode"
                node-key="id"
                check-strictly
                :disabled="drawerType === 'view'"
                :show-arrow="false"
                :cache-data="deptCacheData"
                :props="{
                  children: 'children',
                  label: 'label',
                  value: 'id',
                  isLeaf: 'isLeaf',
                }"
                :default-expand-all="false"
                :expand-on-click-node="true"
                style="width: 100%"
                @change="handleDeptTreeChange"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="组织类型" prop="typeId" required>
              <el-select
                v-model="detail.typeId"
                placeholder="请选择组织类型"
                style="width: 100%"
              >
                <el-option
                  v-for="item in typeList"
                  :key="item.id"
                  :label="item.organizationType"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="组织名称" prop="name" required>
              <el-input
                v-model.trim="detail.name"
                placeholder="请输入组织名称"
                :maxlength="100"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系方式" prop="mobile">
              <el-input
                v-model.trim="detail.mobile"
                placeholder="请输入联系方式"
                :maxlength="20"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="简介" prop="description">
              <el-input
                v-model.trim="detail.description"
                type="textarea"
                :rows="3"
                placeholder="请输入简介"
                :maxlength="200"
                show-word-limit
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="地址" prop="address">
              <el-input
                v-model.trim="detail.address"
                placeholder="请输入地址"
                :maxlength="200"
              />
            </el-form-item>
          </el-col>

        </el-row>
      </el-form>
    </Drawer>
  </MainContainer>
</template>

<style scoped lang="scss">
.left-tree {
  width: 280px;
  height: 100%;
  background: #fff;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .tree-header {
    padding: 16px;
    flex-shrink: 0;
  }

  .tree-content {
    flex: 1;
    overflow: auto;
    padding: 0 16px 16px;
  }
}

.tree-node {
  display: flex;
  align-items: center;
  font-size: 14px;
}

// vxe-tree 样式
.left-tree {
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
  width: 100%;
  height: 100%;
  display: flex;
}

:deep(.vxe-tree--node-trigger) {
  flex: 1;
  display: flex;
  align-items: center;
  min-height: 32px;
  box-sizing: border-box;
  padding: 0 12px;
  transition: color 0.2s;
}

:deep(.vxe-tree--node-item.is--current),
:deep(.vxe-tree--node-item:hover) {
  background-color: var(--el-color-primary-light-9);
  border-radius: 8px;
}

.department-tree__node-trigger.is-active,
:deep(.vxe-tree--node-item:hover .department-tree__node-trigger) {
  color: var(--el-color-primary);
}

.department-tree__node {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  cursor: pointer;
}

.department-tree__node :deep(.udp-icon) {
  display: inline-flex;
  align-items: center;
}
</style>
