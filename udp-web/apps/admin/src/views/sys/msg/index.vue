<script setup lang="ts">
import type {
  BusinessFilterItem,
  IconActionItem,
  TableColumn,
} from '@udp/component-ui';

import type { ColumnConfigType } from '#/api';
import type { ExportMsgParams } from '#/api/msg/types';

import { computed, h, nextTick, onBeforeMount, reactive, ref } from 'vue';

import {
  BusinessFilterBar,
  Dialog,
  Drawer,
  ExportButton,
  IconActionGroup,
  IconButton,
  Table,
  useTable,
} from '@udp/component-ui';
import { useUserStore } from '@udp/stores';

import { getTableColumns, saveTableColumns } from '#/api';
import { getDicItemListByDicCode } from '#/api/dic';
import {
  deleteMsg,
  exportMsg,
  getMsgDetail,
  pageMsg,
  pinToTop,
  publishMsg,
  queryReplyCount,
  queryViewCount,
  upPinToTop,
} from '#/api/msg';
import { Tag } from '#/components/custom-tags';
import { MainContainer } from '#/components/main-container';

import MsgDetail from './components/msg-detail.vue';
import MsgForm from './components/msg-form.vue';
import MsgReceiveStatus from './components/msg-receive-status.vue';
import MsgReview from './components/msg-review.vue';
import { ElMessageBox } from 'element-plus';

const userStore = useUserStore();
const msgTypeList = ref<any[]>([]);
const searchMsgTypeList = ref<any[]>([]);

const selectedCategoryId = ref<null | string>(null);

