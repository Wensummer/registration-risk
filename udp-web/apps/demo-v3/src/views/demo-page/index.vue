<script setup lang="ts">
import type { FormItemConfig, SearchItemConfig, TableColumn } from '@udp/component-ui';

import { computed, h, onMounted, reactive, ref } from 'vue';

import { Dialog, Form, Icon, Search, Table, useTable } from '@udp/component-ui';

import { Plus } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';

import { MainContainer } from '#/components/main-container';

// 查询表单
const searchParams = ref({
  organizationType: '',
  typeCode: '',
});

const searchItems: SearchItemConfig[] = [
  {
    prop: 'organizationType',
    label: '机构类型',
    type: 'input',
    placeholder: '请输入机构类型',
  },
  {
    prop: 'typeCode',
    label: '类型编码',
    type: 'input',
    placeholder: '请输入类型编码',
  },
];

// 表格列配置
const columns = reactive<TableColumn[]>([
  {
    prop: 'organizationType',
    label: '机构类型',
    minWidth: 150,
    showOverflowTooltip: true,
    render: ({ row }) =>
      h(
        'span',
        {
          class: 'text-primary cursor-pointer',
          onClick: () => {
            handleView(row);
          },
        },
        row.organizationType,
      ),
  },
  { prop: 'typeCode', label: '类型编码', minWidth: 150, showOverflowTooltip: true },
  { prop: 'sort', label: '排序', minWidth: 80 },
  { prop: 'updateBy', label: '更新人', minWidth: 100 },
  { prop: 'updateTime', label: '更新时间', minWidth: 160 },
]);

// 卡片配置
const cardOptions = ref({
  title: 'organizationType',
  icon: 'mdi:office-building-outline',
  columns: [
    { prop: 'typeCode', label: '类型编码', className: 'w-full truncate' },
    { prop: 'sort', label: '排序' },
    { prop: 'updateTime', label: '更新时间', className: 'w-full truncate' },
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
    onClick: (row: any) => handleEdit(row),
  },
  {
    text: '删除',
    type: 'danger',
    link: true,
    onClick: (row: any) => handleDelete(row),
  },
];

// 模拟列表数据
const mockData = ref([
  { id: '1', organizationType: '网格中心', typeCode: 'WGZX', sort: 1, updateBy: '张三', updateTime: '2025-01-15 10:00:00', status: '0' },
  { id: '2', organizationType: '治理中心', typeCode: 'ZLZX', sort: 2, updateBy: '李四', updateTime: '2025-02-20 14:30:00', status: '0' },
  { id: '3', organizationType: '指挥中心', typeCode: 'ZHZX', sort: 3, updateBy: '王五', updateTime: '2025-03-10 09:15:00', status: '0' },
  { id: '4', organizationType: '服务中心', typeCode: 'FWZX', sort: 4, updateBy: '赵六', updateTime: '2025-04-05 16:00:00', status: '0' },
  { id: '5', organizationType: '调度中心', typeCode: 'DDZX', sort: 5, updateBy: '孙七', updateTime: '2025-05-18 11:20:00', status: '0' },
]);

// 配置 API（模拟）
const api = {
  list: () => Promise.resolve({
    records: mockData.value,
    total: mockData.value.length,
  }),
};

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
} = useTable({
  api,
});

// 抽屉相关
const drawerVisible = ref(false);
const drawerType = ref<'add' | 'edit' | 'view'>('add');
const formRef = ref();
const submitLoading = ref(false);
const currentRow = ref<any>({});

const detail = reactive({
  id: '',
  organizationType: '',
  typeCode: '',
  sort: 1,
  status: '0',
});

const drawerTitle = computed(() => {
  const titles = { add: '新增机构类型', edit: '编辑机构类型', view: '查看机构类型' };
  return titles[drawerType.value];
});

// 校验机构类型是否重复（模拟）
const validateOrganizationType = async (_rule: any, value: string) => {
  if (!value) return true;
  const duplicate = mockData.value.find(
    (item) => item.organizationType === value && item.id !== detail.id,
  );
  if (duplicate) {
    throw new Error('校验失败，机构类型重复！');
  }
  return true;
};

// 校验类型编码是否重复（模拟）
const validateTypeCode = async (_rule: any, value: string) => {
  if (!value) return true;
  const duplicate = mockData.value.find(
    (item) => item.typeCode === value && item.id !== detail.id,
  );
  if (duplicate) {
    throw new Error('校验失败，类型编码重复！');
  }
  return true;
};

