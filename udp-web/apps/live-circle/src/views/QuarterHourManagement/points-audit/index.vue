<script setup lang="ts">
import type { FormInstance } from 'element-plus';
import type { SearchItemConfig, TableColumn } from '@udp/component-ui';

import { computed, h, onMounted, reactive, ref } from 'vue';

import { Icon, Search, Table, useTable } from '@udp/component-ui';

import {
  ElForm,
  ElFormItem,
  ElImage,
  ElInput,
  ElMessage,
  ElRadio,
  ElRadioGroup,
  ElTag,
} from 'element-plus';

import {
  approveReceipt,
  getReceiptPage,
  getReceiptStatistics,
  rejectReceipt,
  type ReceiptStatistics,
} from '#/api/points-receipt';
import type {
  ReceiptAbnormalFlag,
  ReceiptAuditStatus,
  ReceiptPageItem,
} from '#/api/points-receipt/types';
import { MainContainer } from '#/components/main-container';

import {
  ABNORMAL_OPTIONS,
  AUDIT_STATUS_MAP,
  AUDIT_STATUS_OPTIONS,
  formatAmount,
} from './data';

defineOptions({ name: 'PointsAudit' });

// ==================== 统计卡片 ====================
const statistics = ref<ReceiptStatistics>({
  totalPoints: 0,
  totalCount: 0,
  passCount: 0,
  failCount: 0,
  pendingCount: 0,
});

interface StatCard {
  icon: string;
  label: string;
  value: number | string;
}

const getImageUrl = (icon: string) => {
  return new URL(`../../../assets/images/${icon}.png`, import.meta.url).href;
};    
const statCards = computed<StatCard[]>(() => {
  const s = statistics.value;
  return [
    { label: '积分总额', value: s.totalPoints.toFixed(2), icon: 'mdi:star-circle' },
    { label: '共审核(个)', value: s.totalCount, icon: 'mdi:file-document-multiple' },
    { label: '审核通过(个)', value: s.passCount, icon: 'mdi:check-circle-outline' },
    { label: '审核不通过(个)', value: s.failCount, icon: 'mdi:close-circle-outline' },
    { label: '待审核(个)', value: s.pendingCount, icon: 'mdi:clock-outline' },
  ];
});

const loadStatistics = async () => {
  try {
    statistics.value = await getReceiptStatistics();
  } catch {
    // 统计加载失败不阻塞列表展示
  }
};

// ==================== 搜索配置 ====================
const searchParams = ref({
  isAbnormal: '' as '' | ReceiptAbnormalFlag,
  auditStatus: '' as '' | ReceiptAuditStatus,
});

const searchItems: SearchItemConfig[] = [
  {
    prop: 'isAbnormal',
    label: '是否异常',
    type: 'select',
    placeholder: '请选择',
    options: ABNORMAL_OPTIONS,
  },
  {
    prop: 'auditStatus',
    label: '审核状态',
    type: 'select',
    placeholder: '请选择',
    options: AUDIT_STATUS_OPTIONS,
  },
];

// ==================== 列表接口 ====================
/** 空字符串/未选 → null（接口约定 null=全部） */
const toFlag = (val: any): null | number =>
  val === '' || val == null ? null : Number(val);

const api = {
  list: (params: any) => {
    const { isAbnormal, auditStatus } = params?.model ?? {};
    return getReceiptPage({
      isAbnormal: toFlag(isAbnormal) as null | ReceiptAbnormalFlag,
      auditStatus: toFlag(auditStatus) as null | ReceiptAuditStatus,
      current: params.current,
      size: params.size,
    });
  },
};

const {
  loading,
  data,
  pagination,
  refresh,
  reset,
  search,
  handleSizeChange,
  handleCurrentPageChange,
} = useTable({ api });

