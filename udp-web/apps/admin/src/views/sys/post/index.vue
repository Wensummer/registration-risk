<script setup lang="ts">
import type {
  BaseExportParams,
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import { computed, nextTick, onMounted, ref, watch } from 'vue';

import {
  BusinessFilterBar,
  Drawer,
  ExportButton,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';
import { ElMessage } from 'element-plus';

import { listDepartment } from '#/api/department';
import {
  deletePost,
  exportPost,
  getExtendList,
  getPostById,
  getPostList,
} from '#/api/post';
import { DepartmentTree } from '#/components/department-tree';
import { MainContainer } from '#/components/main-container';

import ExtendManage from './components/extend-manage.vue';
import PostForm from './components/post-form.vue';

// 查询参数
const searchParams = ref({});
const filterItems: BusinessFilterItem[] = [
  {
    prop: 'postName',
    type: 'input',
    width: 240,
    placeholder: '请输入岗位名称',
  },
];

// 部门树相关
const selectedDepartmentId = ref<null | string>(null);
const selectedDepartmentName = ref<string>('');
const departmentSearchText = ref('');
const departmentTreeData = ref<any[]>([]);

const expandAllflag = ref(false);

const filterNode = async (value: string) => {
  const res = await listDepartment({ departName: value, status: 1 });
  departmentTreeData.value =
    res.map((item: any) => {
      return {
        ...item,
        isLeaf: !item.hasChild,
      };
    }) || [];
};

watch(departmentSearchText, (val) => {
  expandAllflag.value = val !== '';
  console.log('expandAllflag.value', expandAllflag.value);
  filterNode(val);
});

// 扩展属性配置
const extendFields = ref<any[]>([]);

// 基础列配置
const baseColumns = [
  { prop: 'postName', label: '岗位名称', minWidth: 120 },
  { prop: 'postCode', label: '岗位编码', minWidth: 120 },
  { prop: 'departName', label: '岗位机构', minWidth: 100 },
  { prop: 'postSort', label: '排序', minWidth: 80 },
];

// 动态生成列配置
const columns = computed<TableColumn[]>(() => {
  const dynamicColumns: TableColumn[] = [...baseColumns];

  // 先添加创建时间列
  dynamicColumns.push({ prop: 'createTime', label: '创建时间', minWidth: 160 });

  // 然后添加扩展属性列（只显示isShow为1的）- 在创建时间列之后
  extendFields.value
    .filter((field) => field.isShow === 1)
    .forEach((field) => {
      dynamicColumns.push({
        prop: `extend_${field.id}`,
        label: field.fieldName,
        minWidth: 120,
        slot: `extend_${field.id}`,
      });
    });

  return dynamicColumns;
});
const tableRef = ref();
watch(
  () => columns.value,
  () => {
    // 当部门选择变化时，重新获取扩展属性列表
    nextTick(() => {
      tableRef.value?.doLayout();
    });
  },
  {
    immediate: true,
  },
);

// 配置 API
const api = {
  list: ({ model, current, size }: any) => {
    // 构造分页参数
    const pageParam = {
      model: {
        postName: model.postName || undefined,
        departId: selectedDepartmentId.value || model.departId || undefined,
      },
      current: current || 1,
      size: size || 10,
    };
    return getPostList(pageParam).then((res) => {
      return res;
    });
  },
  delete: (id: string) => deletePost({ id }),
};

const dataLayout = ref<'card' | 'table'>('table');

const handleDataLayout = (value: string) => {
  dataLayout.value = value as 'card' | 'table';
};

const handleFilterSearch = (params: Record<string, any>) => {
  search(params);
};

const handleFilterReset = () => {
  reset();
};

// 使用 Hook
const {
  loading,
  data,
  pagination,
  refresh,
  reset,
  search,
  deleteRow,
  handleSizeChange,
  handleCurrentPageChange,
} = useTable({
  api,
  initParams: {},
});

// 弹窗控制
const drawerVisible = ref(false);
const viewDrawerVisible = ref(false);
const extendDrawerVisible = ref(false);
const postFormRef = ref<typeof PostForm>();
const currentRowData = ref<any>({});

// 新增岗位
const handleAdd = () => {
  currentRowData.value = {};
  drawerVisible.value = true;
};

// 编辑岗位
const handleEdit = async (row: any, _index: number) => {
  try {
    // 获取岗位详情（包含扩展属性）
    const res = await getPostById({ id: row.id });
    currentRowData.value = res;
    drawerVisible.value = true;
  } catch {
    ElMessage.error('获取岗位详情失败');
  }
};

const iconActionBtns: IconActionItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    access: ['post.update'],
    onClick: (row: any) => handleEdit(row, 0),
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    access: ['post.delete'],
    onClick: (row: any) => deleteRow(row, true),
  },
];