// 表单配置
const formItems = computed<FormItemConfig[]>(() => [
  {
    prop: 'organizationType',
    label: '机构类型',
    type: 'input',
    required: true,
    placeholder: '请输入相应的机构类型',
    props: {
      maxlength: 100,
    },
    rules: [
      { required: true, message: '请输入机构类型', trigger: 'blur' },
      { pattern: /^[\u4e00-\u9fa5]+[a-zA-Z0-9_]*$/, message: '机构类型必须包含中文，可包含字母、数字和下划线！', trigger: 'blur' },
      { validator: validateOrganizationType, trigger: 'blur' },
    ],
  },
  {
    prop: 'typeCode',
    label: '类型编码',
    type: 'input',
    required: true,
    placeholder: '请输入类型编码',
    props: {
      maxlength: 100,
    },
    rules: [
      { required: true, message: '请输入类型编码', trigger: 'blur' },
      { validator: validateTypeCode, trigger: 'blur' },
    ],
  },
  {
    prop: 'sort',
    label: '排序',
    type: 'number',
    props: {
      min: 0,
      max: 1000000,
      precision: 0,
    },
  },
]);

// 新增
const handleAdd = () => {
  Object.assign(detail, { id: '', organizationType: '', typeCode: '', sort: 1, status: '0' });
  drawerType.value = 'add';
  drawerVisible.value = true;
};

// 状态切换（模拟）
const handleStatusChange = async (row: any, status: string) => {
  const item = mockData.value.find((d: any) => d.id === row.id);
  if (item) item.status = status;
  refresh();
};

// 编辑
const handleEdit = async (row: any) => {
  drawerType.value = 'edit';
  await getDetail(row.id);
  drawerVisible.value = true;
};

// 查看
const handleView = async (row: any) => {
  drawerType.value = 'view';
  await getDetail(row.id);
  drawerVisible.value = true;
};

// 获取详情（模拟）
const getDetail = async (id: string) => {
  const res = mockData.value.find((item: any) => item.id === id);
  if (res) {
    Object.assign(detail, res);
    currentRow.value = res;
  } else {
    ElMessage.error('获取失败');
  }
};

// 删除（模拟）
const handleDelete = (row: any) => {
  ElMessageBox.confirm('是否确定删除这条数据？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    const index = mockData.value.findIndex((item: any) => item.id === row.id);
    if (index > -1) mockData.value.splice(index, 1);
    ElMessage.success('删除成功');
    pagination.currentPage = 1;
    refresh();
  });
};

// 提交（模拟）
const handleSubmit = async () => {
  if (!formRef.value) return;
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) {
    ElMessage.error('请填写必填项');
    return;
  }
  const formValues = formRef.value.getValues();
  submitLoading.value = true;
  try {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (drawerType.value === 'add') {
      mockData.value.push({
        ...formValues,
        id: String(Date.now()),
        updateBy: '当前用户',
        updateTime: new Date().toLocaleString(),
        status: '0',
      });
    } else {
      const index = mockData.value.findIndex((item: any) => item.id === detail.id);
      if (index > -1) {
        Object.assign(mockData.value[index], formValues, { updateBy: '当前用户', updateTime: new Date().toLocaleString() });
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
  formRef.value?.resetFields();
};

onMounted(() => {
  // 初始化加载
});
</script>

<template>
  <MainContainer>
    <template #search>
      <Search
        v-model="searchParams"
        :items="searchItems"
        @search="search"
        @reset="reset"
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
      action-width="120px"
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

    <!-- 弹窗 -->
    <Dialog
      v-model="drawerVisible"
      :title="drawerTitle"
      :type="drawerType"
      width="600px"
      :show-confirm-button="drawerType !== 'view'"
      :cancel-text="drawerType === 'view' ? '关闭' : '取消'"
      :confirm-loading="submitLoading"
      @confirm="handleSubmit"
      @closed="handleDrawerClosed"
    >
      <Form
        ref="formRef"
        :items="formItems"
        :initial-values="detail"
        :show-actions="false"
        label-width="80px"
        :disabled="drawerType === 'view'"
      />
    </Dialog>
  </MainContainer>
</template>

<style scoped lang="scss">
</style>