// ==================== 表格列配置 ====================
const columns = reactive<TableColumn[]>([
  {
    prop: 'receiptImageUrl',
    label: '小票图片',
    width: 100,
    render: ({ row }) =>
      h(ElImage, {
        src: row.receiptImageUrl,
        fit: 'cover',
        previewSrcList: [row.receiptImageUrl],
        previewTeleported: true,
        class: 'receipt-image',
      }),
  },
  {
    prop: 'parsedShopName',
    label: '店铺名称',
    minWidth: 140,
    showOverflowTooltip: true,
    formatter: (row: ReceiptPageItem) => row.parsedShopName || '-',
  },
  {
    prop: 'parsedActivityTime',
    label: '消费时间',
    minWidth: 160,
    formatter: (row: ReceiptPageItem) => row.parsedActivityTime || '-',
  },
  {
    prop: 'consumeAmount',
    label: '消费金额',
    minWidth: 110,
    formatter: (row: ReceiptPageItem) => formatAmount(row.consumeAmount),
  },
  {
    prop: 'grantedPoints',
    label: '换算积分',
    minWidth: 110,
    formatter: (row: ReceiptPageItem) =>
      row.grantedPoints != null ? row.grantedPoints.toFixed(2) : '-',
  },
  {
    prop: 'isAbnormal',
    label: '是否异常',
    width: 100,
    render: ({ row }) =>
      h(
        ElTag,
        { type: row.isAbnormal ? 'danger' : 'success', effect: 'light' },
        { default: () => (row.isAbnormal ? '是' : '否') },
      ),
  },
  {
    prop: 'abnormalReason',
    label: '异常原因',
    minWidth: 160,
    render: ({ row }) =>
      row.isAbnormal
        ? h('span', { class: 'text-red-500' }, row.abnormalReason || '-')
        : h('span', { class: 'text-gray-400' }, '-'),
  },
  { prop: 'submitTime', label: '积分申请时间', minWidth: 160 },
  {
    prop: 'auditStatus',
    label: '审核状态',
    width: 110,
    render: ({ row }) => {
      const conf = AUDIT_STATUS_MAP[row.auditStatus as ReceiptAuditStatus];
      const text = row.auditStatusText || conf?.text || '-';
      if (!conf) {
        return h('span', { class: 'text-gray-400' }, text);
      }
      return h(
        ElTag,
        { type: conf.type, effect: 'light' },
        { default: () => text },
      );
    },
  },
]);

// ==================== 操作按钮 ====================
const actionBtns = [
  {
    text: '审核',
    type: 'primary' as const,
    link: true,
    show: (row: any) => row.auditStatus === 0,
    onClick: (row: any) => handleAudit(row),
  },
  {
    text: '审核结果',
    type: 'primary' as const,
    link: true,
    show: (row: any) => row.auditStatus !== 0,
    onClick: (row: any) => handleViewResult(row),
  },
];

// ==================== 审核弹窗 ====================
const dialogVisible = ref(false);
const dialogType = ref<'audit' | 'view'>('audit');
const currentRow = ref<ReceiptPageItem | null>(null);
const formRef = ref<FormInstance>();
const submitLoading = ref(false);

/** 审核结果：1=通过 / 2=不通过（对齐接口 CAS 0→1/0→2） */
const auditForm = reactive({
  auditResult: undefined as 1 | 2 | undefined,
  auditRemark: '',
});

const dialogTitle = computed(() =>
  dialogType.value === 'audit' ? '积分审核' : '审核结果',
);

const formRules = {
  auditResult: [{ required: true, message: '请选择审核结果', trigger: 'change' }],
};

// 打开审核弹窗
const handleAudit = (row: ReceiptPageItem) => {
  currentRow.value = row;
  auditForm.auditResult = undefined;
  auditForm.auditRemark = '';
  dialogType.value = 'audit';
  dialogVisible.value = true;
};

