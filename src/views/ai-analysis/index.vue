<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { MainContainer } from '#/components/main-container';

defineOptions({ name: 'AiAnalysis' });

const route = useRoute();
const router = useRouter();

const pageMap = {
  'new-entity': {
    action: '查看主体结构',
    desc: '围绕新设主体数量、企业分类结构、政策触达和绿色通道覆盖情况，分析本期主体发展变化。',
    metrics: ['新设主体 67 户', '发展型主体 53.3%', '政策触达 786 户', '绿色通道 128 户'],
    steps: ['核对新设主体月度变化', '拆分科技型、小微、外贸电商等结构', '匹配政策触达和服务覆盖情况'],
    title: '新设主体监测',
  },
  'risk-trend': {
    action: '查看风险依据',
    desc: '围绕风险态势指数、规则命中、关联集群和供应链风险，研判当前地区风险变化和主要来源。',
    metrics: ['风险指数 81', '风险企业 23 家', '待复核线索 227 条', '供应链集中度 46.8%'],
    steps: ['识别风险指数变化来源', '查看规则命中和区域分布', '形成风险处置优先级'],
    title: '风险态势研判',
  },
  'review-clues': {
    action: '生成复核任务',
    desc: '聚焦规则命中后进入人工复核的线索，查看线索数量、复核状态、责任单位和闭环进度。',
    metrics: ['复核线索 227 条', '待属地核查 36 条', '待证据补齐 22 条', '已进入闭环 151 条'],
    steps: ['汇总待复核线索', '按责任单位分派核查', '跟踪整改闭环和规则反馈'],
    title: '复核线索处置',
  },
  basis: {
    action: '查看指标明细',
    desc: '汇总登记通过率、企业评价、投诉问题、办理时长、供应链风险和企业诉求等指标，说明 AI 判断依据。',
    metrics: ['登记通过率 96.2%', '投诉解决率 92.6%', '供应链风险 23 家', '平均处理 1.8 天'],
    steps: ['核对数据来源和统计口径', '查看指标异常贡献度', '定位影响判断的关键字段'],
    title: 'AI 分析依据',
  },
  task: {
    action: '确认生成任务',
    desc: '根据 AI 建议生成跨部门协同任务，明确责任单位、处理时限、任务依据和闭环要求。',
    metrics: ['建议任务 3 项', '涉及部门 5 个', '预计闭环 7 天', '优先级 高'],
    steps: ['选择任务模板', '匹配责任处室和属地机关', '生成任务并推送整改工单'],
    title: '生成专项任务',
  },
  'audit-waiting': {
    action: '生成诉求处置任务',
    desc: '围绕审核等待时间过长问题，分析投诉来源、办理节点、平均响应时长和超时工单。',
    metrics: ['问题占比 28.6%', '平均响应 4.2 小时', '超时投诉 7 条', '待处理 12 条'],
    steps: ['拆解审核等待节点', '下发诉求处置任务', '跟踪响应和回访结果'],
    title: '压缩登记审核等待时间',
  },
  'supply-alternative': {
    action: '导出供应链风险报告',
    desc: '围绕关键零部件外地依赖和供应链集中度，生成替代供应商清单和风险处置建议。',
    metrics: ['外地依赖 58%', '核心供应商 86 家', '风险企业 23 家', '缺失环节 6 个'],
    steps: ['识别关键零部件风险', '匹配本地替代供应商', '形成供应链风险报告'],
    title: '建立核心零部件替代供应清单',
  },
  'growth-service': {
    action: '推送政策精准触达',
    desc: '面向科技型企业和小微企业，分析政策覆盖缺口并生成精准服务触达清单。',
    metrics: ['发展型主体 53.3%', '政策触达 786 户', '绿色通道 128 户', '许可协同 64 项'],
    steps: ['筛选发展型主体', '匹配政策和服务包', '推送触达并记录反馈'],
    title: '优先服务发展型主体',
  },
  report: {
    action: '导出报告',
    desc: '生成工作台综合分析报告，覆盖登记效率、企业发展、供应链、投诉评价和 AI 建议。',
    metrics: ['覆盖模块 6 个', '图表摘要 12 项', '建议事项 5 条', '报告格式 PDF'],
    steps: ['选择报告范围', '确认图表与建议', '导出分析报告'],
    title: '导出分析报告',
  },
  'follow-up': {
    action: '生成后续任务',
    desc: '将 AI 建议拆解为后续工作事项，形成可跟踪、可闭环、可复盘的任务清单。',
    metrics: ['后续任务 5 项', '责任单位 4 个', '闭环时限 10 天', '复盘节点 2 个'],
    steps: ['拆解任务项', '指定责任单位', '设置闭环时限和复盘节点'],
    title: '生成后续工作任务',
  },
};