// 查看详情
const handleView = async (row: any, _index: number) => {
  try {
    // 获取岗位详情（包含扩展属性）
    const res = await getPostById({ id: row.id });
    currentRowData.value = res;
    viewDrawerVisible.value = true;
  } catch {
    ElMessage.error('获取岗位详情失败');
  }
};

// 提交成功
const handleSubmitSuccess = async () => {
  const flag = await postFormRef.value?.handleSubmit();
  if (flag) {
    drawerVisible.value = false;
    refresh();
  }
};

// 扩展属性管理
const handleExtendManage = () => {
  extendDrawerVisible.value = true;
};

// 解析CHECKBOX类型的扩展属性值
const resolveCheckboxValue = (extendValue: any, options: any[]): string => {
  try {
    const valueArray = JSON.parse(extendValue.fieldValue || '[]');
    if (Array.isArray(valueArray) && valueArray.length > 0) {
      const labels = valueArray.map(
        (value) => options.find((opt: any) => opt.value === value)?.label || value,
      );
      return labels.join(', ');
    }
    return '';
  } catch {
    return extendValue.fieldValue;
  }
};

// 解析带选项的扩展属性值
const resolveOptionValue = (extendValue: any): string | undefined => {
  if (!extendValue.fieldOption) return undefined;
  try {
    const options = JSON.parse(extendValue.fieldOption);
    if (options.length <= 0) return undefined;
    if (extendValue.fieldType === 'CHECKBOX') {
      return resolveCheckboxValue(extendValue, options);
    }
    return options.find((item: any) => item.value === extendValue.fieldValue)?.label;
  } catch {
    return undefined;
  }
};

// 获取扩展属性值
const getExtendValue = (row: any, id: string) => {
  if (!row.extendValues || !Array.isArray(row.extendValues)) {
    return '';
  }
  // 确保ID匹配时进行字符串比较
  const extendValue = row.extendValues.find(
    (item: any) => String(item.fieldsId) === String(id),
  );

  if (!extendValue) return '';

  return resolveOptionValue(extendValue) ?? extendValue.fieldValue;
};

const cardOptions = computed(() => ({
  title: 'postName',
  icon: 'mdi:briefcase-account-outline',
  columns: [
    { prop: 'postCode', label: '岗位编码', className: 'w-full truncate' },
    { prop: 'departName', label: '岗位机构', className: 'w-full truncate' },
    { prop: 'postSort', label: '排序', className: 'w-full truncate' },
    { prop: 'createTime', label: '创建时间', className: 'w-full truncate' },
    ...extendFields.value
      .filter((field) => field.isShow === 1)
      .slice(0, 2)
      .map((field) => ({
        prop: `extend_${field.id}`,
        label: field.fieldName,
        className: 'w-full truncate',
        render: ({ row }: { row: any }) => getExtendValue(row, field.id) || '',
      })),
  ],
  showActions: true,
}));

// 加载扩展属性配置
const loadExtendFields = async () => {
  try {
    const res = await getExtendList();
    extendFields.value = res || [];
  } catch (error) {
    console.error('加载扩展属性配置失败:', error);
  }
};

// 刷新扩展属性数据
const refreshExtendData = async () => {
  await loadExtendFields();
  refresh();
};

// 处理部门选择
const handleDepartmentSelect = (data: any) => {
  if (data.id === selectedDepartmentId.value) {
    selectedDepartmentId.value = '';
    selectedDepartmentName.value = '';
  } else {
    selectedDepartmentId.value = data.id;
    selectedDepartmentName.value = data.departName;
  }
  // 重新加载岗位列表
  refresh();
};