// 查看审核结果（只读）
const handleViewResult = (row: ReceiptPageItem) => {
  currentRow.value = row;
  auditForm.auditResult = row.auditStatus === 1 ? 1 : row.auditStatus === 2 ? 2 : undefined;
  auditForm.auditRemark = row.auditRemark ?? '';
  dialogType.value = 'view';
  dialogVisible.value = true;
};

// 提交审核（根据结果调通过/拒绝接口）
const handleSubmit = async () => {
  if (!formRef.value || !currentRow.value) return;

  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  const receiptId = currentRow.value.receiptId;
  const auditRemark = auditForm.auditRemark;
  submitLoading.value = true;
  try {
    if (auditForm.auditResult === 1) {
      await approveReceipt({ receiptId, auditRemark });
    } else {
      await rejectReceipt({ receiptId, auditRemark });
    }
    ElMessage.success('审核提交成功');
    dialogVisible.value = false;
    refresh();
    loadStatistics();
  } catch {
    // 错误提示由请求拦截器统一处理
  } finally {
    submitLoading.value = false;
  }
};

// 弹窗关闭后重置
const handleDialogClosed = () => {
  currentRow.value = null;
  auditForm.auditResult = undefined;
  auditForm.auditRemark = '';
  formRef.value?.resetFields();
};

onMounted(() => {
  loadStatistics();
});
</script>

