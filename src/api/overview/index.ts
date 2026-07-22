import type { OverviewDashboard, OverviewFilters, TopicPanel } from './types';

const defaultFilters: OverviewFilters = {
  period: '2026',
  region: '全国',
  topic: '全部',
};

const baseTrends = [
  { capitalMedian: 118, month: '2026-01', newCount: 24, riskIndex: 42, revokedCount: 6 },
  { capitalMedian: 122, month: '2026-02', newCount: 26, riskIndex: 44, revokedCount: 7 },
  { capitalMedian: 126, month: '2026-03', newCount: 23, riskIndex: 41, revokedCount: 8 },
  { capitalMedian: 135, month: '2026-04', newCount: 27, riskIndex: 46, revokedCount: 7 },
  { capitalMedian: 148, month: '2026-05', newCount: 25, riskIndex: 48, revokedCount: 9 },
  { capitalMedian: 156, month: '2026-06', newCount: 23, riskIndex: 51, revokedCount: 8 },
  { capitalMedian: 92, month: '2026-07', newCount: 67, riskIndex: 78, revokedCount: 11 },
];

const topicPanels: Record<string, TopicPanel> = {
  关联集群: {
    description: '29 个关联社区、160 家成员企业，Top 集群风险密度 33.3%。',
    name: '关联集群风险密度',
    problemRate: 33.3,
    sampleSize: 160,
    suggestion: '下钻股权、人员、住所三类关系证据链。',
  },
  特种设备: {
    description: '围绕特种设备经营范围与许可字段做专题交叉。',
    name: '特种设备许可缺失',
    problemRate: 18.6,
    sampleSize: 43,
    suggestion: '补齐许可目录口径后进入规则校准。',
  },
  直播电商: {
    description: '专题企业 14 家，5 家直播带货涉食品但无食品经营许可。',
    name: '直播电商专题',
    problemRate: 35.7,
    sampleSize: 14,
    suggestion: '优先核验证照字段与经营范围目录缺口。',
  },
  住所聚集: {
    description: '近 30 日同址新增 50 户，显著高于全省 P99 基线。',
    name: '住所聚集专题',
    problemRate: 42.8,
    sampleSize: 50,
    suggestion: '优先核查聚集地址、代理人和短期迁入记录。',
  },
};

function getRegionFactor(region: string): number {
  const map: Record<string, number> = {
    全国: 1,
    南京市: 0.62,
    栖霞区: 0.38,
    江苏省: 0.82,
  };
  return map[region] ?? 1;
}

function getTopicFactor(topic: string): number {
  const map: Record<string, number> = {
    全部: 1,
    特种设备: 0.72,
    直播电商: 0.58,
    住所聚集: 0.86,
  };
  return map[topic] ?? 1;
}

function scaleCount(value: number, factor: number): number {
  return Math.max(1, Math.round(value * factor));
}

export async function getOverviewDashboard(
  filters: Partial<OverviewFilters> = {},
): Promise<OverviewDashboard> {
  const currentFilters = {
    ...defaultFilters,
    ...filters,
  };
  const regionFactor = getRegionFactor(currentFilters.region);
  const topicFactor = getTopicFactor(currentFilters.topic);
  const factor = regionFactor * topicFactor;
  const trends =
    currentFilters.period === '近6月' ? baseTrends.slice(-6) : baseTrends;

  const scopedTrends = trends.map((item) => ({
    ...item,
    capitalMedian: Math.round(item.capitalMedian * (0.92 + topicFactor * 0.08)),
    newCount: scaleCount(item.newCount, factor),
    riskIndex: Math.min(92, Math.round(item.riskIndex * (0.82 + topicFactor * 0.22))),
    revokedCount: scaleCount(item.revokedCount, regionFactor),
  }));

  const latest = scopedTrends.at(-1)!;
  const fallbackTopic = topicPanels['直播电商'] as TopicPanel;
  const selectedTopic: TopicPanel[] =
    currentFilters.topic === '全部'
      ? ([
          topicPanels['直播电商'],
          topicPanels['关联集群'],
          topicPanels['特种设备'],
        ].filter(Boolean) as TopicPanel[])
      : [topicPanels[currentFilters.topic] ?? fallbackTopic];
  const leadingTopic = selectedTopic[0] ?? fallbackTopic;

  return {
    authorities: [
      { avgDays: 5.8, dataQuality: 68, name: '南京市栖霞区登记机关', rejectRate: 45.9, status: 'abnormal' },
      { avgDays: 3.2, dataQuality: 84, name: '南京市江宁区登记机关', rejectRate: 16.4, status: 'watch' },
      { avgDays: 2.9, dataQuality: 88, name: '苏州市姑苏区登记机关', rejectRate: 15.7, status: 'normal' },
      { avgDays: 2.6, dataQuality: 91, name: '无锡市梁溪区登记机关', rejectRate: 13.8, status: 'normal' },
      { avgDays: 2.4, dataQuality: 93, name: '常州市武进区登记机关', rejectRate: 12.6, status: 'normal' },
    ],
    clusters: [
      { density: 33.3, id: 'C-018', members: 3, name: '直播经营关联小集群' },
      { density: 21.7, id: 'C-006', members: 23, name: '同址代理关联集群' },
      { density: 18.75, id: 'C-001', members: 16, name: '股权穿透关联集群' },
      { density: 15.2, id: 'C-014', members: 8, name: '住所聚集关联集群' },
    ],
    filters: currentFilters,
    generatedAt: '2026-07-20 14:30',
    metrics: [
      {
        label: `${currentFilters.region}新设主体`,
        status: latest.newCount >= 45 ? 'danger' : 'warning',
        trend: `${currentFilters.period} / ${currentFilters.topic}口径下最新月份值`,
        unit: '户',
        value: String(latest.newCount),
      },
      {
        label: '风险态势指数',
        status: latest.riskIndex >= 70 ? 'warning' : 'primary',
        trend: `已按${currentFilters.region}、${currentFilters.topic}筛选刷新`,
        value: String(latest.riskIndex),
      },
      {
        label: '待复核线索',
        status: 'primary',
        trend: '规则命中后进入人工复核',
        unit: '条',
        value: String(scaleCount(227, factor)),
      },
      {
        label: `${leadingTopic.name}问题率`,
        status: 'warning',
        trend: `${leadingTopic.sampleSize} 家样本，按专题口径聚合`,
        unit: '%',
        value: String(leadingTopic.problemRate),
      },
    ],
    ruleHealth: [
      { alertPerReviewer: 18.4, avgCloseDays: 6.2, falsePositiveRate: 6.7, gapTodo: 2, name: '住所短期批量聚集', status: 'review' },
      { alertPerReviewer: 9.6, avgCloseDays: 4.1, falsePositiveRate: 3.2, gapTodo: 0, name: '注册资本一致性', status: 'healthy' },
      { alertPerReviewer: 12.8, avgCloseDays: 5.4, falsePositiveRate: 8.9, gapTodo: 1, name: '经营范围许可缺失', status: 'tune' },
      { alertPerReviewer: 7.2, avgCloseDays: 3.6, falsePositiveRate: 4.4, gapTodo: 3, name: '目录规范性缺口', status: 'tune' },
    ],
    topics: selectedTopic,
    trends: scopedTrends,
  };
}
