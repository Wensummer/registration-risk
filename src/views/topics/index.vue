<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { MainContainer } from '#/components/main-container';

defineOptions({ name: 'Topics' });

const route = useRoute();
const router = useRouter();

const topicCards = [
  {
    desc: '聚焦直播电商主体、许可缺失、地址异常和平台经营线索。',
    key: 'live-commerce',
    metrics: ['14 家专题主体', '许可缺失率 35.7%', '5 条待核验线索'],
    title: '直播电商专题',
  },
  {
    desc: '识别住所聚集、股权穿透、同址代理和批量注册风险。',
    key: 'cluster-risk',
    metrics: ['4 类关联集群', '33.3% 最高密度', '18 家重点主体'],
    title: '关联集群风险专题',
  },
  {
    desc: '分析特种设备相关许可、证照协同和经营范围一致性。',
    key: 'special-equipment',
    metrics: ['21 家涉及主体', '6 项许可缺口', '3 个重点园区'],
    title: '特种设备许可专题',
  },
  {
    desc: '围绕企业评价、投诉渠道、办理效率和闭环时长进行专题分析。',
    key: 'service-efficiency',
    metrics: ['94.8% 满意度', '1.8 天平均处理', '7 条超时投诉'],
    title: '企业服务效率专题',
  },
];

const activeTopic = computed(() => {
  const topicKey = String(route.params.topicKey || '');
  return topicCards.find((item) => item.key === topicKey) ?? null;
});

const topicRows = computed(() => {
  if (!activeTopic.value) return topicCards;
  return [
    {
      desc: '专题指标已完成聚合，可继续下钻查看企业、机关、区域和规则依据。',
      key: activeTopic.value.key,
      metrics: activeTopic.value.metrics,
      title: activeTopic.value.title,
    },
  ];
});

const goTopic = (key: string) => {
  router.push(`/topics/${key}`);
};

const formatMetric = (metric: string) => {
  const [value = metric, ...rest] = metric.split(' ');
  return {
    label: rest.join(' ') || '专题指标',
    value,
  };
};
</script>

<template>
  <MainContainer :title="activeTopic ? activeTopic.title : '专题下钻'">
    <div class="topic-page">
      <div class="topic-hero">
        <div>
          <div class="hero-title">{{ activeTopic ? activeTopic.title : '专题下钻分析中心' }}</div>
          <div class="hero-desc">
            {{
              activeTopic
                ? activeTopic.desc
                : '面向不同监管专题建立独立分析页面，避免专题线索与风险预警工作台混在同一页面。'
            }}
          </div>
        </div>
        <div class="hero-actions">
          <el-button v-if="activeTopic" plain @click="router.push('/topics')">返回专题列表</el-button>
          <el-button @click="router.push('/overview')">返回工作台</el-button>
        </div>
      </div>

      <div v-if="!activeTopic" class="topic-grid">
        <button
          v-for="item in topicRows"
          :key="item.key"
          class="topic-card"
          type="button"
          @click="goTopic(item.key)"
        >
          <span>{{ item.title.slice(0, 1) }}</span>
          <strong>{{ item.title }}</strong>
          <em>{{ item.desc }}</em>
          <div>
            <b v-for="metric in item.metrics" :key="metric">{{ metric }}</b>
          </div>
        </button>
      </div>

      <div v-else class="detail-grid">
        <div class="topic-panel">
          <div class="section-title">专题核心指标</div>
          <div class="metric-grid">
            <div v-for="metric in activeTopic.metrics" :key="metric">
              <span>{{ formatMetric(metric).label }}</span>
              <strong>{{ formatMetric(metric).value }}</strong>
            </div>
          </div>
        </div>

        <div class="topic-panel">
          <div class="section-title">专题处置路径</div>
          <div class="step-list">
            <div>1. 汇总专题主体清单、命中规则和证照信息。</div>
            <div>2. 按区域、行业、登记机关拆分风险来源。</div>
            <div>3. 将成立线索推送到风险预警，需整改事项进入整改工单。</div>
          </div>
        </div>

        <div class="topic-panel wide">
          <div class="section-title">专题数据明细</div>
          <el-table
            :data="[
              { area: '南京市', count: 14, risk: '许可缺失', status: '待核验' },
              { area: '苏州市', count: 11, risk: '地址聚集', status: '观察中' },
              { area: '无锡市', count: 8, risk: '材料复用', status: '已分派' },
            ]"
            stripe
          >
            <el-table-column prop="area" label="地区" />
            <el-table-column prop="count" label="主体数量" />
            <el-table-column prop="risk" label="主要问题" />
            <el-table-column prop="status" label="处置状态" />
          </el-table>
        </div>
      </div>
    </div>
  </MainContainer>
</template>

<style scoped lang="scss">
.topic-page {
  height: 100%;
  overflow: auto;
  padding: 4px;
}

.topic-hero,
.topic-panel,
.topic-card {
  border: 1px solid #dbe7f5;
  border-radius: 8px;
  background: #fff;
}

.topic-hero {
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
}

.hero-actions {
  display: flex;
  gap: 10px;
}

.topic-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.topic-card {
  display: grid;
  gap: 12px;
  min-height: 210px;
  padding: 22px;
  text-align: left;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 16px 34px rgb(47 107 255 / 12%);
  }

  span {
    display: grid;
    width: 46px;
    height: 46px;
    place-items: center;
    border-radius: 8px;
    background: #2f6bff;
    color: #fff;
    font-size: 24px;
    font-weight: 800;
  }

  strong {
    color: #0f172a;
    font-size: 20px;
    font-weight: 800;
  }

  em {
    color: #64748b;
    font-size: 14px;
    font-style: normal;
    line-height: 22px;
  }

  div {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  b {
    border-radius: 999px;
    background: #eff6ff;
    padding: 6px 10px;
    color: #1d4ed8;
    font-size: 12px;
  }
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.topic-panel {
  padding: 18px;

  &.wide {
    grid-column: 1 / -1;
  }
}

.section-title {
  margin-bottom: 14px;
  color: #0f172a;
  font-size: 17px;
  font-weight: 800;
}

.metric-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;

  div {
    border-radius: 8px;
    background: #f8fbff;
    padding: 16px;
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
    font-size: 22px;
    font-weight: 800;
  }
}

.step-list {
  display: grid;
  gap: 10px;
  color: #475569;
  font-size: 14px;
  font-weight: 700;
  line-height: 24px;
}

@media (max-width: 1024px) {
  .topic-hero,
  .hero-actions {
    align-items: flex-start;
    flex-direction: column;
  }

  .topic-grid,
  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>
