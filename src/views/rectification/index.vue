<script setup lang="ts">
import { useRouter } from 'vue-router';

import { MainContainer } from '#/components/main-container';

defineOptions({ name: 'Rectification' });

const router = useRouter();

const workOrders = [
  { area: '南京市栖霞区', id: 'WO-202607-001', item: '住所聚集核查', node: '属地核查', progress: 62 },
  { area: '南京市江宁区', id: 'WO-202607-014', item: '直播许可补证', node: '整改回传', progress: 48 },
  { area: '规则治理组', id: 'WO-202607-033', item: '目录缺口确认', node: '总局复核', progress: 76 },
];
</script>

<template>
  <MainContainer title="整改工单">
    <div class="page-scroll space-y-4">
      <div class="page-panel">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="text-lg font-semibold text-slate-950">复核与整改闭环</div>
            <div class="mt-1 text-sm text-slate-500">
              承接线索下发、属地核查、整改回传、总局复核和销号重算。
            </div>
          </div>
          <el-button @click="router.push('/overview')">返回工作台</el-button>
        </div>

        <div class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
          <div class="stat">待下发 <b>36</b></div>
          <div class="stat">核查中 <b>58</b></div>
          <div class="stat">待复核 <b>22</b></div>
          <div class="stat">已销号 <b>111</b></div>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 xl:grid-cols-[0.9fr_1.1fr]">
        <div class="page-panel">
          <div class="section-title">闭环流程</div>
          <el-steps direction="vertical" :active="2">
            <el-step title="线索下发" description="总局确认线索口径和证据快照" />
            <el-step title="属地核查" description="登记机关核查企业材料和真实情况" />
            <el-step title="整改回传" description="上传整改前后证据、说明处置结果" />
            <el-step title="总局复核" description="复核后重算规则，成立则销号" />
          </el-steps>
        </div>

        <div class="page-panel">
          <div class="section-title">重点工单</div>
          <div class="space-y-4">
            <div v-for="order in workOrders" :key="order.id" class="order-card">
              <div class="flex items-center justify-between gap-3">
                <div>
                  <div class="font-semibold text-slate-950">{{ order.item }}</div>
                  <div class="mt-1 text-sm text-slate-500">
                    {{ order.id }} / {{ order.area }} / {{ order.node }}
                  </div>
                </div>
                <el-tag type="primary" effect="plain">{{ order.progress }}%</el-tag>
              </div>
              <el-progress class="mt-3" :percentage="order.progress" :stroke-width="8" />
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
.order-card {
  border-radius: 8px;
  background: rgb(248 250 252);
  padding: 16px;
  color: rgb(71 85 105);
}

.stat b {
  margin-left: 8px;
  color: rgb(15 23 42);
  font-size: 24px;
}
</style>
