<script setup lang="ts">
import { ref, reactive } from 'vue';
import { ElMessage } from 'element-plus';
import { Icon } from '@udp/component-ui';

// 表格数据接口
interface TableData {
  id: number;
  name: string;
  role: string;
  department: string;
  status: string;
  date: string;
  email: string;
}

// 基础表格数据
const tableData = ref<TableData[]>([
  { id: 1, name: '张三', role: '产品经理', department: '产品部', status: 'active', date: '2024-01-15', email: 'zhangsan@example.com' },
  { id: 2, name: '李四', role: '前端开发', department: '研发部', status: 'active', date: '2024-01-16', email: 'lisi@example.com' },
  { id: 3, name: '王五', role: '后端开发', department: '研发部', status: 'inactive', date: '2024-01-17', email: 'wangwu@example.com' },
  { id: 4, name: '赵六', role: 'UI设计师', department: '设计部', status: 'active', date: '2024-01-18', email: 'zhaoliu@example.com' },
  { id: 5, name: '钱七', role: '测试工程师', department: '测试部', status: 'pending', date: '2024-01-19', email: 'qianqi@example.com' },
]);

// 可展开表格数据
const expandTableData = ref<TableData[]>([
  { id: 1, name: '张三', role: '产品经理', department: '产品部', status: 'active', date: '2024-01-15', email: 'zhangsan@example.com' },
  { id: 2, name: '李四', role: '前端开发', department: '研发部', status: 'active', date: '2024-01-16', email: 'lisi@example.com' },
]);

// 树形表格数据
const treeTableData = ref([
  {
    id: 1,
    name: '研发部',
    role: '部门',
    department: '-',
    status: 'active',
    date: '2024-01-01',
    email: '-',
    children: [
      { id: 11, name: '前端组', role: '小组', department: '研发部', status: 'active', date: '2024-01-02', email: '-' },
      { id: 12, name: '后端组', role: '小组', department: '研发部', status: 'active', date: '2024-01-03', email: '-' },
    ],
  },
  {
    id: 2,
    name: '产品部',
    role: '部门',
    department: '-',
    status: 'active',
    date: '2024-01-04',
    email: '-',
    children: [
      { id: 21, name: '产品一组', role: '小组', department: '产品部', status: 'active', date: '2024-01-05', email: '-' },
    ],
  },
]);

// 展开行
const expands = ref<number[]>([]);

// 状态标签类型
const getStatusType = (status: string) => {
  const typeMap: Record<string, any> = {
    active: 'success',
    inactive: 'info',
    pending: 'warning',
  };
  return typeMap[status] || 'info';
};

const getStatusText = (status: string) => {
  const textMap: Record<string, string> = {
    active: '在职',
    inactive: '离职',
    pending: '试用期',
  };
  return textMap[status] || status;
};

// 操作
const handleEdit = (row: TableData) => {
  ElMessage.success(`编辑：${row.name}`);
};

const handleDelete = (row: TableData) => {
  ElMessage.warning(`删除：${row.name}`);
};

const handleView = (row: TableData) => {
  ElMessage.info(`查看：${row.name}`);
};

// 表格选择
const handleSelectionChange = (selection: TableData[]) => {
  console.log('选中的数据：', selection);
};