type PageKey = keyof typeof pageMap;

const activeKey = computed(() => {
  const rawKey = String(route.params.pageKey || 'basis');
  return (rawKey in pageMap ? rawKey : 'basis') as PageKey;
});

const activePage = computed(() => pageMap[activeKey.value]);
</script>

<template>
  <MainContainer :title="activePage.title">
    <div class="ai-page">
      <div class="ai-hero">
        <div>
          <div class="hero-title">{{ activePage.title }}</div>
          <div class="hero-desc">{{ activePage.desc }}</div>
        </div>
        <div class="hero-actions">
          <el-button @click="router.push('/overview')">返回工作台</el-button>
          <el-button type="primary">{{ activePage.action }}</el-button>
        </div>
      </div>

      <section class="metric-grid">
        <div v-for="metric in activePage.metrics" :key="metric">
          <span>{{ metric.split(' ')[0] }}</span>
          <strong>{{ metric.split(' ').slice(1).join(' ') }}</strong>
        </div>
      </section>

      <section class="content-grid">
        <div class="panel">
          <div class="section-title">处理流程</div>
          <div class="step-list">
            <div v-for="(step, index) in activePage.steps" :key="step">
              <b>{{ index + 1 }}</b>
              <span>{{ step }}</span>
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="section-title">页面说明</div>
          <p>
            当前页面为“{{ activePage.title }}”的独立承载页面，后续可以在这里接入真实接口、
            展示明细表、下钻图表、责任单位和任务流转记录。
          </p>
        </div>
      </section>
    </div>
  </MainContainer>
</template>

<style scoped lang="scss">
.ai-page {
  height: 100%;
  overflow: auto;
  padding: 4px;
}

.ai-hero,
.panel,
.metric-grid div {
  border: 1px solid #dbe7f5;
  border-radius: 8px;
  background: #fff;
}

.ai-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 16px;
  padding: 22px 24px;
}

.hero-title {
  color: #0f172a;
  font-size: 24px;
  font-weight: 800;
}

.hero-desc {
  margin-top: 8px;
  color: #64748b;
  font-size: 14px;
  font-weight: 700;
  line-height: 22px;
}

.hero-actions {
  display: flex;
  gap: 10px;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 16px;

  div {
    padding: 18px;
  }

  span,
  strong {
    display: block;
  }

  span {
    color: #64748b;
    font-size: 13px;
    font-weight: 700;
  }

  strong {
    margin-top: 8px;
    color: #2f6bff;
    font-size: 24px;
    font-weight: 800;
  }
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.panel {
  min-height: 260px;
  padding: 20px;
}

.section-title {
  margin-bottom: 14px;
  color: #0f172a;
  font-size: 17px;
  font-weight: 800;
}

.step-list {
  display: grid;
  gap: 12px;

  div {
    display: flex;
    align-items: center;
    gap: 12px;
    border-radius: 8px;
    background: #f8fbff;
    padding: 14px;
  }

  b {
    display: grid;
    width: 28px;
    height: 28px;
    place-items: center;
    border-radius: 50%;
    background: #2f6bff;
    color: #fff;
  }

  span {
    color: #334155;
    font-size: 14px;
    font-weight: 700;
  }
}

p {
  color: #475569;
  font-size: 14px;
  font-weight: 700;
  line-height: 26px;
}

@media (max-width: 1024px) {
  .ai-hero,
  .hero-actions {
    align-items: flex-start;
    flex-direction: column;
  }

  .metric-grid,
  .content-grid {
    grid-template-columns: 1fr;
  }
}
</style>