// 查询
const searchParams = ref({});
const filterItems = computed<BusinessFilterItem[]>(() => [
  {
    prop: 'msgTitle',
    type: 'input',
    width: 260,
    placeholder: '请输入标题',
  },
  {
    prop: 'msgType',
    label: '类型',
    type: 'select',
    options: searchMsgTypeList.value as any,
  },
  {
    prop: 'msgStatus',
    label: '状态',
    type: 'select',
    options: [
      { label: '草稿', value: '1' },
      { label: '待发布', value: '2' },
      { label: '已发布', value: '3' },
      { label: '发布失败', value: '4' },
      { label: '审核中', value: '5' },
      { label: '打回修改', value: '6' },
    ],
  },
]);
// 列表信息
const columns = reactive<TableColumn[]>([
  {
    prop: 'msgTitle',
    label: '标题',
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
  { prop: 'createBy', label: '创建人' },
  { prop: 'createTime', label: '创建时间' },
  { prop: 'releaseBy', label: '发布人' },
  { prop: 'msgReleaseTime', label: '发布时间' },
  {
    prop: 'msgType',
    label: '类型',
    render: ({ row }: any) => {
      return h(Tag, {
        value: row.msgType || 1,
        effect: 'plain',
        hit: true,
        options: msgTypeList.value,
        // options: [
        //   { label: '通知', value: 1, type: 'success' },
        //   { label: '公告', value: 2, type: 'info' },
        //   { label: '图片新闻', value: 3,type: 'info' },
        //   { label: '小黑板', value: 4,type: 'info' },
        //   { label: '电信信息', value: 5,type: 'info' },
        //   { label: '决策参考', value: 6,type: 'info' },
        //   { label: '待办', value: 7,type: 'info' },
        //   { label: '已办', value: 8,type: 'info' },
        // ],
      });
    },
  },
  {
    prop: 'msgStatus',
    label: '状态',
    render: ({ row }: any) => {
      return h(Tag, {
        value: +row.msgStatus || 1,
        options: [
          { label: '草稿', value: 1, type: 'info' },
          { label: '待发布', value: 2, type: 'warning' },
          { label: '已发布', value: 3, type: 'primary' },
          { label: '发布失败', value: 4, type: 'primary' },
          { label: '审核中', value: 5, type: 'success' },
          { label: '打回修改', value: 6, type: 'danger' },
        ],
      });
    },
  },
]);

// 配置 API
const api = {
  list: ({ current, size, model }: any) => {
    const newParams = {
      current,
      size,
      model: {
        ...model,
        columnMangerId: selectedCategoryId.value, // 传入选中的栏目ID
      },
    };
    return pageMsg(newParams);
  },
  delete: (id: string) => deleteMsg(id),
  publish: (id: string) => publishMsg(id),
};

const dataLayout = ref<'card' | 'table'>('table');

// 表格引用
const tableRef = ref<InstanceType<typeof Table>>();

// 使用 Hook
const {
  data,
  pagination,
  loading,
  refresh,
  reset,
  search,
  deleteRow,
  handleSizeChange,
  handleCurrentPageChange,
  handleSelectionChange,
} = useTable({
  api,
});

// 列设置查询
const columnConfig = ref<ColumnConfigType>();
const getColumnConfig = () => {
  getTableColumns('msg').then((res) => {
    columnConfig.value = res;
    if (res.accountGridArr && res.accountGridArr.length > 0) {
      columns.forEach((item, index) => {
        const column = res.accountGridArr?.find((c) => c.prop === item.prop);
        item.hidden = column?.hidden || false;
        item.sort = column?.sort || index + 1;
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
      type: 'msg',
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

const drawerVisible = ref(false);
const msgFormRef = ref<typeof MsgForm>();

// 接收状态弹窗
const receiveStatusVisible = ref(false);
const currentMsgId = ref('');
const msgReceiveStatusRef = ref<typeof MsgReceiveStatus>();

// 详情抽屉
const detailDrawerVisible = ref(false);
const currentMsgData = ref<any>(null);
const msgDetailRef = ref<typeof MsgDetail>();

// 审核抽屉
const reviewDrawerVisible = ref(false);
const currentReviewData = ref<any>(null);
const msgReviewRef = ref<typeof MsgReview>();

const handleAdd = () => {
  drawerVisible.value = true;
  msgFormRef.value?.open();
};

const editRow = ref<any>(null);
const handleEdit = (row: any) => {
  // 确保row和row.id都存在
  if (!row || !row.id) {
    console.error('编辑数据缺少ID，无法打开编辑表单');
    return;
  }

  // 先设置editRow，这会触发msg-form.vue中的watch
  // 使用安全的深拷贝方法，避免structuredClone的限制
  editRow.value = JSON.parse(JSON.stringify(row));
  drawerVisible.value = true;

  // 确保在DOM更新后调用open方法
  nextTick(() => {
    if (msgFormRef.value) {
      msgFormRef.value.open(row.id);
    } else {
      console.error('msgFormRef未初始化');
    }
  });
};

const handleAddSuccess = async () => {
  const flag = await msgFormRef.value?.handleSubmit();
  if (flag) {
    handleDrawerClosed();
    refresh();
  }
};

const handleDrawerClosed = () => {
  drawerVisible.value = false;
  editRow.value = null;
};

const handlePublish = async (id: string) => {
  try {
    await ElMessageBox.confirm(`确定要发布该消息吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    await publishMsg(id);
    refresh();
  } catch (error) {
    console.error('发布失败:', error);
  }
};

const handleFilterSearch = (params: Record<string, any>) => {
  search(params);
};

const handleFilterReset = () => {
  reset();
};

const handleReview = async (row: any) => {
  if (!row || !row.id) {
    console.error('审核数据缺少ID');
    return;
  }

  // 先设置基础数据并打开抽屉
  currentReviewData.value = { ...row };
  reviewDrawerVisible.value = true;

  // 调用API获取富文本内容
  try {
    const res = await getMsgDetail(row.id);

    // 只更新富文本内容，保留其他原始数据
    const apiResponse = res as any;
    if (apiResponse && apiResponse.detail) {
      currentReviewData.value = {
        ...currentReviewData.value,
        msgContent: apiResponse.detail,
      };
    }
  } catch (error) {
    console.error('获取消息详情失败:', error);
    // 即使API调用失败，也保持抽屉打开状态，显示基础信息
  }
};

// 查看详情
const handleDetail = async (row: any) => {
  if (!row || !row.id) {
    console.error('查看详情数据缺少ID');
    return;
  }

  // 先设置基础数据并打开抽屉
  currentMsgData.value = { ...row };
  detailDrawerVisible.value = true;

  // 调用API获取富文本内容
  try {
    const replyCount = await queryReplyCount(row.id);
    currentMsgData.value.commentCount = replyCount;
    const viewCount = await queryViewCount(row.id);
    currentMsgData.value.viewCount = viewCount;
    const res = await getMsgDetail(row.id);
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

// 置顶
const pinToTopMsg = async (row: any) => {
  if (!row || !row.id) {
    console.error('置顶数据缺少ID');
    return;
  }

  // 调用API获取富文本内容
  try {
    await pinToTop(row.id);
    refresh();
  } catch (error) {
    console.error('置顶失败失败:', error);
    // 即使API调用失败，也保持抽屉打开状态，显示基础信息
  }
};

// 置顶
const upPinToTopMsg = async (row: any) => {
  if (!row || !row.id) {
    console.error('取消置顶数据缺少ID');
    return;
  }

  // 调用API获取富文本内容
  try {
    await upPinToTop(row.id);
    refresh();
  } catch (error) {
    console.error('取消置顶失败失败:', error);
    // 即使API调用失败，也保持抽屉打开状态，显示基础信息
  }
};

// 弹窗打开后的回调
const handleDialogOpened = () => {
  // 确保弹窗完全打开后再初始化搜索条件并加载数据
  msgReceiveStatusRef.value?.init();
};

// 关闭接收状态弹窗
const handleReceiveStatusClosed = () => {
  receiveStatusVisible.value = false;
  currentMsgId.value = '';
  msgReceiveStatusRef.value?.clearData();
};

// 关闭详情抽屉
const handleDetailDrawerClosed = () => {
  detailDrawerVisible.value = false;
  currentMsgData.value = null;
};

// 审核成功处理
const handleReviewSuccess = () => {
  refresh();
};

// 审核确认处理
const handleReviewConfirm = async () => {
  if (msgReviewRef.value) {
    const success = await msgReviewRef.value.handleSubmit();
    if (success) {
      handleReviewSuccess();
      handleReviewDrawerClosed();
    }
  }
};

// 关闭审核抽屉
const handleReviewDrawerClosed = () => {
  reviewDrawerVisible.value = false;
  currentReviewData.value = null;
};

// 计算导出参数
const exportParams = computed<ExportMsgParams>(() => {
  // 获取表格当前显示的列
  const normalizedColumns = tableRef.value?.normalizedColumns || [];

  return {
    // 查询条件
    queryCondition: searchParams.value,
    // 选择导出的字段列表，使用表格当前显示的列
    selectedFields: normalizedColumns
      .filter((item: any) => !item.hidden)
      .map((item: any) => item.prop),
    // 文件名
    fileName: '消息数据.xlsx',
  };
});
const loadMsgTypeList = () => {
  getDicItemListByDicCode({ dicCode: 'msgType', dicAttr: 'base' }).then(
    (res) => {
      msgTypeList.value = res.map((item: any) => ({
        label: item.itemValue,
        value: item.itemCode,
        type: 'info',
      }));

      searchMsgTypeList.value = res.map((item: any) => ({
        label: item.itemValue,
        value: item.itemCode,
      }));
    },
  );
};

const iconActionBtns: IconActionItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: 'hx-line-built-in:edit-line',
    disabled: (row: any) =>
      +row.msgStatus === 2 || +row.msgStatus === 3 || +row.msgStatus === 5,
    onClick: (row: any) => handleEdit(row),
  },
  {
    key: 'publish',
    label: '发布',
    icon: 'mdi:send-outline',
    disabled: (row: any) =>
      +row.msgStatus === 2 || +row.msgStatus === 3 || +row.msgStatus === 5,
    onClick: (row: any) => handlePublish(row.id),
  },
  {
    key: 'review',
    label: '审核',
    icon: 'mdi:check-decagram-outline',
    disabled: (row: any) => +row.msgStatus !== 5,
    onClick: (row: any) => handleReview(row),
  },
  {
    key: 'detail',
    label: '详情',
    icon: 'mynaui:eye-solid',
    onClick: (row: any) => handleDetail(row),
  },
  {
    key: 'pin',
    label: '置顶',
    icon: 'mdi:pin-outline',
    show: (row: any) => +row.pinToTop === 0 || row.pinToTop == null,
    onClick: (row: any) => pinToTopMsg(row),
  },
  {
    key: 'unpin',
    label: '取消置顶',
    icon: 'mdi:pin-off-outline',
    show: (row: any) => +row.pinToTop === 1,
    onClick: (row: any) => upPinToTopMsg(row),
  },
  {
    key: 'delete',
    label: '删除',
    icon: 'hx-line-built-in:delete-bin-6-line',
    type: 'danger',
    onClick: (row: any) => deleteRow(row),
  },
];

const cardOptions = ref({
  title: 'msgTitle',
  icon: 'mdi:message-text-outline',
  columns: [
    { prop: 'createBy', label: '创建人', className: 'w-full truncate' },
    { prop: 'createTime', label: '创建时间', className: 'w-full truncate' },
    { prop: 'releaseBy', label: '发布人', className: 'w-full truncate' },
    {
      prop: 'msgType',
      label: '类型',
      className: 'w-full truncate',
      render: ({ row }: any) =>
        h(Tag, {
          value: row.msgType || 1,
          effect: 'plain',
          hit: true,
          options: msgTypeList.value,
        }),
    },
    {
      prop: 'msgStatus',
      label: '状态',
      className: 'w-full truncate',
      render: ({ row }: any) =>
        h(Tag, {
          value: +row.msgStatus || 1,
          options: [
            { label: '草稿', value: 1, type: 'info' },
            { label: '待发布', value: 2, type: 'warning' },
            { label: '已发布', value: 3, type: 'primary' },
            { label: '发布失败', value: 4, type: 'primary' },
            { label: '审核中', value: 5, type: 'success' },
            { label: '打回修改', value: 6, type: 'danger' },
          ],
        }),
    },
  ],
  showActions: true,
});
onBeforeMount(() => {
  getColumnConfig();
  loadMsgTypeList();
});
</script>

<template>
  <MainContainer>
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
        :show-layout="true"
        :layout-type="dataLayout"
        action-width="190px"
        :save-column-config="saveColumnConfig"
        @refresh="refresh"
        @selection-change="handleSelectionChange"
        @size-change="handleSizeChange"
        @current-page-change="handleCurrentPageChange"
      >
        <template #top-actions>
          <div class="flex flex-wrap items-center gap-2">
            <IconButton type="primary" icon-type="add" @click="handleAdd">
              新增消息
            </IconButton>
            <ExportButton
              :export-api="exportMsg"
              :params="exportParams"
              text="导出"
              loading-type="progress"
              :show-progress="true"
              :min-loading-time="1200"
              success-message="消息数据导出成功"
              error-message="消息数据导出失败，请重试"
            />
          </div>
        </template>

        <template #action="{ row }">
          <IconActionGroup :actions="iconActionBtns" :row="row" />
        </template>
        <template #card-actions="{ row }">
          <IconActionGroup :actions="iconActionBtns" :row="row" />
        </template>
      </Table>
    </div>

    <Drawer
      v-model="drawerVisible"
      :title="editRow ? '编辑消息' : '新增消息'"
      :type="editRow ? 'edit' : 'add'"
      size="80%"
      @confirm="handleAddSuccess"
      @closed="handleDrawerClosed"
    >
      <MsgForm ref="msgFormRef" :edit-data="editRow" />
    </Drawer>

    <!-- 接收状态弹窗 -->
    <Dialog
      v-model="receiveStatusVisible"
      title="接收情况"
      width="800px"
      :before-close="handleReceiveStatusClosed"
      @opened="handleDialogOpened"
    >
      <MsgReceiveStatus
        ref="msgReceiveStatusRef"
        :msg-id="currentMsgId"
        :key="currentMsgId"
      />
    </Dialog>

    <!-- 详情抽屉 -->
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

    <!-- 审核抽屉 -->
    <Drawer
      v-model="reviewDrawerVisible"
      title="消息审核"
      type="view"
      size="80%"
      @confirm="handleReviewConfirm"
      @closed="handleReviewDrawerClosed"
    >
      <MsgReview ref="msgReviewRef" :msg-data="currentReviewData" />
    </Drawer>
  </MainContainer>
</template>

