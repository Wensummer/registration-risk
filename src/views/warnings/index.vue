<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { MainContainer } from '#/components/main-container';

defineOptions({ name: 'Warnings' });

const route = useRoute();
const router = useRouter();

const sourceText = computed(() => {
  const { authority, cluster, level, period, region, source, topic } = route.query;
  if (authority) return `登记机关：${authority}`;
  if (cluster) return `关联集群：${cluster}`;
  if (period || region || topic) {
    return `筛选口径：${period || '全部时间'} / ${region || '全国'} / ${topic || '全部专题'}`;
  }
  if (level) return `预警等级：${level}`;
  if (source) return `来源：${source}`;
  return '全部风险预警';
});

const warningRows = [
  {
    action: '属地核查',
    basis: 'P99 基线 12 户，当前 50 户',
    id: 'W-202607-001',
    level: '橙色预警',
    name: '住所短期批量聚集',
    owner: '南京市栖霞区',
    status: '待复核',
  },
  {
    action: '证照核验',
    basis: '直播专题 14 家，许可缺失 5 家',
    id: 'W-202607-014',
    level: '黄色预警',
    name: '许可项目无批准文件',
    owner: '市场准入处',
    status: '待下发',
  },
  {
    action: '口径复核',
    basis: '栖霞区 45.9%，正常 12%-16%',
    id: 'W-202607-027',
    level: '蓝色关注',
    name: '登记机关退回率异常',
    owner: '登记指导处',
    status: '观察中',
  },
  {
    action: '规则校准',
    basis: '误报率 8.9%，目录缺口 1 项',
    id: 'W-202607-033',
    level: '黄色预警',
    name: '经营范围目录缺口',
    owner: '规则治理组',
    status: '待校准',
  },
];
</script>

<template>
  <MainContainer title="风险预警">
    <div class="page-scroll space-y-4">
      <div class="page-panel">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="text-lg font-semibold text-slate-950">预警线索工作台</div>
            <div class="mt-1 text-sm text-slate-500">{{ sourceText }}</div>
          </div>
          <el-button @click="router.push('/overview')">返回工作台</el-button>
        </div>

        <div class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
          <div class="stat danger">高优先级 <b>18</b></div>
          <div class="stat warning">待属地核查 <b>36</b></div>
          <div class="stat primary">待证据补齐 <b>22</b></div>
          <div class="stat success">已进入闭环 <b>151</b></div>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_0.65fr]">
        <div class="page-panel">
          <div class="section-title">线索清单</div>
          <el-table :data="warningRows" height="360" stripe>
            <el-table-column prop="id" label="线索编号" width="150" />
            <el-table-column prop="name" label="线索名称" min-width="170" />
            <el-table-column prop="level" label="等级" width="110" />
            <el-table-column prop="owner" label="责任单位" width="130" />
            <el-table-column prop="basis" label="证据摘要" min-width="190" />
            <el-table-column prop="status" label="状态" width="100" />
            <el-table-column prop="action" label="建议动作" width="110" />
          </el-table>
        </div>

        <div class="page-panel">
          <div class="section-title">处置建议</div>
          <div class="space-y-3 text-sm leading-6 text-slate-600">
            <div class="advice">
              <b>先核事实：</b>保留字段快照、规则版本、统计基线和命中时间。
            </div>
            <div class="advice">
              <b>再定责任：</b>区分企业问题、申报质量问题和规则口径问题。
            </div>
            <div class="advice">
              <b>最后闭环：</b>成立线索进入整改工单，误报进入规则治理。
            </div>
          </div>
        </div>
      </div>
    </div>
  </MainContainer>
</template>

<style scoped>
.page-scroll {
  height: 100%;
  overflow: auto;
}

.page-panel {
  border: 1px solid hsl(var(--border));
  border-radius: 8px;
  background: hsl(var(--background));
  padding: 18px;
}

.section-title {
  margin-bottom: 12px;
  color: rgb(15 23 42);
  font-size: 16px;
  font-weight: 700;
}

.stat,
.advice {
  border-radius: 8px;
  background: rgb(248 250 252);
  padding: 14px;
  color: rgb(71 85 105);
}

.stat b {
  margin-left: 8px;
  color: rgb(15 23 42);
  font-size: 24px;
}

.danger {
  border-left: 4px solid #ef4444;
}

.warning {
  border-left: 4px solid #f59e0b;
}

.primary {
  border-left: 4px solid #2563eb;
}

.success {
  border-left: 4px solid #22c55e;
}
</style>