// 排序
const handleSortChange = ({ column, prop, order }: any) => {
  console.log('排序变化：', { column, prop, order });
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Table 表格 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-regular))]">
        基于 Element Plus 封装的 UDP UI 表格组件，用于展示多条结构类似的数据，可对数据进行排序、筛选、对比或其他自定义操作
      </p>
    </div>

    <!-- 区域1：基础表格 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础表格
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        基础的表格展示，包含选择框、数据列和操作列
      </p>
      <UdpTable :data="tableData" border stripe @selection-change="handleSelectionChange">
        <UdpTableColumn type="selection" width="55" />
        <UdpTableColumn type="index" label="序号" width="60" />
        <UdpTableColumn prop="name" label="姓名" width="100" />
        <UdpTableColumn prop="role" label="职位" width="120" />
        <UdpTableColumn prop="department" label="部门" width="100" />
        <UdpTableColumn prop="status" label="状态" width="90">
          <template #default="{ row }">
            <UdpTag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </UdpTag>
          </template>
        </UdpTableColumn>
        <UdpTableColumn prop="date" label="入职日期" width="110" />
        <UdpTableColumn label="操作" fixed="right" width="200">
          <template #default="{ row }">
            <UdpButton type="primary" size="small" link @click="handleView(row)">
              查看
            </UdpButton>
            <UdpButton type="primary" size="small" link @click="handleEdit(row)">
              编辑
            </UdpButton>
            <UdpButton type="danger" size="small" link @click="handleDelete(row)">
              删除
            </UdpButton>
          </template>
        </UdpTableColumn>
      </UdpTable>
    </div>

    <!-- 区域2：带边框和斑马纹 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        表格样式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        不同样式的表格展示
      </p>
      <div class="space-y-4">
        <!-- 带边框 -->
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-regular))]">
            带边框表格
          </h4>
          <UdpTable :data="tableData" border>
            <UdpTableColumn prop="name" label="姓名" width="100" />
            <UdpTableColumn prop="role" label="职位" />
            <UdpTableColumn prop="department" label="部门" />
          </UdpTable>
        </div>

        <!-- 斑马纹 -->
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-regular))]">
            斑马纹表格
          </h4>
          <UdpTable :data="tableData" stripe>
            <UdpTableColumn prop="name" label="姓名" width="100" />
            <UdpTableColumn prop="role" label="职位" />
            <UdpTableColumn prop="department" label="部门" />
          </UdpTable>
        </div>
      </div>
    </div>

    <!-- 区域3：可排序表格 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        可排序表格
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        点击表头可对列进行排序
      </p>
      <UdpTable :data="tableData" border @sort-change="handleSortChange">
        <UdpTableColumn prop="id" label="ID" width="80" sortable />
        <UdpTableColumn prop="name" label="姓名" width="100" sortable />
        <UdpTableColumn prop="role" label="职位" sortable />
        <UdpTableColumn prop="date" label="入职日期" sortable />
      </UdpTable>
    </div>

    <!-- 区域4：可展开表格 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        可展开行
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        点击展开按钮可查看更多信息
      </p>
      <UdpTable :data="expandTableData" border>
        <UdpTableColumn type="expand">
          <template #default="{ row }">
            <div class="p-4 bg-gray-50">
              <p class="m-0 mb-2"><strong>详细信息：</strong></p>
              <p class="m-0 mb-1">姓名：{{ row.name }}</p>
              <p class="m-0 mb-1">邮箱：{{ row.email }}</p>
              <p class="m-0 mb-1">部门：{{ row.department }}</p>
              <p class="m-0">入职日期：{{ row.date }}</p>
            </div>
          </template>
        </UdpTableColumn>
        <UdpTableColumn prop="name" label="姓名" width="100" />
        <UdpTableColumn prop="role" label="职位" />
        <UdpTableColumn prop="department" label="部门" />
        <UdpTableColumn prop="status" label="状态" width="90">
          <template #default="{ row }">
            <UdpTag :type="getStatusType(row.status)" size="small">
              {{ getStatusText(row.status) }}
            </UdpTag>
          </template>
        </UdpTableColumn>
      </UdpTable>
    </div>

    <!-- 区域5：树形数据表格 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        树形数据表格
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        用于展示有层级关系的数据
      </p>
      <UdpTable :data="treeTableData" border row-key="id" default-expand-all>
        <UdpTableColumn prop="name" label="名称" width="180" />
        <UdpTableColumn prop="role" label="类型" width="100" />
        <UdpTableColumn prop="department" label="上级部门" />
        <UdpTableColumn prop="date" label="创建日期" width="110" />
      </UdpTable>
    </div>

    <!-- 区域6：固定表头和列 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        固定表头和列
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        纵向内容过多时，固定表头；横向内容过多时，固定列
      </p>
      <UdpTable :data="tableData" border height="250" style="width: 100%">
        <UdpTableColumn prop="name" label="姓名" width="100" fixed />
        <UdpTableColumn prop="role" label="职位" width="120" />
        <UdpTableColumn prop="department" label="部门" width="100" />
        <UdpTableColumn prop="status" label="状态" width="90" />
        <UdpTableColumn prop="email" label="邮箱" min-width="180" />
        <UdpTableColumn prop="date" label="入职日期" width="110" />
        <UdpTableColumn label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <UdpButton type="primary" size="small" link @click="handleEdit(row)">
              编辑
            </UdpButton>
            <UdpButton type="danger" size="small" link @click="handleDelete(row)">
              删除
            </UdpButton>
          </template>
        </UdpTableColumn>
      </UdpTable>
    </div>

    <!-- 区域7：自定义列模板 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义列模板
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        自定义列的显示内容，如头像、进度条等
      </p>
      <UdpTable :data="tableData" border>
        <UdpTableColumn label="头像" width="80">
          <template #default>
            <UdpAvatar :size="40" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
          </template>
        </UdpTableColumn>
        <UdpTableColumn prop="name" label="姓名" width="100" />
        <UdpTableColumn prop="role" label="职位" />
        <UdpTableColumn prop="department" label="部门" />
        <UdpTableColumn prop="status" label="状态" width="100">
          <template #default="{ row }">
            <UdpTag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </UdpTag>
          </template>
        </UdpTableColumn>
        <UdpTableColumn label="进度" width="150">
          <template #default>
            <UdpProgress :percentage="crypto.getRandomValues(new Uint8Array(1))[0] / 255 * 100" :stroke-width="8" />
          </template>
        </UdpTableColumn>
      </UdpTable>
    </div>

    <!-- 区域8：表头分组 -->
    <div class="bg-white rounded-[var(--radius)] p-6">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        表头分组
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        表头可以进行多级分组
      </p>
      <UdpTable :data="tableData" border>
        <UdpTableColumn prop="name" label="姓名" width="100" />
        <UdpTableColumn label="工作信息">
          <UdpTableColumn prop="role" label="职位" />
          <UdpTableColumn prop="department" label="部门" />
        </UdpTableColumn>
        <UdpTableColumn label="其他信息">
          <UdpTableColumn prop="date" label="入职日期" width="110" />
          <UdpTableColumn prop="status" label="状态" width="90" />
        </UdpTableColumn>
      </UdpTable>
    </div>
  </div>
</template>
