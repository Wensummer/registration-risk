<script setup lang="ts">
import type {
  BusinessFilterItem,
  BusinessPageTabItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type {
  CacheItem,
  ServiceInstance,
  SystemEnvironment,
} from '#/api/cache';

import { computed, h, onMounted, ref } from 'vue';

import {
  BusinessFilterBar,
  BusinessPageTabs,
  Drawer,
  IconActionGroup,
  Table,
  useTable,
} from '@udp/component-ui';

import { ElMessage, ElMessageBox, ElTooltip } from 'element-plus';

import {
  clearAllCache,
  deleteCache,
  getCacheDetail,
  getCacheList,
  getServiceInstances,
  getSystemEnvironment,
} from '#/api/cache';
import { MainContainer } from '#/components/main-container';

import CacheDetail from './components/cache-detail.vue';

// 缓存类型：redis 或 caffeine
const cacheType = ref('redis');

// 微服务相关状态
const systemEnvironment = ref<SystemEnvironment>({ isMicroservice: false });
const serviceInstances = ref<ServiceInstance[]>([]);
const selectedInstanceId = ref<string>('');
const searchParams = ref({});

const filterItems: BusinessFilterItem[] = [
  {
    prop: 'pattern',
    type: 'input',
    width: 260,
    placeholder: '请输入缓存Key关键词',
  },
  {
    prop: 'expireTimeRange',
    label: '过期时间',
    type: 'daterange',
    width: 360,
    props: {
      type: 'datetimerange',
      format: 'YYYY-MM-DD HH:mm:ss',
      valueFormat: 'YYYY-MM-DD HH:mm:ss',
    },
    placeholder: '请选择时间范围',
  },
];

// 表格列配置
const columns: TableColumn[] = [
  {
    prop: 'cacheKey',
    label: '缓存Key',
    minWidth: 200,
    showOverflowTooltip: false,
    render: ({ row }: { row: CacheItem }) =>
      h(
        ElTooltip,
        {
          placement: 'top-start',
          teleported: true,
          popperClass: 'cache-key-tooltip',
          showAfter: 200,
        },
        {
          content: () =>
            h(
              'div',
              {
                class: 'cache-key-tooltip-content',
              },
              row.cacheKey,
            ),
          default: () =>
            h(
              'span',
              {
                class: 'block max-w-[240px] truncate',
              },
              row.cacheKey,
            ),
        },
      ),
  },
  { prop: 'expireTimeStr', label: '过期时间', minWidth: 160 },
  { prop: 'ttlStr', label: '剩余时间', minWidth: 120 },
  { prop: 'dataSizeFormatted', label: '数据大小', minWidth: 100 },
];

// 配置 API
const api = {
  list: ({ model, current, size }: any) => {
    // 处理时间范围
    let expireStartTime = null;
    let expireEndTime = null;

    if (model.expireTimeRange && Array.isArray(model.expireTimeRange)) {
      expireStartTime = model.expireTimeRange[0];
      expireEndTime = model.expireTimeRange[1];
    }

    const pageParam = {
      model: {
        pattern: model.pattern || undefined,
        expireStartTime,
        expireEndTime,
        cacheType: cacheType.value, // 添加缓存类型参数
        instanceId: systemEnvironment.value.isMicroservice
          ? selectedInstanceId.value
          : undefined, // 微服务实例ID
      },
      current: current || 1,
      size: size || 10,
    };
    return getCacheList({
      model: {
        pattern: pageParam.model.pattern,
        expireStartTime: pageParam.model.expireStartTime ?? undefined,
        expireEndTime: pageParam.model.expireEndTime ?? undefined,
        cacheType: pageParam.model.cacheType,
        instanceId: pageParam.model.instanceId,
      },
      current: pageParam.current,
      size: pageParam.size,
    });
  },
  delete: (cacheKey: string) =>
    deleteCache({
      cacheKey,
      cacheType: cacheType.value,
      instanceId: systemEnvironment.value.isMicroservice
        ? selectedInstanceId.value
        : undefined,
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
  initParams: {},
});

// 弹窗控制
const detailDrawerVisible = ref(false);
const currentRowData = ref<CacheItem | null>(null);

// 切换缓存类型
const handleCacheTypeChange = (value: string) => {
  cacheType.value = value;
  refresh();
};

// 切换微服务实例
const handleInstanceChange = (value: string) => {
  selectedInstanceId.value = value;
  refresh();
};

// 初始化系统环境和实例列表
const initSystemEnvironment = async () => {
  try {
    const envRes = await getSystemEnvironment();
    systemEnvironment.value = envRes as SystemEnvironment;
    console.log('系统环境:', systemEnvironment.value);

    // 如果是微服务环境，获取实例列表
    if (systemEnvironment.value.isMicroservice) {
      const instancesRes = await getServiceInstances();
      serviceInstances.value = instancesRes as ServiceInstance[];

      // 默认选择第一个实例
      if (serviceInstances.value.length > 0) {
        selectedInstanceId.value = serviceInstances.value[0]?.instanceId ?? '';
      }
    }
  } catch (error) {
    console.error('获取系统环境信息失败:', error);
    // 如果获取失败，默认为单体应用
    systemEnvironment.value = { isMicroservice: false };
  }
};

// 查看详情
const handleView = async (row: CacheItem) => {
  try {
    const res = await getCacheDetail({
      cacheKey: row.cacheKey,
      cacheType: cacheType.value,
      instanceId: systemEnvironment.value.isMicroservice
        ? selectedInstanceId.value
        : undefined,
    });
    // 确保获取到正确的数据结构
    currentRowData.value = res.data || res;
    detailDrawerVisible.value = true;
  } catch (error) {
    console.error('获取缓存详情失败:', error);
    ElMessage.error('获取缓存详情失败');
  }
};

// 删除缓存
const handleDelete = async (row: CacheItem) => {
  try {
    await ElMessageBox.confirm(
      '确定要删除这条数据吗？',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      },
    );

    await deleteCache({
      cacheKey: row.cacheKey,
      cacheType: cacheType.value,
      instanceId: systemEnvironment.value.isMicroservice
        ? selectedInstanceId.value
        : undefined,
    });
    ElMessage.success('删除成功');
    refresh();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败');
    }
  }
};

