<script setup lang="ts">
import { useRouter } from 'vue-router';

import { MainContainer } from '#/components/main-container';

defineOptions({ name: 'RuleLabels' });

const router = useRouter();

const rules = [
  { action: '复核基线', fp: '6.7%', hits: 50, rule: '住所短期批量聚集', status: '需复核', todo: 2 },
  { action: '保持观察', fp: '3.2%', hits: 31, rule: '注册资本一致性', status: '稳定', todo: 0 },
  { action: '补齐目录', fp: '8.9%', hits: 18, rule: '经营范围许可缺失', status: '待校准', todo: 1 },
  { action: '沉淀白名单', fp: '4.4%', hits: 12, rule: '目录规范性缺口', status: '待治理', todo: 3 },
];
</script>

<template>
  <MainContainer title="规则与标签">
    <div class="page-scroll space-y-4">
      <div class="page-panel">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div class="text-lg font-semibold text-slate-950">规则治理与标签字典</div>
            <div class="mt-1 text-sm text-slate-500">
              查看规则误报率、目录缺口、标签命中量和校准建议。
            </div>
          </div>
          <el-button @click="router.push('/overview')">返回工作台</el-button>
        </div>

        <div class="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
          <div class="stat">在库规则 <b>20</b></div>
          <div class="stat">标签定义 <b>20</b></div>
          <div class="stat">标签实例 <b>227</b></div>
          <div class="stat">目录待办 <b>6</b></div>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 xl:grid-cols-[1.45fr_0.55fr]">
        <div class="page-panel">
          <div class="section-title">规则健康清单</div>
          <el-table :data="rules" height="360" stripe>
            <el-table-column prop="rule" label="规则" min-width="170" />
            <el-table-column prop="hits" label="命中量" width="90" />
            <el-table-column prop="fp" label="误报率" width="100" />
            <el-table-column prop="todo" label="目录缺口" width="100" />
            <el-table-column prop="status" label="健康状态" width="110" />
            <el-table-column prop="action" label="建议动作" width="120" />
          </el-table>
        </div>

        <div class="page-panel">
          <div class="section-title">治理说明</div>
          <div class="space-y-3 text-sm leading-6 text-slate-600">
            <div class="note">误报进入规则校准，不要求企业整改。</div>
            <div class="note">成立线索进入整改闭环，重算后销号。</div>
            <div class="note">目录缺口沉淀为标准更新待办。</div>
            <div class="note">规则版本、字段快照和证据链全部保留。</div>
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
.note {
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
</style>
