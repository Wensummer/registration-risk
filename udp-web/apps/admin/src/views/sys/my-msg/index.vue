<script setup lang="ts">
import type { BusinessPageTabItem, IconActionItem, TableColumn } from '@udp/component-ui';

import type { ColumnConfigType } from '#/api';

import { h, nextTick, onBeforeMount, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import {
  BusinessPageTabs,
  Drawer,
  IconActionGroup,
  Table,
  useTable,
} from '@udp/component-ui';
import { useAccessStore, useUserStore } from '@udp/stores';

import { ElMessage } from 'element-plus';

import { generateAccess } from '#/router/access';
import { accessRoutes } from '#/router/routes';

import { getTableColumns, saveTableColumns } from '#/api';
import {
  getMsgDetail,
  pageFlowMsg,
  pageMsgByAccount,
  queryReplyCount,
  readFlowMsg,
  readMsg,
} from '#/api/msg';
import { Tag } from '#/components/custom-tags';
import { MainContainer } from '#/components/main-container';

import MsgDetail from './components/msg-detail.vue';

const userStore = useUserStore();
const accessStore = useAccessStore();
const router = useRouter();

// Tab 页切换
const activeName = ref('tab1');
const tabItems: BusinessPageTabItem[] = [
  { label: '通知消息', value: 'tab1' },
  { label: '催办消息', value: 'tab2' },
];

// Tab 数据加载标记（用于懒加载优化）
const tabLoadedMap = reactive({
  tab1: false,
  tab2: false,
});

// 列表信息 - 通知消息
const columns = reactive<TableColumn[]>([
  {
    prop: 'msgTitle',
    label: '消息标题',
    minWidth: 290,
    render: ({ row }: any) => {
      return h('div', { class: 'flex items-center' }, [
        row.pinToTop
          ? h(Tag, {
              class: 'mr-1',
              value: '置顶',
              type: 'warning',
              effect: 'plain',
              size: 'small',
            })
          : null,
        h('span', row.msgTitle || ''),
      ]);
    },
  },
  { prop: 'nickName', label: '发送人', minWidth: 80 },
  {
    prop: 'readStatus',
    label: '状态',
    minWidth: 80,
    render: ({ row }: any) => {
      return h(
        'el-tag',
        {
          type: +row.readStatus === 1 ? 'success' : 'warning',
        },
        +row.readStatus === 1 ? '已读' : '未读',
      );
    },
  },
  { prop: 'readTime', label: '接收时间', minWidth: 120 },
]);

// 列表信息 - 催办消息
const flowColumns = reactive<TableColumn[]>([
  {
    prop: 'msgTitle',
    label: '消息标题',
    minWidth: 250,
    render: ({ row }: any) => {
      return h('div', { class: 'flex items-center' }, [
        +row.readStatus === 0
          ? h(Tag, {
              class: 'mr-1',
              value: '催办',
              options: [{ value: '催办', label: '催办', type: 'danger' }],
              effect: 'plain',
              size: 'small',
            })
          : null,
        h('span', row.msgTitle || ''),
      ]);
    },
  },
  { prop: 'nickName', label: '发起人', minWidth: 120 },
  {
    prop: 'readStatus',
    label: '状态',
    minWidth: 100,
    render: ({ row }: any) => {
      return h(
        'el-tag',
        {
          type: +row.readStatus === 1 ? 'success' : 'warning',
        },
        +row.readStatus === 1 ? '已读' : '未读',
      );
    },
  },
  { prop: 'createTime', label: '创建时间', minWidth: 180 },
]);

// 配置 API - 通知消息
const api = {
  list: (params: any) => pageMsgByAccount(params),
};

// 配置 API - 催办消息
const flowApi = {
  list: (params: any) => pageFlowMsg(params),
};

const dataLayout = 'table';

// 使用 Hook - 通知消息
const {
  loading,
  data,
  pagination,
  refresh,
  handleSizeChange,
  handleCurrentPageChange,
  handleSelectionChange,
} = useTable({
  api,
});

// 使用 Hook - 催办消息
const {
  loading: flowLoading,
  data: flowData,
  pagination: flowPagination,
  refresh: flowRefresh,
  handleSizeChange: flowHandleSizeChange,
  handleCurrentPageChange: flowHandleCurrentPageChange,
  handleSelectionChange: flowHandleSelectionChange,
} = useTable({
  api: flowApi,
});

// 监听 Tab 切换，自动刷新对应数据
watch(
  activeName,
  (newTab) => {
    if (newTab === 'tab1') {
      // 切换到通知消息
      if (!tabLoadedMap.tab1) {
        tabLoadedMap.tab1 = true;
      }
      refresh();
    } else if (newTab === 'tab2') {
      // 切换到催办消息
      if (!tabLoadedMap.tab2) {
        tabLoadedMap.tab2 = true;
      }
      flowRefresh();
    }
  },
  { immediate: true }, // 立即执行一次，加载初始 tab 数据
);

// 列设置查询 - 通知消息
const columnConfig = ref<ColumnConfigType>();
const getColumnConfig = () => {
  getTableColumns('myMsg').then((res) => {
    columnConfig.value = res;
    if (res.accountGridArr && res.accountGridArr.length > 0) {
      columns.forEach((item, index) => {
        const column = res.accountGridArr?.find((c) => c.prop === item.prop);
        item.hidden = column?.hidden || false;
        item.sort = column?.sort || (index + 1);
      });
      columns.sort((a, b) => (a.sort || 1) - (b.sort || 1));
    }
  });
};
const saveColumnConfig = async (
  newColumns: {
    hidden: boolean;
    prop: string;
    sort: number;
  }[],
) => {
  try {
    const res = await saveTableColumns({
      id: columnConfig.value?.id,
      accountId: userStore.accountInfo!.id,
      type: 'myMsg',
      accountGridArr: newColumns,
    });
    columnConfig.value = {
      ...columnConfig.value,
      id: res.id,
    };
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};

// 列设置查询 - 催办消息
const flowColumnConfig = ref<ColumnConfigType>();
const getFlowColumnConfig = () => {
  getTableColumns('flowMsg').then((res) => {
    flowColumnConfig.value = res;
    if (res.accountGridArr && res.accountGridArr.length > 0) {
      flowColumns.forEach((item, index) => {
        const column = res.accountGridArr?.find((c) => c.prop === item.prop);
        item.hidden = column?.hidden || false;
        item.sort = column?.sort || (index + 1);
      });
      flowColumns.sort((a, b) => (a.sort || 1) - (b.sort || 1));
    }
  });
};
const saveFlowColumnConfig = async (
  newColumns: {
    hidden: boolean;
    prop: string;
    sort: number;
  }[],
) => {
  try {
    const res = await saveTableColumns({
      id: flowColumnConfig.value?.id,
      accountId: userStore.accountInfo!.id,
      type: 'flowMsg',
      accountGridArr: newColumns,
    });
    flowColumnConfig.value = {
      ...flowColumnConfig.value,
      id: res.id,
    };
    return true;
  } catch (error) {
    console.log(error);
    return false;
  }
};

// 消息详情抽屉
const detailDrawerVisible = ref(false);
const currentMsgData = ref<any>(null);

const refreshAndWait = async () => {
  refresh();
  await nextTick();

  await new Promise<void>((resolve) => {
    const startTime = Date.now();
    let hasStartedLoading = false;
    const timer = window.setInterval(() => {
      if (loading.value) {
        hasStartedLoading = true;
      }

      const isFinished = hasStartedLoading && !loading.value;
      const isTimeout = Date.now() - startTime > 3000;
      if (isFinished || isTimeout) {
        window.clearInterval(timer);
        resolve();
      }
    }, 50);
  });
};

// 递归查找菜单的辅助函数
const findMenuByKeywords = (routes: any[], keywords: string[]): any => {
  for (const route of routes) {
    const title = route.meta?.title || '';
    const path = route.path || '';
    if (
      keywords.some(
        (keyword) => title.includes(keyword) || path.includes(keyword),
      )
    ) {
      return route;
    }
    if (route.children && route.children.length > 0) {
      const found = findMenuByKeywords(route.children, keywords);
      if (found) return found;
    }
  }
  return null;
};

// 从accessSystemNavs中查找应用ID
const findApplicationId = (appPath: string): string | undefined => {
  const appMenu = accessStore.accessSystemNavs?.find((item: any) => {
    const path = item.path || '';
    const appCode = item.meta?.appCode || '';
    return (
      path.includes(appPath) ||
      appCode.includes(appPath) ||
      path.includes('WFLOW') ||
      appCode === 'WFLOW'
    );
  });
  return appMenu?.meta?.id as string | undefined;
};

// 检查路由是否已存在
const isRouteResolved = (targetPath: string): boolean => {
  try {
    const resolved = router.resolve(targetPath);
    return resolved.name !== 'FallbackNotFound';
  } catch {
    return false;
  }
};

// 等待路由注册完成
const waitForRouteRegistered = async (targetPath: string): Promise<void> => {
  const maxRetries = 5;
  for (let i = 0; i < maxRetries; i++) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    if (isRouteResolved(targetPath)) {
      console.log('路由注册成功，可以跳转');
      return;
    }
  }
  console.warn('路由注册超时，但继续尝试跳转');
};

// 检查菜单是否已加载且路由已存在
const isMenuAlreadyLoaded = (applicationId: string, targetPath?: string): boolean => {
  const appMenu = accessStore.accessSystemNavs?.find(
    (item: any) => item.meta?.id === applicationId,
  );
  const menuLoaded = appMenu?.children && appMenu.children.length > 0;
  if (!menuLoaded) return false;
  if (targetPath && !isRouteResolved(targetPath)) return false;
  return true;
};

// 确保应用菜单已加载
const ensureAppMenuLoaded = async (
  appPath: string,
  targetPath?: string,
  customApplicationId?: string,
): Promise<boolean> => {
  try {
    const applicationId = customApplicationId || findApplicationId(appPath);

    if (!applicationId) {
      ElMessage.warning(customApplicationId ? '应用ID不存在，无法加载菜单' : '未找到对应的应用，请确认菜单配置');
      return false;
    }

    if (isMenuAlreadyLoaded(applicationId, targetPath)) {
      console.log('菜单已加载，路由已存在');
      return true;
    }

    // 菜单未加载或路由不存在，调用 generateAccess 加载菜单
    console.log('开始加载应用菜单，applicationId:', applicationId);

    const { accessibleMenus, accessibleRoutes } = await generateAccess({
      router,
      routes: accessRoutes,
      applicationId,
    });

    accessStore.setAccessMenus(accessibleMenus);
    accessStore.setAccessRoutes(accessibleRoutes);

    console.log('菜单加载完成，等待路由注册...');

    if (targetPath) {
      await waitForRouteRegistered(targetPath);
    }

    return true;
  } catch (error) {
    console.error('加载菜单失败:', error);
    ElMessage.error('加载菜单失败，请稍后重试');
    return false;
  }
};

// 查看详情
const handleDetail = async (row: any) => {
  // ==================== 催办消息：跳转到wflow ====================
  if (activeName.value === 'tab2') {
    if (!row.instId || !row.taskId) {
      ElMessage.warning('任务信息不完整，无法跳转');
      return;
    }

    try {
      // 调用催办消息的已读接口
      await readFlowMsg(row.id);
      // 刷新催办消息列表
      flowRefresh();

      // 目标路径和应用ID配置
      const targetPath = '/jnpf-wflow/myTodo';
      const appId = '1969580981681598465';

      // 确保应用菜单已加载，并验证路由存在
      const menuLoaded = await ensureAppMenuLoaded('WFLOW', targetPath, appId);
      if (!menuLoaded) {
        ElMessage.error('菜单加载失败，无法跳转');
        return;
      }

      // 跳转到待办页面
      await router.push({
        path: targetPath,
        query: {
          instId: row.instId,
          taskId: row.taskId,
          autoOpen: 'true',
          from: 'msgCenter',
        },
      });
    } catch (error) {
      console.error('跳转失败:', error);
      ElMessage.error('跳转失败，请稍后重试');
    }
    return;
  }

  // ==================== 通知消息：打开详情抽屉 ====================
  let latestRow = row;
  if (+row.readStatus !== 1) {
    try {
      // 调用readMsg接口标记消息为已读
      await readMsg(row.id);

      // 刷新列表数据以更新状态（包含接收时间）
      await refreshAndWait();
      latestRow = data.value.find((item: any) => item.id === row.id) || row;
    } catch (error) {
      console.error('标记消息已读失败:', error);
      ElMessage.error('标记消息已读失败，请稍后重试');
      return;
    }
  }

  // 先设置基础数据并打开抽屉
  currentMsgData.value = { ...latestRow };
  detailDrawerVisible.value = true;

  // 调用API获取富文本内容
  try {
    const replyCount = await queryReplyCount(latestRow.msgId);
    currentMsgData.value.commentCount = replyCount;
    const res = await getMsgDetail(latestRow.msgId);

    // 只更新富文本内容，保留其他原始数据
    const apiResponse = res as any;
    if (apiResponse && apiResponse.detail) {
      currentMsgData.value = {
        ...currentMsgData.value,
        msgContent: apiResponse.detail,
      };
    }
  } catch (error) {
    console.error('获取消息详情失败:', error);
    // 即使API调用失败，也保持抽屉打开状态，显示基础信息
  }
};

const noticeActionBtns: IconActionItem[] = [
  {
    key: 'detail',
    label: '详情',
    icon: 'mynaui:eye-solid',
    onClick: (row: any) => handleDetail(row),
  },
];

const flowActionBtns: IconActionItem[] = [
  {
    key: 'handle',
    label: '处理',
    icon: 'mdi:play-circle-outline',
    onClick: (row: any) => handleDetail(row),
  },
];

// 关闭详情抽屉
const handleDetailDrawerClosed = () => {
  detailDrawerVisible.value = false;
  currentMsgData.value = null;
};

// 获取路由参数
const route = useRoute();

const findAndOpenMsg = (id: string) => {
  const msgRecord = data.value.find((item: any) => item.id === id);
  if (msgRecord) {
    handleDetail(msgRecord);
    return true;
  }
  return false;
};

// 从URL参数中打开详情弹窗
onMounted(async () => {
  // 检查URL参数
  const id = route.query.id as string;
  const openDetail = route.query.openDetail;

  if (id && openDetail === 'true') {
    // 先确保数据已加载
    if (data.value.length === 0) {
      await refresh();
    }

    // 使用轮询机制等待数据加载完成，最多重试10次
    let retryCount = 0;
    const maxRetries = 10;
    const retryInterval = 200; // 每次重试间隔200ms

    // 立即尝试一次
    if (findAndOpenMsg(id)) {
      return;
    }

    // 如果没找到，轮询等待数据加载
    const pollInterval = setInterval(() => {
      retryCount++;
      if (findAndOpenMsg(id) || retryCount >= maxRetries) {
        clearInterval(pollInterval);
        if (retryCount >= maxRetries) {
          console.warn('未找到对应的消息记录，id:', id);
        }
      }
    }, retryInterval);
  }
});

// 监听路由变化，处理从通知中心跳转过来的情况（页面已加载时）
watch(
  () => route.query,
  async (newQuery) => {
    const id = newQuery.id as string;
    const openDetail = newQuery.openDetail;

    if (id && openDetail === 'true') {
      // 先确保数据已加载
      if (data.value.length === 0) {
        await refresh();
      }

      // 使用轮询机制等待数据加载完成，最多重试10次
      let retryCount = 0;
      const maxRetries = 10;
      const retryInterval = 200;

      // 立即尝试一次
      if (findAndOpenMsg(id)) {
        return;
      }

      // 如果没找到，轮询等待数据加载
      const pollInterval = setInterval(() => {
        retryCount++;
        if (findAndOpenMsg(id) || retryCount >= maxRetries) {
          clearInterval(pollInterval);
        }
      }, retryInterval);
    }
  },
  { immediate: false },
);

onBeforeMount(() => {
  getColumnConfig();
  getFlowColumnConfig();
});
</script>

<template>
  <MainContainer>
    <div class="flex h-full w-full flex-col overflow-hidden bg-background">
      <BusinessPageTabs v-model="activeName" :items="tabItems" />
      <div class="min-h-0 flex-1 overflow-hidden p-4">
        <div v-show="activeName === 'tab1'" class="h-full">
        <Table
          :data="data"
          :columns="columns"
          :loading="loading"
          :pagination="pagination"
          show-toolbar
          show-pagination
          show-action
          :show-layout="false"
          :layout-type="dataLayout"
          action-width="70px"
          :save-column-config="saveColumnConfig"
          @refresh="refresh"
          @selection-change="handleSelectionChange"
          @size-change="handleSizeChange"
          @current-page-change="handleCurrentPageChange"
        >
          <template #action="{ row }">
            <IconActionGroup :actions="noticeActionBtns" :row="row" />
          </template>
        </Table>
        </div>
        <div v-show="activeName === 'tab2'" class="h-full">
        <Table
          :data="flowData"
          :columns="flowColumns"
          :loading="flowLoading"
          :pagination="flowPagination"
          show-toolbar
          show-pagination
          show-action
          :show-layout="false"
          :layout-type="dataLayout"
          action-width="70px"
          :save-column-config="saveFlowColumnConfig"
          @refresh="flowRefresh"
          @selection-change="flowHandleSelectionChange"
          @size-change="flowHandleSizeChange"
          @current-page-change="flowHandleCurrentPageChange"
        >
          <template #action="{ row }">
            <IconActionGroup :actions="flowActionBtns" :row="row" />
          </template>
        </Table>
        </div>
      </div>
    </div>

    <!-- 消息详情抽屉 -->
    <Drawer
      v-model="detailDrawerVisible"
      title="消息详情"
      type="view"
      size="80%"
      :show-confirm-button="false"
      cancel-text="关闭"
      @closed="handleDetailDrawerClosed"
    >
      <MsgDetail ref="msgDetailRef" :msg-data="currentMsgData" />
    </Drawer>
  </MainContainer>
</template>
