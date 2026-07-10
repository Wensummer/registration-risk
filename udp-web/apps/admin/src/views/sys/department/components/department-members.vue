<script setup lang="ts">
import type { Account } from '#/api/account/types';

import { onMounted, ref } from 'vue';

import { Search } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

import { getAccountListByDepartmentId } from '#/api/account/index';
import { AccountItem } from '#/components/account-item';

const props = defineProps({
  departmentId: {
    type: String,
    default: '',
  },
  departmentName: {
    type: String,
    default: '',
  },
});

// 搜索关键词
const keyword = ref('');

// 成员列表数据
const memberList = ref<Account[]>([]);
const loading = ref(false);

// 分页参数
const pagination = ref({
  page: 1,
  pageSize: 10,
  total: 0,
});

// 加载成员数据
const loadMembers = async (resetPage = false) => {
  if (!props.departmentId) return;

  if (resetPage) {
    pagination.value.page = 1;
  }

  loading.value = true;
  try {
    const params = {
      current: pagination.value.page,
      size: pagination.value.pageSize,
      model: {
        departmentId: props.departmentId,
        ...(keyword.value && { loginCode: keyword.value }),
      },
    };

    const response = await getAccountListByDepartmentId(params);
    memberList.value = response.records || [];
    pagination.value.total = response.total || 0;
  } catch (error) {
    console.error('Failed to load department accounts:', error);
    ElMessage.error('加载部门账号失败');
    memberList.value = [];
    pagination.value.total = 0;
  } finally {
    loading.value = false;
  }
};

// 搜索成员
const handleSearch = () => {
  loadMembers(true);
};

// 分页变化
const handlePageChange = (page: number) => {
  pagination.value.page = page;
  loadMembers();
};

// 每页条数变化
const handleSizeChange = (size: number) => {
  pagination.value.pageSize = size;
  pagination.value.page = 1;
  loadMembers();
};

onMounted(() => {
  loadMembers(true);
});
</script>

<template>
  <div class="w-full">
    <!-- 搜索区域 -->
    <div class="mb-4">
      <el-input
        v-model="keyword"
        placeholder="请输入账号昵称或登录账号，按回车键查询"
        clearable
        @keyup.enter="handleSearch"
        @clear="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <div
      v-if="memberList.length > 0"
      class="flex h-[400px] w-full flex-col gap-3 overflow-y-auto"
    >
      <AccountItem
        v-for="item in memberList"
        :key="item.id"
        :account="item"
        :avatar-width="40"
        show-avatar
        show-avatar-img
        show-department
        class="bg-primary-50 rounded-[var(--radius)] p-3 dark:bg-gray-800"
      />
    </div>
    <ElEmpty v-else description="暂无数据" />
    <!-- 分页 -->
    <el-pagination
      v-if="pagination.total > 10"
      class="mt-4"
      v-model:current-page="pagination.page"
      v-model:page-size="pagination.pageSize"
      :page-sizes="[10, 20, 50, 100]"
      :total="pagination.total"
      layout="total, ->,  sizes, prev, pager, next"
      @size-change="handleSizeChange"
      @current-change="handlePageChange"
    />
  </div>
</template>

<style scoped lang="scss">
.icon-circle {
  width: 32px;
  height: 32px;
  color: white;
  background-color: #409eff;
  border-radius: 50%;
}
</style>