// 清空所有缓存
const handleClearAll = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要清空所有缓存吗？此操作不可恢复！',
      '清空确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      },
    );

    await clearAllCache(
      cacheType.value,
      systemEnvironment.value.isMicroservice
        ? selectedInstanceId.value
        : undefined,
    );
    ElMessage.success('清空成功');
    refresh();
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('清空失败');
    }
  }
};

const cacheTabItems = computed<BusinessPageTabItem[]>(() => [
  { label: 'Redis缓存', value: 'redis' },
  { label: 'Caffeine缓存', value: 'caffeine' },
]);

const actionBtns: IconActionItem[] = [
  {
    key: 'view',
    label: '查看',
    icon: 'mdi:eye-outline',
    onClick: (row: any) => handleView(row as CacheItem),
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: any) => handleDelete(row as CacheItem),
  },
];

const handleFilterSearch = (params: Record<string, any>) => {
  search(params);
};

const handleFilterReset = () => {
  reset();
};

onMounted(async () => {
  await initSystemEnvironment();
  refresh();
});
</script>

<template>
  <MainContainer>
    <div class="flex h-full w-full flex-col overflow-hidden bg-background">
      <BusinessPageTabs
        v-model="cacheType"
        :items="cacheTabItems"
        @change="handleCacheTypeChange"
      />
      <BusinessFilterBar
        v-model="searchParams"
        :items="filterItems"
        :loading="loading"
        @search="handleFilterSearch"
        @reset="handleFilterReset"
      />

      <Table
        :data="data"
        :columns="columns"
        :loading="loading"
        :pagination="pagination"
        show-toolbar
        show-top-actions
        show-pagination
        show-action
        :show-setting="false"
        :show-layout="false"
        action-width="84px"
        @refresh="refresh"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
      >
        <template #top-actions>
          <div class="flex flex-wrap items-center gap-2">
            <el-select
              v-if="systemEnvironment.isMicroservice && serviceInstances.length > 0"
              v-model="selectedInstanceId"
              placeholder="选择服务实例"
              class="w-[260px]"
              @change="handleInstanceChange"
            >
              <el-option
                v-for="instance in serviceInstances"
                :key="instance.instanceId"
                :label="`${instance.serviceName} (${instance.host}:${instance.port})`"
                :value="instance.instanceId"
              >
                <div class="flex items-center justify-between">
                  <span>{{ instance.serviceName }}</span>
                  <span class="text-xs text-[#8492a6]"
                    >{{ instance.host }}:{{ instance.port }}</span
                  >
                  <el-tag
                    :type="instance.status === 'UP' ? 'success' : 'danger'"
                    size="small"
                    class="ml-2"
                  >
                    {{ instance.status }}
                  </el-tag>
                </div>
              </el-option>
            </el-select>

            <el-button type="danger" plain @click="handleClearAll">
              清空所有缓存
            </el-button>
          </div>
        </template>
        <template #action="{ row }">
          <IconActionGroup :actions="actionBtns" :row="row" />
        </template>
      </Table>
    </div>

    <!-- 缓存详情抽屉 -->
    <Drawer
      v-model="detailDrawerVisible"
      title="缓存详情"
      type="view"
      size="600px"
      :show-confirm-button="false"
      cancel-text="关闭"
    >
      <CacheDetail v-if="currentRowData" :cache-data="currentRowData" />
    </Drawer>
  </MainContainer>
</template>

<style scoped>
:global(.cache-key-tooltip) {
  max-width: min(720px, calc(100vw - 32px));
  word-break: break-all;
  overflow-wrap: anywhere;
  white-space: normal;
}

:global(.cache-key-tooltip-content) {
  max-width: 100%;
  word-break: break-all;
  overflow-wrap: anywhere;
  white-space: normal;
}
</style>