<template>
  <MainContainer>
    <!-- 头部统计卡片 + 搜索区域 -->
    <template #search>
      <div class="stat-header">
        <div class="stat-cards">
          <div
            v-for="(item, index) in statCards"
            :key="item.label"
            class="stat-card"
            :class="{ 'stat-card--first': index === 0 }"
            :style="index === 0 ? { backgroundImage: `url(${getImageUrl('iconBg1')})`, backgroundSize: '100% 100%' } : undefined"
          >
            <div class="stat-card__info">
              <span class="stat-card__label">{{ item.label }}</span>
              <span class="stat-card__value">{{ item.value }}</span>
            </div>
            <img v-if="index === 0" :src="getImageUrl('icon1')" class="stat-card__icon" />
            <Icon v-else :name="item.icon" class="stat-card__icon" />
          </div>
        </div>
      </div>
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
      :loading="loading"
      :pagination="pagination"
      show-toolbar
      show-pagination
      show-action
      action-width="110px"
      @refresh="refresh"
      @size-change="handleSizeChange"
      @current-page-change="handleCurrentPageChange"
      :column-action-btns="actionBtns"
    />

    <!-- 审核弹窗 -->
    <Dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      :type="dialogType === 'view' ? 'view' : 'edit'"
      width="720px"
      :show-confirm-button="dialogType === 'audit'"
      :cancel-text="dialogType === 'view' ? '关闭' : '取消'"
      :confirm-loading="submitLoading"
      @confirm="handleSubmit"
      @closed="handleDialogClosed"
    >
      <div v-if="currentRow" class="points-audit-dialog">
        <!-- 上：小票信息 + 智能解析（左右分栏） -->
        <div class="section-row">
          <div class="section-block">
            <div class="section-title">小票信息</div>
            <div class="receipt-box">
              <ElImage
                :src="currentRow.receiptImageUrl"
                fit="contain"
                :preview-src-list="[currentRow.receiptImageUrl]"
                preview-teleported
                class="receipt-preview"
              />
            </div>
          </div>

          <div class="section-block">
            <div class="section-title">智能解析</div>
            <div class="info-list">
              <div class="info-row">
                <span class="label">店铺名称</span>
                <span class="value">{{ currentRow.parsedShopName || '-' }}</span>
              </div>
              <div class="info-row">
                <span class="label">消费时间</span>
                <span class="value">{{ currentRow.parsedActivityTime || '-' }}</span>
              </div>
              <div class="info-row">
                <span class="label">消费金额</span>
                <span class="value">{{ formatAmount(currentRow.consumeAmount) }}</span>
              </div>
              <div class="info-row">
                <span class="label">是否异常</span>
                <span class="value" :class="{ 'text-danger': currentRow.isAbnormal }">
                  {{ currentRow.isAbnormal ? '是' : '否' }}
                </span>
              </div>
              <div v-if="currentRow.isAbnormal" class="info-row">
                <span class="label">异常原因</span>
                <span class="value text-danger">{{ currentRow.abnormalReason || '-' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 下：审核结果 -->
        <div class="section-block">
          <div class="section-title">审核结果</div>
          <ElForm
            ref="formRef"
            :model="auditForm"
            :rules="formRules"
            :disabled="dialogType === 'view'"
            label-width="90px"
          >
            <ElFormItem label="审核结果" prop="auditResult">
              <ElRadioGroup v-model="auditForm.auditResult">
                <ElRadio :value="1">通过</ElRadio>
                <ElRadio :value="2">不通过</ElRadio>
              </ElRadioGroup>
            </ElFormItem>
            <ElFormItem label="审核理由" prop="auditRemark">
              <ElInput
                v-model="auditForm.auditRemark"
                type="textarea"
                :rows="3"
                maxlength="200"
                show-word-limit
                placeholder="请输入审核理由"
              />
            </ElFormItem>
          </ElForm>
        </div>
      </div>
    </Dialog>
  </MainContainer>
</template>

<style scoped lang="scss">
:deep(.receipt-image) {
  width: 60px;
  height: 60px;
  border-radius: 4px;
}

.stat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 119px;
  padding: 12px 12px 0 20px;
  margin-bottom: 12px;
  background: linear-gradient(90deg, #e4f0ff 0%, #edf4ff 45%, #e7edff 100%);
  border-radius: 12px;

  .stat-cards {
    display: flex;
    flex: 1;

    .stat-card--first.stat-card {
      bottom: -6px;
    }

    .stat-card {
      position: relative;
      display: flex;
      flex: 1;
      align-items: center;
      justify-content: space-between;
      padding: 16px 4% 0 22px;
      border-radius: 8px;

      &--first {
        width: 264px;
        height: 98px;
        background-repeat: no-repeat;
        background-position: center;
      }

      &:not(:last-child)::after {
        position: absolute;
        top: 50%;
        right: 0;
        width: 1px;
        height: 28px;
        content: '';
        background: #bfd2ec;
        transform: translateY(-50%);
      }

      &__info {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      &__label {
        font-family: PingFangSC, 'PingFang SC', sans-serif;
        font-size: 14px;
        font-weight: 500;
        line-height: 20px;
        color: #666;
      }

      &__value {
        font-family: DINPro, 'DIN Alternate', 'Helvetica Neue', sans-serif;
        font-size: 28px;
        font-weight: 500;
        line-height: 36px;
        color: #1a1a1a;
      }

      &__icon {
        flex-shrink: 0;
        width: 60px;
        height: 52px;
        font-size: 40px;
        color: #4f8cff;
      }
    }
  }
}

.points-audit-dialog {
  .section-row {
    display: flex;
    gap: 20px;
  }

  .section-block {
    flex: 1;
    min-width: 0;
    margin-bottom: 20px;
  }

  .section-title {
    padding-left: 10px;
    margin-bottom: 15px;
    font-size: 15px;
    font-weight: 500;
    border-left: 3px solid var(--el-color-primary);
  }

  .receipt-box {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 180px;
    padding: 8px;
    background: var(--el-fill-color-light);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 6px;

    .receipt-preview {
      max-width: 100%;
      max-height: 100%;
    }
  }

  .info-list {
    display: flex;
    flex-direction: column;
    gap: 14px;

    .info-row {
      display: flex;
      align-items: center;

      .label {
        flex-shrink: 0;
        width: 80px;
        color: var(--el-text-color-secondary);
      }

      .value {
        flex: 1;
        color: var(--el-text-color-primary);
      }

      .text-danger {
        font-weight: 500;
        color: var(--el-color-danger);
      }
    }
  }
}
</style>
