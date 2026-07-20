<script setup lang="ts">
import type { LoginLogResponse } from '#/api/log/types';

import { h, ref } from 'vue';

import { Table, useTable } from '@udp/component-ui';
import { useUserStore } from '@udp/stores';

import { getLoginLogCurrentPage } from '#/api/log';
import { StatusTag } from '#/components/custom-tags';

const userStore = useUserStore();

const columns = [
  {
    prop: 'loginType',
    label: '登录类型',
    width: 100,
    render: ({ row }: { row: LoginLogResponse }) =>
      h(StatusTag, {
        value: row.loginType,
        activeValue: 0,
        inactiveValue: 1,
        showDot: false,
        activeText: '登录',
        inactiveText: '登出',
      }),
  },
  { prop: 'loginIp', label: '登录IP', minWidth: 140 },
  { prop: 'loginDevice', label: '登录设备', minWidth: 150 },
  { prop: 'loginTime', label: '登录时间', minWidth: 180 },
  {
    prop: 'loginStatus',
    label: '登录状态',
    width: 100,
    render: ({ row }: { row: LoginLogResponse }) =>
      h(StatusTag, {
        value: row.loginStatus,
        activeValue: 1,
        inactiveValue: 0,
        activeText: '成功',
        inactiveText: '失败',
      }),
  },
];

const loginTimeRange = ref<string[]>([]);

const loginApi = {
  list: getLoginLogCurrentPage,
};

const {
  loading,
  data,
  pagination,
  search,
  handleSizeChange,
  handleCurrentPageChange,
} = useTable({
  api: loginApi,
  beforeRequest: (params) => {
    params.model = {
      keyword: userStore.accountInfo?.loginCode,
      startTime: loginTimeRange.value[0] || undefined,
      endTime: loginTimeRange.value[1] || undefined,
    };
    return params;
  },
});

const handleReset = () => {
  loginTimeRange.value = [];
  search();
};
</script>

<template>
  <ContentCard title="登录日志">
    <div class="flex h-[calc(100%-45px)] w-full flex-col">
      <!-- 操作区域 -->
      <div class="my-4">
        <el-date-picker
          v-model="loginTimeRange"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          format="YYYY-MM-DD HH:mm:ss"
          value-format="YYYY-MM-DD HH:mm:ss"
          class="mr-4"
        />
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>

      <Table
        :data="data"
        :columns="columns"
        :loading="loading"
        :pagination="pagination"
        show-pagination
        :show-layout="false"
        :show-toolbar="false"
        layout-type="table"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
      />
    </div>
  </ContentCard>
</template>

<style scoped lang="scss">
.page-container {
  @apply flex h-full flex-col;
}

.page-header {
  @apply mb-6 flex items-start justify-between;

  .page-title {
    .title-text {
      @apply text-foreground mb-1 text-xl font-semibold;
    }

    .title-desc {
      @apply text-muted-foreground m-0 text-sm;
    }
  }

  .page-actions {
    @apply flex items-center gap-3;
  }
}

.page-divider {
  @apply mb-6 h-px w-full bg-gray-200;
}

.page-content {
  @apply flex-1 overflow-auto;

  .content-card {
    @apply bg-background rounded-[var(--radius)] border border-gray-100 p-6;
  }
}
</style>