// 计算导出参数
const exportParams = computed<BaseExportParams>(() => {
  const normalizedColumns = tableRef.value?.normalizedColumns || [];

  // 获取基础字段
  const baseFields = normalizedColumns
    .filter((item: any) => !item.hidden && !item.prop.startsWith('extend_'))
    .map((item: any) => item.prop);

  // 获取扩展属性字段
  const extendFieldIds = normalizedColumns
    .filter((item: any) => !item.hidden && item.prop.startsWith('extend_'))
    .map((item: any) => item.prop.replace('extend_', ''));

  return {
    // 查询条件
    queryCondition: {
      ...searchParams.value,
      departId: selectedDepartmentId.value || undefined,
    },
    // 文件名
    fileName: '岗位数据.xlsx',
    // 选中的字段
    selectedFields: baseFields,
    // 扩展属性字段ID
    extendFieldIds,
    // 基础字段（保持兼容性）
    columns: baseFields,
    filter: searchParams.value,
  };
});

onMounted(async () => {
  await loadExtendFields();
  refresh();
});
</script>

<template>
  <MainContainer>
    <template #side>
      <div
        class="flex h-full w-[30vw] max-w-[300px] flex-col border-r border-gray-200 p-4"
      >
        <DepartmentTree @node-click="handleDepartmentSelect" />
      </div>
    </template>
    <div class="bg-background flex h-full w-full flex-col overflow-hidden">
      <BusinessFilterBar
        v-model="searchParams"
        :items="filterItems"
        :loading="loading"
        @search="handleFilterSearch"
        @reset="handleFilterReset"
      />
      <Table
        ref="tableRef"
        :data="data"
        :columns="columns"
        :card-options="cardOptions"
        :loading="loading"
        :pagination="pagination"
        show-toolbar
        show-top-actions
        show-pagination
        show-action
        layout-type="table"
        action-width="110px"
        :show-layout="true"
        @refresh="refresh"
        @data-layout="handleDataLayout"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
        :on-view="handleView"
      >
        <template #top-actions>
          <div class="flex flex-wrap items-center gap-2">
            <IconButton
              v-access:code="['post.add']"
              type="primary"
              icon-type="add"
              @click="handleAdd"
            >
              新增岗位
            </IconButton>
            <ExportButton
              :export-api="exportPost"
              :params="exportParams"
              text="导出"
              loading-type="progress"
              :show-progress="true"
              :min-loading-time="1200"
              success-message="岗位数据导出成功"
              error-message="岗位数据导出失败，请重试"
            />
            <IconButton icon-type="setting" @click="handleExtendManage">
              扩展属性管理
            </IconButton>
          </div>
        </template>
        <!-- 动态扩展属性模板 -->
        <template
          v-for="field in extendFields.filter((f) => f.isShow === 1)"
          :key="field.id"
          #[`extend_${field?.id}`]="{ row }"
        >
          <span>{{ getExtendValue(row, field.id) || '' }}</span>
        </template>
        <template #action="{ row }">
          <IconActionGroup :actions="iconActionBtns" :row="row" />
        </template>
        <template #card-actions="{ row }">
          <IconActionGroup :actions="iconActionBtns" :row="row" />
        </template>
      </Table>
    </div>
    <!-- 新增/编辑抽屉 -->
    <Drawer
      v-model="drawerVisible"
      :title="currentRowData?.id ? '编辑岗位' : '新增岗位'"
      :type="currentRowData?.id ? 'edit' : 'add'"
      size="600px"
      @confirm="handleSubmitSuccess"
    >
      <PostForm
        ref="postFormRef"
        :edit-data="currentRowData"
        :expand-fields="extendFields"
      />
    </Drawer>

    <!-- 扩展属性管理抽屉 -->
    <Drawer
      v-model="extendDrawerVisible"
      title="扩展属性管理"
      icon="mdi:drive-document"
      size="600px"
      :show-confirm-button="false"
    >
      <ExtendManage @refresh="refreshExtendData" />
    </Drawer>
  </MainContainer>
</template>
