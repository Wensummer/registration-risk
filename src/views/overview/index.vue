<script setup lang="ts">
import type { EchartsUIType } from '@udp/plugins/echarts';
import type { OverviewDashboard } from '#/api/overview/types';

import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import { EchartsUI, useEcharts } from '@udp/plugins/echarts';

import { getOverviewDashboard } from '#/api/overview';
import { MainContainer } from '#/components/main-container';

defineOptions({ name: 'Overview' });

const router = useRouter();
const dashboard = ref<OverviewDashboard>();
const loading = ref(false);
const period = ref('2026');
const region = ref('全国');
const topic = ref('全部');
const selectedComplaintCity = ref('');
const complaintRankMetric = ref('satisfaction');
const supplyRiskDialogVisible = ref(false);

const trendChartRef = ref<EchartsUIType>();
const authorityChartRef = ref<EchartsUIType>();
const topicChartRef = ref<EchartsUIType>();
const healthChartRef = ref<EchartsUIType>();
const benchmarkChartRef = ref<EchartsUIType>();
const ratingChartRef = ref<EchartsUIType>();

const { renderEcharts: renderTrendChart } = useEcharts(trendChartRef);
const { renderEcharts: renderAuthorityChart } = useEcharts(authorityChartRef);
const { renderEcharts: renderTopicChart } = useEcharts(topicChartRef);
const { renderEcharts: renderHealthChart } = useEcharts(healthChartRef);
const { renderEcharts: renderBenchmarkChart } = useEcharts(benchmarkChartRef);
const { renderEcharts: renderRatingChart } = useEcharts(ratingChartRef);

const currentFilterQuery = computed(() => ({
  city: selectedComplaintCity.value || '全省',
  period: period.value,
  region: region.value,
  topic: topic.value,
}));

const currentScopeText = computed(
  () => `${period.value} / ${region.value} / ${selectedComplaintCity.value || '全省'}`,
);

const statCards = computed(() => dashboard.value?.metrics ?? []);

const statIconText = (label: string, index: number) => {
  if (label.includes('新设')) return '企';
  if (label.includes('风险')) return '险';
  if (label.includes('复核') || label.includes('线索')) return '核';
  if (label.includes('直播') || label.includes('专题')) return '专';
  return ['企', '险', '核', '专'][index] ?? '数';
};

const statEntryTitle = (label: string) => {
  if (label.includes('新设')) return '新设主体监测';
  if (label.includes('风险')) return '风险态势研判';
  if (label.includes('复核') || label.includes('线索')) return '复核线索处置';
  if (label.includes('直播') || label.includes('专题')) return '服务效率专题';
  return label;
};

const statEntryPath = (label: string) => {
  if (label.includes('新设')) return '/ai-analysis/new-entity';
  if (label.includes('风险')) return '/ai-analysis/risk-trend';
  if (label.includes('复核') || label.includes('线索')) return '/ai-analysis/review-clues';
  if (label.includes('直播') || label.includes('专题')) return '/topics/service-efficiency';
  return '/overview';
};

const passRateTrend = computed(() => [
  { month: '2026-01', national: 90.8, province: 92.4, rank: 5, rate: 91.6 },
  { month: '2026-02', national: 91.2, province: 92.9, rank: 4, rate: 92.1 },
  { month: '2026-03', national: 91.7, province: 93.3, rank: 4, rate: 92.8 },
  { month: '2026-04', national: 92.1, province: 93.9, rank: 3, rate: 93.5 },
  { month: '2026-05', national: 92.5, province: 94.2, rank: 3, rate: 94.1 },
  { month: '2026-06', national: 92.9, province: 94.6, rank: 3, rate: 94.3 },
  { month: '2026-07', national: 93.4, province: 95.1, rank: 2, rate: 94.8 },
]);

const passRateLatest = computed(() => passRateTrend.value.at(-1)!);

const cityPassRateRank = computed(() => [
  { city: '浙江省杭州市', delta: 2.0, province: '浙江省', rate: 96.8, rank: 1, shortName: '杭州市' },
  { city: '江苏省南京市', delta: 1.4, province: '江苏省', rate: 96.2, rank: 2, shortName: '南京市' },
  { city: '广东省深圳市', delta: 1.1, province: '广东省', rate: 95.9, rank: 3, shortName: '深圳市' },
  { city: '山东省青岛市', delta: 0.6, province: '山东省', rate: 95.4, rank: 4, shortName: '青岛市' },
  { city: '四川省成都市', delta: 0.2, province: '四川省', rate: 95.0, rank: 5, shortName: '成都市' },
  { city: '安徽省合肥市', delta: -0.7, province: '安徽省', rate: 94.1, rank: 6, shortName: '合肥市' },
]);

const selectedPassRateCityName = computed(() => {
  if (!selectedComplaintCity.value) return '江苏省南京市';
  const matched = cityPassRateRank.value.find(
    (item) =>
      item.city === selectedComplaintCity.value ||
      item.shortName === selectedComplaintCity.value ||
      item.city.endsWith(selectedComplaintCity.value),
  );
  return matched?.city ?? '江苏省南京市';
});

const selectedPassRateRank = computed(
  () =>
    cityPassRateRank.value.find((item) => item.city === selectedPassRateCityName.value) ??
    cityPassRateRank.value[1]!,
);

const selectedPassRateShortName = computed(() => selectedPassRateRank.value.shortName);

type BusinessProfile = {
  categories: number[];
  duration: number[];
  efficiency: {
    applyRate: number;
    passed: number;
    rejected: number;
  };
  policy: {
    assist: number;
    coverage: number;
    green: number;
    reach: number;
    tutor: number;
  };
  reasons: number[];
  total: number;
};

const provinceCityMap: Record<string, string[]> = {
  全国: ['全省'],
  江苏省: ['南京市', '苏州市', '无锡市', '常州市', '南通市', '徐州市', '扬州市', '镇江市'],
  浙江省: ['杭州市', '宁波市', '温州市', '嘉兴市', '绍兴市', '金华市', '台州市'],
  广东省: ['广州市', '深圳市', '佛山市', '东莞市', '珠海市', '惠州市', '中山市'],
  山东省: ['济南市', '青岛市', '烟台市', '潍坊市', '临沂市', '济宁市'],
  四川省: ['成都市', '绵阳市', '德阳市', '宜宾市', '泸州市', '南充市'],
};

const provinceFilterOptions = computed(() =>
  Object.keys(provinceCityMap).map((province) => ({
    label: province,
    value: province,
  })),
);

const normalizeProfile = (profile: BusinessProfile): BusinessProfile => ({
  ...profile,
  categories: profile.categories.map((item) => Number(item.toFixed(1))),
  duration: profile.duration.map((item) => Number(item.toFixed(1))),
  efficiency: {
    applyRate: Number(profile.efficiency.applyRate.toFixed(1)),
    passed: Math.round(profile.efficiency.passed),
    rejected: Math.round(profile.efficiency.rejected),
  },
  policy: {
    assist: Math.round(profile.policy.assist),
    coverage: Math.round(profile.policy.coverage),
    green: Math.round(profile.policy.green),
    reach: Math.round(profile.policy.reach),
    tutor: Math.round(profile.policy.tutor),
  },
  reasons: profile.reasons.map((item) => Number(item.toFixed(1))),
  total: Math.round(profile.total),
});

const createProfile = (seed: number, baseTotal: number): BusinessProfile => {
  const categories = [
    23 + ((seed * 5) % 16),
    20 + ((seed * 7) % 13),
    12 + ((seed * 3) % 14),
    10 + ((seed * 11) % 15),
  ];
  const firstFour = categories.reduce((total, item) => total + item, 0);
  categories.push(Math.max(8, 100 - firstFour));

  return normalizeProfile({
    categories,
    duration: [
      34 + ((seed * 5) % 20),
      28 + ((seed * 3) % 12),
      11 + ((seed * 7) % 10),
      3 + (seed % 5),
    ],
    efficiency: {
      applyRate: 72 + ((seed * 2.7) % 15),
      passed: baseTotal * (0.62 + ((seed % 9) / 100)),
      rejected: baseTotal * (0.055 + ((seed % 5) / 100)),
    },
    policy: {
      assist: 16 + ((seed * 4) % 42),
      coverage: 66 + ((seed * 3) % 24),
      green: 24 + ((seed * 5) % 52),
      reach: baseTotal * (0.58 + ((seed % 8) / 100)),
      tutor: 70 + ((seed * 2) % 22),
    },
    reasons: [
      22 + ((seed * 3) % 16),
      18 + ((seed * 5) % 12),
      12 + ((seed * 7) % 14),
      9 + ((seed * 11) % 10),
    ],
    total: baseTotal,
  });
};

const provinceBusinessProfiles: Record<string, Record<string, BusinessProfile>> = {
  全国: {
    全省: createProfile(1, 5200),
  },
  江苏省: {
    全省: {
    categories: [28.6, 24.7, 19.6, 15.8, 11.3],
    duration: [42, 36, 17, 5],
    efficiency: { applyRate: 78.6, passed: 842, rejected: 96 },
    policy: { assist: 64, coverage: 76, green: 128, reach: 786, tutor: 82 },
    reasons: [31.5, 24.2, 18.7, 13.4],
    total: 1000,
  },
  南京市: {
    categories: [31.2, 23.4, 16.8, 17.6, 11.0],
    duration: [46, 34, 15, 5],
    efficiency: { applyRate: 82.4, passed: 286, rejected: 24 },
    policy: { assist: 28, coverage: 82, green: 46, reach: 258, tutor: 88 },
    reasons: [28.4, 22.6, 21.2, 12.8],
    total: 310,
  },
  苏州市: {
    categories: [27.5, 21.8, 14.2, 24.6, 11.9],
    duration: [39, 37, 18, 6],
    efficiency: { applyRate: 80.1, passed: 318, rejected: 31 },
    policy: { assist: 31, coverage: 79, green: 52, reach: 286, tutor: 84 },
    reasons: [30.1, 20.8, 24.5, 10.6],
    total: 354,
  },
  无锡市: {
    categories: [29.8, 22.6, 18.4, 13.7, 15.5],
    duration: [50, 32, 14, 4],
    efficiency: { applyRate: 84.2, passed: 224, rejected: 17 },
    policy: { assist: 22, coverage: 85, green: 38, reach: 214, tutor: 90 },
    reasons: [24.8, 25.6, 16.4, 15.2],
    total: 266,
  },
  常州市: {
    categories: [24.8, 27.6, 23.1, 12.4, 12.1],
    duration: [35, 39, 20, 6],
    efficiency: { applyRate: 75.8, passed: 172, rejected: 29 },
    policy: { assist: 16, coverage: 72, green: 26, reach: 168, tutor: 78 },
    reasons: [35.2, 23.4, 14.1, 16.8],
    total: 227,
  },
  南通市: {
    categories: [22.7, 26.1, 21.9, 19.4, 9.9],
    duration: [38, 36, 19, 7],
    efficiency: { applyRate: 77.2, passed: 196, rejected: 28 },
    policy: { assist: 18, coverage: 74, green: 32, reach: 184, tutor: 80 },
    reasons: [32.8, 26.1, 15.5, 13.9],
    total: 254,
  },
  徐州市: {
    categories: [20.6, 30.4, 25.8, 10.2, 13.0],
    duration: [31, 40, 22, 7],
    efficiency: { applyRate: 72.9, passed: 148, rejected: 34 },
    policy: { assist: 12, coverage: 68, green: 22, reach: 142, tutor: 74 },
    reasons: [38.6, 24.7, 12.8, 17.5],
    total: 203,
  },
    扬州市: createProfile(16, 188),
    镇江市: createProfile(17, 166),
  },
  浙江省: {
    全省: createProfile(20, 1180),
  杭州市: {
    categories: [34.5, 22.8, 12.6, 18.7, 11.4],
    duration: [55, 31, 11, 3],
    efficiency: { applyRate: 86.8, passed: 356, rejected: 19 },
    policy: { assist: 42, coverage: 88, green: 68, reach: 328, tutor: 92 },
    reasons: [22.4, 20.8, 18.6, 11.5],
    total: 410,
  },
    宁波市: createProfile(22, 338),
    温州市: createProfile(23, 294),
    嘉兴市: createProfile(24, 236),
    绍兴市: createProfile(25, 218),
    金华市: createProfile(26, 252),
    台州市: createProfile(27, 206),
  },
  广东省: {
    全省: createProfile(30, 1360),
    广州市: createProfile(31, 386),
  深圳市: {
    categories: [37.2, 24.4, 10.8, 16.2, 11.4],
    duration: [52, 33, 12, 3],
    efficiency: { applyRate: 84.9, passed: 338, rejected: 23 },
    policy: { assist: 39, coverage: 86, green: 62, reach: 312, tutor: 90 },
    reasons: [23.8, 19.6, 17.9, 12.2],
    total: 398,
  },
    佛山市: createProfile(33, 314),
    东莞市: createProfile(34, 286),
    珠海市: createProfile(35, 178),
    惠州市: createProfile(36, 192),
    中山市: createProfile(37, 168),
  },
  山东省: {
    全省: createProfile(40, 1120),
    济南市: createProfile(41, 296),
  青岛市: {
    categories: [29.4, 25.6, 15.7, 19.8, 9.5],
    duration: [48, 34, 14, 4],
    efficiency: { applyRate: 82.5, passed: 286, rejected: 27 },
    policy: { assist: 30, coverage: 82, green: 48, reach: 264, tutor: 86 },
    reasons: [26.2, 21.4, 19.2, 13.6],
    total: 347,
  },
    烟台市: createProfile(43, 246),
    潍坊市: createProfile(44, 228),
    临沂市: createProfile(45, 218),
    济宁市: createProfile(46, 196),
  },
  四川省: {
    全省: createProfile(50, 980),
  成都市: {
    categories: [27.8, 28.2, 18.9, 13.4, 11.7],
    duration: [44, 36, 16, 4],
    efficiency: { applyRate: 80.6, passed: 268, rejected: 30 },
    policy: { assist: 27, coverage: 80, green: 44, reach: 248, tutor: 84 },
    reasons: [28.6, 22.1, 18.4, 14.8],
    total: 333,
  },
    绵阳市: createProfile(52, 206),
    德阳市: createProfile(53, 184),
    宜宾市: createProfile(54, 172),
    泸州市: createProfile(55, 158),
    南充市: createProfile(56, 166),
  },
  安徽省: {
    全省: createProfile(60, 760),
  合肥市: {
    categories: [31.8, 23.2, 20.1, 11.6, 13.3],
    duration: [41, 38, 17, 4],
    efficiency: { applyRate: 78.4, passed: 236, rejected: 32 },
    policy: { assist: 24, coverage: 78, green: 40, reach: 226, tutor: 82 },
    reasons: [31.2, 23.8, 16.7, 15.4],
    total: 301,
  },
  },
};

const defaultBusinessProfile = provinceBusinessProfiles.全国!.全省!;

const activeBusinessProfile = computed(() => {
  const provinceProfiles = provinceBusinessProfiles[region.value] ?? provinceBusinessProfiles.全国!;
  const key = selectedComplaintCity.value || '全省';
  return provinceProfiles[key] ?? provinceProfiles.全省 ?? defaultBusinessProfile;
});

const enterpriseCategoryData = computed(() => {
  const names = ['科技型企业', '小微企业', '个体工商户', '外贸电商', '专精特新'];
  const focuses = ['优先纳入政策触达', '简化材料与线上辅导', '关注稳岗与经营便利', '许可协同与合规提醒', '产业链配套扶持'];
  return activeBusinessProfile.value.categories.map((value, index) => ({
    count: Math.round((activeBusinessProfile.value.total * value) / 100),
    focus: focuses[index],
    name: names[index],
    value,
  }));
});

const keyEnterpriseCategoryRate = computed(() =>
  Number(
    (
      (enterpriseCategoryData.value[0]?.value ?? 0) +
      (enterpriseCategoryData.value[1]?.value ?? 0)
    ).toFixed(1),
  ),
);

const efficiencyMetrics = computed(() => [
  {
    label: '申请通过',
    status: 'good',
    trend: selectedComplaintCity.value ? `${selectedComplaintCity.value}本期数据` : '较上月 +6.4%',
    unit: '件',
    value: activeBusinessProfile.value.efficiency.passed,
  },
  {
    label: '申请不通过',
    status: 'warn',
    trend: selectedComplaintCity.value ? '按当前城市统计' : '较上月 -3.1%',
    unit: '件',
    value: activeBusinessProfile.value.efficiency.rejected,
  },
  {
    label: '申请率',
    status: 'info',
    trend: '线上申请占比',
    unit: '%',
    value: activeBusinessProfile.value.efficiency.applyRate,
  },
]);

const rejectReasons = computed(() => {
  const names = ['住所材料不完整', '经营范围表述不规范', '许可前置未核验', '股东证照信息缺失'];
  return activeBusinessProfile.value.reasons.map((value, index) => ({
    name: names[index],
    value,
  }));
});

const durationStats = computed(() => {
  const labels = ['1 个工作日', '2-3 个工作日', '3-5 个工作日', '超过 5 个工作日'];
  return activeBusinessProfile.value.duration.map((value, index) => ({
    label: labels[index],
    value,
  }));
});

const cityEvaluationRows = computed(() => [
  {
    avgResponse: 4.2,
    badRate: 2.8,
    city: '南京市',
    complaintCount: 126,
    complaintRate: 2.1,
    goodRate: 89.1,
    processing: 18,
    ratingCount: 1268,
    recommend: 91.5,
    rank: 2,
    satisfaction: 94.6,
    solved: 93.8,
    timeout: 3,
  },
  {
    avgResponse: 4.6,
    badRate: 3.2,
    city: '苏州市',
    complaintCount: 148,
    complaintRate: 2.4,
    goodRate: 88.4,
    processing: 24,
    ratingCount: 1386,
    recommend: 90.8,
    rank: 3,
    satisfaction: 94.1,
    solved: 92.6,
    timeout: 5,
  },
  {
    avgResponse: 3.8,
    badRate: 2.5,
    city: '无锡市',
    complaintCount: 82,
    complaintRate: 1.8,
    goodRate: 90.2,
    processing: 12,
    ratingCount: 924,
    recommend: 92.4,
    rank: 1,
    satisfaction: 95.2,
    solved: 95.1,
    timeout: 1,
  },
  {
    avgResponse: 5.1,
    badRate: 4.1,
    city: '常州市',
    complaintCount: 74,
    complaintRate: 2.7,
    goodRate: 86.9,
    processing: 16,
    ratingCount: 716,
    recommend: 88.7,
    rank: 5,
    satisfaction: 92.7,
    solved: 90.8,
    timeout: 4,
  },
  {
    avgResponse: 4.9,
    badRate: 3.8,
    city: '南通市',
    complaintCount: 91,
    complaintRate: 2.5,
    goodRate: 87.6,
    processing: 15,
    ratingCount: 802,
    recommend: 89.3,
    rank: 4,
    satisfaction: 93.4,
    solved: 91.7,
    timeout: 4,
  },
  {
    avgResponse: 5.8,
    badRate: 4.9,
    city: '徐州市',
    complaintCount: 103,
    complaintRate: 3.1,
    goodRate: 84.8,
    processing: 21,
    ratingCount: 668,
    recommend: 86.5,
    rank: 6,
    satisfaction: 91.3,
    solved: 88.9,
    timeout: 7,
  },
]);

const cityFilterOptions = computed(() => [
  { label: region.value === '全国' ? '全国' : '全省', value: '' },
  ...(provinceCityMap[region.value] ?? []).filter((city) => city !== '全省').map((city) => ({
    label: city,
    value: city,
  })),
]);

const sortedCityEvaluationRows = computed(() => {
  const rows = [...cityEvaluationRows.value];
  const metric = complaintRankMetric.value;
  return rows.sort((a, b) => {
    if (metric === 'complaintRate' || metric === 'avgResponse') {
      return a[metric] - b[metric];
    }
    return b[metric as 'satisfaction' | 'solved'] - a[metric as 'satisfaction' | 'solved'];
  });
});

const currentEvaluationScope = computed(() => {
  if (!selectedComplaintCity.value) return null;
  return cityEvaluationRows.value.find((item) => item.city === selectedComplaintCity.value) ?? null;
});

const provinceEvaluationSummary = computed(() => {
  const rows = cityEvaluationRows.value;
  const sum = (key: keyof (typeof rows)[number]) =>
    rows.reduce((total, item) => total + Number(item[key]), 0);
  return {
    avgResponse: Number((sum('avgResponse') / rows.length).toFixed(1)),
    badRate: Number((sum('badRate') / rows.length).toFixed(1)),
    complaintCount: sum('complaintCount'),
    complaintRate: Number((sum('complaintRate') / rows.length).toFixed(1)),
    goodRate: Number((sum('goodRate') / rows.length).toFixed(1)),
    processing: sum('processing'),
    ratingCount: sum('ratingCount'),
    recommend: Number((sum('recommend') / rows.length).toFixed(1)),
    satisfaction: Number((sum('satisfaction') / rows.length).toFixed(1)),
    solved: Number((sum('solved') / rows.length).toFixed(1)),
    timeout: sum('timeout'),
  };
});

const activeEvaluationData = computed(() => currentEvaluationScope.value ?? provinceEvaluationSummary.value);

const activeScopeLabel = computed(() => {
  if (region.value === '全国') return '全国';
  if (!selectedComplaintCity.value) return `${region.value}全省`;
  return `${region.value}${selectedComplaintCity.value}`;
});

const serviceRatingMetrics = computed(() => [
  { label: '综合满意度', unit: '%', value: activeEvaluationData.value.satisfaction },
  { label: '好评率', unit: '%', value: activeEvaluationData.value.goodRate },
  {
    label: '中评率',
    unit: '%',
    value: Number((100 - activeEvaluationData.value.goodRate - activeEvaluationData.value.badRate).toFixed(1)),
  },
  { label: '差评率', unit: '%', value: activeEvaluationData.value.badRate },
  { label: '评价企业数量', unit: '户', value: activeEvaluationData.value.ratingCount },
  { label: '服务推荐度', unit: '%', value: activeEvaluationData.value.recommend },
  { label: '问题解决率', unit: '%', value: activeEvaluationData.value.solved },
]);

const satisfactionTrend = computed(() => [
  { complaint: 108, month: '2026-01', rate: activeEvaluationData.value.satisfaction - 3.2 },
  { complaint: 116, month: '2026-02', rate: activeEvaluationData.value.satisfaction - 2.5 },
  { complaint: 104, month: '2026-03', rate: activeEvaluationData.value.satisfaction - 1.8 },
  { complaint: 98, month: '2026-04', rate: activeEvaluationData.value.satisfaction - 1.1 },
  { complaint: 92, month: '2026-05', rate: activeEvaluationData.value.satisfaction - 0.7 },
  { complaint: 86, month: '2026-06', rate: activeEvaluationData.value.satisfaction - 0.3 },
  { complaint: activeEvaluationData.value.complaintCount, month: '2026-07', rate: activeEvaluationData.value.satisfaction },
]);

const ratingPieData = computed(() => [
  { name: '好评', value: activeEvaluationData.value.goodRate },
  {
    name: '中评',
    value: Number((100 - activeEvaluationData.value.goodRate - activeEvaluationData.value.badRate).toFixed(1)),
  },
  { name: '差评', value: activeEvaluationData.value.badRate },
]);

const supplyChainMetrics = computed(() => [
  { label: '本地配套率', status: 'good', unit: '%', value: 72.6 },
  { label: '外地采购依赖度', status: 'warn', unit: '%', value: 31.4 },
  { label: '核心供应商数量', status: 'info', unit: '家', value: 86 },
  { label: '重点产业链企业', status: 'info', unit: '家', value: 428 },
  { label: '供应链集中度', status: 'warn', unit: '%', value: 46.8 },
  { label: '上下游匹配数量', status: 'good', unit: '对', value: 1260 },
  { label: '风险企业数量', status: 'danger', unit: '家', value: 23 },
  { label: '缺失环节数量', status: 'danger', unit: '个', value: 6 },
]);

const supplyChainStages = computed(() => [
  {
    desc: '电子材料、精密金属件、传感器模组',
    focus: ['传感器模组', '精密金属件', '电子材料'],
    indicator: '外地依赖 36%',
    local: 64,
    name: '上游供应',
    scene: '原材料与核心零部件保障',
    value: 138,
  },
  {
    desc: '智能装备制造、集成加工、核心部件装配',
    focus: ['集成加工', '核心部件装配', '装备制造'],
    indicator: '协同匹配 412 对',
    local: 81,
    name: '中游制造',
    scene: '生产加工与装配能力承接',
    value: 176,
  },
  {
    desc: '软件应用、系统集成、渠道流通和运维服务',
    focus: ['系统集成', '渠道流通', '运维服务'],
    indicator: '应用转化 69%',
    local: 69,
    name: '下游应用',
    scene: '销售流通与应用服务落地',
    value: 114,
  },
]);
const keySupplyNodes = computed(() => [
  { name: '龙头企业', tag: '核心牵引', value: '18 家' },
  { name: '重点配套企业', tag: '本地协同', value: '92 家' },
  { name: '本地供应商', tag: '稳定供给', value: '246 家' },
  { name: '外地供应商', tag: '依赖跟踪', value: '108 家' },
]);

const supplyRiskWarnings = computed(() => [
  {
    impact: '可能影响核心部件交付周期',
    level: '高风险',
    reason: '关键传感器模组对外省供应商依赖度达到 58%',
    title: '关键原材料外地依赖偏高',
  },
  {
    impact: '议价能力弱，断供风险上升',
    level: '中风险',
    reason: '3 类核心零部件存在单一供应商占比超过 45%',
    title: '部分链条供应商集中',
  },
  {
    impact: '本地订单转化不足，产业协同效率偏低',
    level: '中风险',
    reason: '本地企业之间供需匹配率低于目标值 8.4 个百分点',
    title: '本地供需匹配不足',
  },
  {
    impact: '影响高端装备完整生产能力',
    level: '低风险',
    reason: '工业控制软件适配服务企业数量偏少',
    title: '产业链服务环节存在缺口',
  },
]);

const goTo = (path: string, query?: Record<string, string>) => {
  router.push({ path, query });
};

const selectComplaintCity = async (city: string) => {
  selectedComplaintCity.value = city;
  await nextTick();
  renderCharts();
};

const resetComplaintCity = async () => {
  selectedComplaintCity.value = '';
  await nextTick();
  renderCharts();
};

const renderCharts = () => {
  if (!dashboard.value) return;

  renderTrendChart({
    color: ['#2f6bff', '#38cfd3', '#94a3b8'],
    grid: { bottom: 20, containLabel: true, left: 8, right: 18, top: 52 },
    legend: {
      itemGap: 18,
      right: 12,
      textStyle: { color: '#334155', fontSize: 13, fontWeight: 600 },
      top: 0,
    },
    series: [
      {
        barMaxWidth: 76,
        data: passRateTrend.value.map((item) => item.rate),
        itemStyle: {
          borderRadius: [8, 8, 0, 0],
          color: {
            colorStops: [
              { color: '#7fb3ff', offset: 0 },
              { color: '#2f6bff', offset: 1 },
            ],
            type: 'linear',
            x: 0,
            x2: 0,
            y: 0,
            y2: 1,
          },
        },
        label: {
          color: '#1e40af',
          formatter: '{c}%',
          fontSize: 12,
          fontWeight: 700,
          position: 'top',
          show: true,
        },
        markPoint: {
          data: [
            {
              coord: ['2026-07', passRateLatest.value.rate],
              itemStyle: { color: '#ff7a45' },
              label: {
                color: '#fff',
                formatter: `${selectedPassRateShortName.value}\n第${selectedPassRateRank.value.rank}名`,
                fontWeight: 700,
              },
              name: `${selectedPassRateShortName.value}排名`,
              symbol: 'pin',
              symbolSize: 76,
              value: passRateLatest.value.rate,
            },
          ],
        },
        name: `${selectedPassRateShortName.value}通过率`,
        type: 'bar',
      },
      {
        data: passRateTrend.value.map((item) => item.province),
        lineStyle: { width: 3 },
        name: '江苏省平均',
        smooth: true,
        symbolSize: 7,
        type: 'line',
      },
      {
        data: passRateTrend.value.map((item) => item.national),
        lineStyle: { type: 'dashed', width: 2 },
        name: '全国平均',
        smooth: true,
        symbolSize: 6,
        type: 'line',
      },
    ],
    tooltip: {
      formatter(params: any) {
        const list = Array.isArray(params) ? params : [params];
        const item = passRateTrend.value[list[0].dataIndex] ?? passRateLatest.value;
        return [
          `<strong>${item.month}</strong>`,
          `${selectedPassRateShortName.value}通过率：${item.rate}%`,
          `江苏省平均：${item.province}%`,
          `全国平均：${item.national}%`,
          `省内排名：第 ${item.rank} 名`,
        ].join('<br/>');
      },
      trigger: 'axis',
    },
    xAxis: {
      axisLabel: { color: '#475569', fontSize: 12, fontWeight: 600 },
      axisTick: { show: false },
      data: passRateTrend.value.map((item) => item.month),
      type: 'category',
    },
    yAxis: {
      axisLabel: { color: '#475569', formatter: '{value}%', fontSize: 12, fontWeight: 600 },
      max: 100,
      min: 88,
      name: '通过率',
      nameTextStyle: { color: '#64748b', fontSize: 12, fontWeight: 600 },
      splitLine: { lineStyle: { color: '#e2e8f0' } },
      type: 'value',
    },
  });

  const cityRanks = [...cityPassRateRank.value].reverse();
  renderBenchmarkChart({
    color: ['#2f6bff'],
    grid: { bottom: 12, containLabel: true, left: 8, right: 48, top: 10 },
    series: [
      {
        barMaxWidth: 18,
        data: cityRanks.map((item) => ({
          itemStyle: {
            borderRadius: [0, 8, 8, 0],
            color:
              item.city === selectedPassRateCityName.value
                ? {
                    colorStops: [
                      { color: '#2f6bff', offset: 0 },
                      { color: '#7aaeff', offset: 1 },
                    ],
                    type: 'linear',
                    x: 0,
                    x2: 1,
                    y: 0,
                    y2: 0,
                  }
                : '#8ed3ff',
          },
          value: item.rate,
        })),
        label: {
          color: '#1e293b',
          formatter: '{c}%',
          fontSize: 12,
          fontWeight: 700,
          position: 'right',
          show: true,
        },
        name: '通过率',
        type: 'bar',
      },
    ],
    tooltip: {
      formatter(params: any) {
        const item = cityRanks[params.dataIndex] ?? selectedPassRateRank.value;
        return [
          `<strong>${item.city}</strong>`,
          `通过率：${item.rate}%`,
          `跨省市排名：第 ${item.rank} 名`,
          `高于全国均值：${item.delta > 0 ? '+' : ''}${item.delta} 个百分点`,
        ].join('<br/>');
      },
      trigger: 'axis',
    },
    xAxis: {
      axisLabel: { color: '#64748b', formatter: '{value}%', fontSize: 12 },
      max: 98,
      min: 92,
      splitLine: { lineStyle: { color: '#e2e8f0', type: 'dashed' } },
      type: 'value',
    },
    yAxis: {
      axisLabel: {
        color(value?: number | string) {
          return value === selectedPassRateCityName.value ? '#1d4ed8' : '#334155';
        },
        fontSize: 12,
        fontWeight: 700,
      },
      axisTick: { show: false },
      data: cityRanks.map((item) => item.city),
      type: 'category',
    },
  });

  const authorities = [...dashboard.value.authorities].reverse();
  renderAuthorityChart({
    color: ['#2f6bff'],
    grid: { bottom: 8, containLabel: true, left: 8, right: 26, top: 6 },
    series: [
      {
        barMaxWidth: 14,
        data: authorities.map((item) => item.rejectRate),
        label: { color: '#334155', formatter: '{c}%', position: 'right', show: true },
        type: 'bar',
      },
    ],
    tooltip: { trigger: 'axis' },
    xAxis: {
      axisLabel: { color: '#64748b', fontSize: 12 },
      max: 50,
      splitLine: { lineStyle: { color: '#e2e8f0' } },
      type: 'value',
    },
    yAxis: {
      axisLabel: { color: '#334155', fontSize: 12, fontWeight: 600 },
      axisTick: { show: false },
      data: authorities.map((item) => item.name.replace('登记机关', '')),
      type: 'category',
    },
  });

  renderTopicChart({
    color: ['#2f6bff', '#20c7c9', '#8fb3ff', '#5ad18f', '#ffb84d'],
    legend: {
      bottom: 0,
      left: 'center',
      itemGap: 14,
      orient: 'horizontal',
      textStyle: { color: '#334155', fontSize: 13, fontWeight: 700 },
    },
    series: [
      {
        center: ['50%', '45%'],
        data: enterpriseCategoryData.value.map((item) => ({
          name: item.name,
          value: item.value,
        })),
        emphasis: {
          itemStyle: {
            shadowBlur: 16,
            shadowColor: 'rgba(47, 107, 255, 0.22)',
          },
          label: {
            color: '#0f172a',
            fontSize: 18,
            fontWeight: 800,
            formatter: '{b}',
            show: true,
          },
        },
        label: {
          color: '#1e293b',
          formatter: '{b}\n{d}%',
          fontSize: 12,
          fontWeight: 700,
          lineHeight: 18,
        },
        radius: ['44%', '70%'],
        type: 'pie',
      },
    ],
    tooltip: {
      formatter(params: any) {
        const item =
          enterpriseCategoryData.value.find((data) => data.name === params.name) ??
          enterpriseCategoryData.value[0]!;
        return [
          `<strong>${item.name}</strong>`,
          `占比：${item.value}%`,
          `主体数量：${item.count} 户`,
          `发展关注：${item.focus}`,
        ].join('<br/>');
      },
      trigger: 'item',
    },
  });

  renderHealthChart({
    color: ['#2f6bff', '#ff7a45'],
    grid: { bottom: 18, containLabel: true, left: 8, right: 24, top: 34 },
    legend: {
      right: 8,
      textStyle: { color: '#334155', fontSize: 12, fontWeight: 700 },
      top: 0,
    },
    series: [
      {
        barMaxWidth: 34,
        data: satisfactionTrend.value.map((item) => item.complaint),
        itemStyle: { borderRadius: [5, 5, 0, 0], color: '#ffb86b' },
        name: '投诉量',
        type: 'bar',
        yAxisIndex: 1,
      },
      {
        areaStyle: { color: 'rgba(47, 107, 255, 0.12)' },
        data: satisfactionTrend.value.map((item) => item.rate),
        label: { formatter: '{c}%', position: 'top', show: true },
        lineStyle: { width: 3 },
        name: '综合满意度',
        smooth: true,
        symbolSize: 8,
        type: 'line',
      },
    ],
    tooltip: { trigger: 'axis' },
    xAxis: {
      axisLabel: { color: '#475569', fontSize: 12, fontWeight: 600 },
      axisTick: { show: false },
      data: satisfactionTrend.value.map((item) => item.month),
      type: 'category',
    },
    yAxis: [
      {
        axisLabel: { color: '#64748b', formatter: '{value}%', fontSize: 12 },
        max: 100,
        min: 88,
        splitLine: { lineStyle: { color: '#e2e8f0', type: 'dashed' } },
        type: 'value',
      },
      {
        axisLabel: { color: '#64748b', fontSize: 12 },
        splitLine: { show: false },
        type: 'value',
      },
    ],
  });

  renderRatingChart({
    color: ['#2f6bff', '#20c7c9', '#ff7a45'],
    legend: {
      bottom: 0,
      left: 'center',
      textStyle: { color: '#334155', fontSize: 12, fontWeight: 700 },
    },
    series: [
      {
        center: ['50%', '44%'],
        data: ratingPieData.value,
        label: { formatter: '{b}\n{d}%', fontSize: 12, fontWeight: 700 },
        radius: ['46%', '70%'],
        type: 'pie',
      },
    ],
    tooltip: { trigger: 'item' },
  });
};

const loadDashboard = async () => {
  loading.value = true;
  dashboard.value = await getOverviewDashboard({
    period: period.value,
    region: region.value,
    topic: topic.value,
  });
  await nextTick();
  renderCharts();
  loading.value = false;
};

watch(period, loadDashboard);
watch(region, async () => {
  selectedComplaintCity.value = '';
  await loadDashboard();
});
watch(selectedComplaintCity, async () => {
  await nextTick();
  renderCharts();
});

onMounted(loadDashboard);
</script>

<template>
  <MainContainer data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1069:3:MainContainer">
    <template #title>
      <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1071:7:div"  class="toolbar px-4 pb-4">
        <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1072:9:div">
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1073:11:div"  class="page-title">监管总览</div>
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1074:11:div"  class="page-subtitle">企业登记注册合规风险态势工作台</div>
        </div>
        <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1076:9:div"  class="filter-bar">
          <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1077:11:span"  class="filter-label">时间</span>
          <el-segmented data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1078:11:el-segmented"  v-model="period" :options="['近6月', '近12月', '2026']" />
          <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1079:11:span"  class="filter-label">省份</span>
          <el-select data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1080:11:el-select"  v-model="region" class="province-select">
            <el-option data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1081:13:el-option" 
              v-for="item in provinceFilterOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1088:11:span"  class="filter-label">城市</span>
          <el-select data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1089:11:el-select"  v-model="selectedComplaintCity" class="province-select">
            <el-option data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1090:13:el-option" 
              v-for="item in cityFilterOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
          <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1097:11:span"  class="current-region">当前查看地区：{{ activeScopeLabel }}</span>
          <el-button data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1098:11:el-button"  type="primary" plain @click="goTo('/warnings', currentFilterQuery)">
            查看筛选结果
          </el-button>
        </div>
      </div>
    </template>

    <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1105:5:div" 
      v-if="dashboard"
      v-loading="loading"
      class="portal-page overflow-y-auto pb-4"
    >
      <section data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1110:7:section"  class="top-grid">
        <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1111:9:div"  class="hero-panel">
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1112:11:div"  class="hero-text">
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1113:13:div"  class="hero-title">平台管理员，您好！</div>
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1114:13:div"  class="hero-desc">
              当前口径：{{ currentScopeText }}，系统已完成规则命中、指标聚合与复核流转监测。
            </div>
          </div>
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1118:11:div"  class="hero-cards">
            <button data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1119:13:button" 
              v-for="(metric, index) in statCards"
              :key="metric.label"
              class="stat-card"
              @click="goTo(statEntryPath(metric.label), currentFilterQuery)"
            >
              <span class="stat-head">
                <span class="stat-icon">{{ statIconText(metric.label, index) }}</span>
                <span class="stat-name">{{ statEntryTitle(metric.label) }}</span>
              </span>
              <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1127:15:strong">{{ metric.value }}{{ metric.unit || '' }}</strong>
              <em data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1128:15:em">{{ metric.trend }}</em>
            </button>
          </div>
        </div>
      </section>

      

      
      <section class="efficiency-row">
        <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1227:9:div"  class="portal-card">
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1228:11:div"  class="block-title">企业登记注册效率</div>
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1229:11:div"  class="efficiency-card">
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1230:13:div"  class="efficiency-metrics">
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1231:15:div" 
                v-for="item in efficiencyMetrics"
                :key="item.label"
                :class="['efficiency-metric', `is-${item.status}`]"
              >
                <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1236:17:span">{{ item.label }}</span>
                <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1237:17:strong">{{ item.value }}{{ item.unit }}</strong>
                <em data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1238:17:em">{{ item.trend }}</em>
              </div>
            </div>

            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1242:13:div"  class="efficiency-section">
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1243:15:div"  class="section-title">不通过原因排名</div>
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1244:15:div"  class="reason-list">
                <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1245:17:div"  v-for="item in rejectReasons" :key="item.name" class="reason-item">
                  <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1246:19:span">{{ item.name }}</span>
                  <el-progress data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1247:19:el-progress" 
                    :percentage="item.value"
                    :show-text="false"
                    :stroke-width="8"
                    color="#ff7a45"
                  />
                  <b data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1253:19:b">{{ item.value }}%</b>
                </div>
              </div>
            </div>

            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1258:13:div"  class="efficiency-section">
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1259:15:div"  class="section-title">办理时长分布</div>
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1260:15:div"  class="duration-grid">
                <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1261:17:div"  v-for="item in durationStats" :key="item.label">
                  <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1262:19:strong">{{ item.value }}%</strong>
                  <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1263:19:span">{{ item.label }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="trend-ranking-grid">
        <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1272:9:div"  class="portal-card wide">
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1273:11:div"  class="block-title">登记注册通过率趋势</div>
          <EchartsUI data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1274:11:EchartsUI"  ref="trendChartRef" height="240px" />
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1275:11:div"  class="pass-rate-summary">
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1276:13:div">
              <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1277:15:span">当前城市</span>
              <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1278:15:strong">{{ selectedPassRateRank.city }}</strong>
            </div>
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1280:13:div">
              <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1281:15:span">2026-07 通过率</span>
              <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1282:15:strong">{{ selectedPassRateRank.rate }}%</strong>
            </div>
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1284:13:div">
              <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1285:15:span">跨省市排名</span>
              <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1286:15:strong">第 {{ selectedPassRateRank.rank }} 名</strong>
            </div>
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1288:13:div">
              <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1289:15:span">对比全国平均</span>
              <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1290:15:strong">{{ selectedPassRateRank.delta >= 0 ? '高' : '低' }} {{ Math.abs(selectedPassRateRank.delta) }} 个百分点</strong>
            </div>
          </div>
        </div>
        <section data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1416:7:section"  class="city-ranking-grid">
        <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1417:9:div"  class="portal-card complaint-card">
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1418:11:div"  class="rank-title-row">
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1419:13:div"  class="block-title">城市评价排名</div>
            <el-segmented data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1420:13:el-segmented" 
              v-model="complaintRankMetric"
              :options="[
                { label: '满意度', value: 'satisfaction' },
                { label: '投诉率', value: 'complaintRate' },
                { label: '解决率', value: 'solved' },
                { label: '响应时长', value: 'avgResponse' },
              ]"
            />
          </div>
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1430:11:div"  class="city-evaluation-list">
            <button data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1431:13:button" 
              v-for="item in sortedCityEvaluationRows"
              :key="item.city"
              :class="{ active: selectedComplaintCity === item.city || (!selectedComplaintCity && item.city === '南京市') }"
              @click="selectComplaintCity(item.city)"
            >
              <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1437:15:span">{{ item.city }}</span>
              <el-progress data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1438:15:el-progress" 
                :percentage="item.satisfaction"
                :show-text="false"
                :stroke-width="8"
              />
              <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1443:15:strong">{{ item.satisfaction }}%</strong>
              <em data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1444:15:em">投诉 {{ item.complaintCount }} 件 / 解决率 {{ item.solved }}%</em>
            </button>
          </div>
        </div>

      </section>
      </section>

      <section class="benchmark-row">
        <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1295:9:div"  class="portal-card">
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1296:11:div"  class="block-title">省市通过率对标</div>
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1297:11:div"  class="benchmark-head">
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1298:13:div">
              <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1299:15:span">{{ selectedPassRateRank.city.replace(selectedPassRateRank.province, '') }}</span>
              <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1300:15:strong">第 {{ selectedPassRateRank.rank }} 名</strong>
            </div>
            <em data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1302:13:em">与杭州、深圳、青岛、成都等重点省市横向比较</em>
          </div>
          <EchartsUI data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1304:11:EchartsUI"  ref="benchmarkChartRef" height="220px" />
        </div>
      </section>

      

      <section class="category-row">
        <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1157:9:div"  class="portal-card category-card">
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1158:11:div"  class="block-title">企业分类结构</div>
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1159:11:div"  class="category-layout">
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1160:13:div"  class="category-chart-panel">
              <EchartsUI data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1161:15:EchartsUI"  ref="topicChartRef" height="230px" />
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1162:15:div"  class="category-service-grid">
                <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1163:17:div">
                  <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1164:19:span">政策触达</span>
                  <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1165:19:strong">{{ activeBusinessProfile.policy.reach }} 户</strong>
                  <em data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1166:19:em">本月已推送</em>
                </div>
                <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1168:17:div">
                  <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1169:19:span">绿色通道</span>
                  <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1170:19:strong">{{ activeBusinessProfile.policy.green }} 户</strong>
                  <em data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1171:19:em">开办便利化</em>
                </div>
                <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1173:17:div">
                  <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1174:19:span">许可协同</span>
                  <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1175:19:strong">{{ activeBusinessProfile.policy.assist }} 项</strong>
                  <em data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1176:19:em">跨部门联办</em>
                </div>
              </div>
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1179:15:div"  class="category-progress">
                <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1180:17:div">
                  <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1181:19:span">小微企业线上辅导覆盖</span>
                  <el-progress data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1182:19:el-progress"  :percentage="activeBusinessProfile.policy.tutor" :stroke-width="9" />
                </div>
                <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1184:17:div">
                  <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1185:19:span">科技型企业政策匹配完成</span>
                  <el-progress data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1186:19:el-progress" 
                    :percentage="activeBusinessProfile.policy.coverage"
                    :stroke-width="9"
                    color="#20c7c9"
                  />
                </div>
              </div>
            </div>
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1194:13:div"  class="category-side">
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1195:15:div"  class="category-total">
                <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1196:17:span">发展型主体</span>
                <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1197:17:strong">{{ activeBusinessProfile.total }} 户</strong>
                <em data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1198:17:em">{{ activeScopeLabel }}科技、小微、外贸电商等主体结构持续优化</em>
              </div>
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1200:15:div"  class="category-list">
                <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1201:17:div" 
                  v-for="(item, index) in enterpriseCategoryData"
                  :key="item.name"
                  class="category-item"
                >
                  <i data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1206:19:i"  :class="`category-color-${index}`"></i>
                  <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1207:19:div">
                    <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1208:21:span">{{ item.name }}</span>
                  </div>
                  <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1211:19:strong">{{ item.value }}%</strong>
                </div>
              </div>
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1214:15:div"  class="category-notes">
                <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1215:17:span">
                  <b>AI生成</b>
                  科技型与小微企业合计
                  {{ keyEnterpriseCategoryRate }}%，建议优先推送开办便利化政策。
                </span>
                <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1219:17:span">
                  <b>AI生成</b>
                  {{ activeScopeLabel }}外贸电商、专精特新主体增长稳定，适合纳入许可协同服务清单。
                </span>
                <span>
                  <b>AI生成</b>
                  个体工商户占比可纳入稳岗与经营便利服务观察，优先关注线上辅导覆盖缺口。
                </span>
                <span>
                  <b>AI生成</b>
                  建议把科技型企业政策匹配完成率与绿色通道办理量联动，形成月度服务成效跟踪。
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1308:7:section"  class="supply-chain-grid">
        <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1309:9:div"  class="portal-card supply-chain-card">
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1310:11:div"  class="service-header">
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1311:13:div"  class="block-title">企业上下游与供应链分析</div>
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1312:13:div"  class="service-actions">
              <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1313:15:span">重点产业：智能装备制造链</span>
              <el-button data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1314:15:el-button"  type="primary" plain @click="supplyRiskDialogVisible = true">
                查看供应链风险
              </el-button>
            </div>
          </div>

          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1320:11:div"  class="supply-chain-layout">
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1321:13:div"  class="chain-map">
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1322:15:div" 
                v-for="stage in supplyChainStages"
                :key="stage.name"
                class="chain-stage"
              >
                <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1327:17:div"  class="chain-stage-title">
                  <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1328:19:span">{{ stage.name }}</span>
                  <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1329:19:strong">{{ stage.value }} 家</strong>
                </div>
                <div class="chain-stage-visual">
                  <span v-for="item in stage.focus" :key="item">{{ item }}</span>
                </div>
                <div class="chain-stage-info">
                  <div>
                    <span>环节定位</span>
                    <strong>{{ stage.scene }}</strong>
                  </div>
                  <div>
                    <span>协同状态</span>
                    <strong>{{ stage.indicator }}</strong>
                  </div>
                </div>
                <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1332:17:div"  class="chain-progress">
                  <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1333:19:span">本地配套 {{ stage.local }}%</span>
                  <el-progress data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1334:19:el-progress" 
                    :percentage="stage.local"
                    :show-text="false"
                    :stroke-width="9"
                  />
                </div>
              </div>
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1341:15:div"  class="chain-arrow chain-arrow-left">供应</div>
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1342:15:div"  class="chain-arrow chain-arrow-right">流通</div>
            </div>

            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1345:13:div"  class="supply-metric-grid">
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1346:15:div" 
                v-for="item in supplyChainMetrics"
                :key="item.label"
                :class="['supply-metric', `is-${item.status}`]"
              >
                <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1351:17:span">{{ item.label }}</span>
                <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1352:17:strong">{{ item.value }}{{ item.unit }}</strong>
              </div>
            </div>

            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1356:13:div"  class="key-node-grid">
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1357:15:div"  v-for="item in keySupplyNodes" :key="item.name">
                <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1358:17:span">{{ item.name }}</span>
                <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1359:17:strong">{{ item.value }}</strong>
                <em data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1360:17:em">{{ item.tag }}</em>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1379:7:section"  class="service-analysis-grid">
        <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1380:9:div"  class="portal-card service-card">
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1381:11:div"  class="service-header">
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1382:13:div"  class="block-title">企业评价与投诉分析</div>
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1383:13:div"  class="service-actions">
              <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1384:15:span">当前查看：{{ activeScopeLabel }}</span>
              <el-button data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1385:15:el-button"  v-if="selectedComplaintCity" plain @click="resetComplaintCity">
                返回全省
              </el-button>
              <el-button data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1388:15:el-button" 
                type="primary"
                plain
                @click="goTo('/warnings', { city: activeScopeLabel, scene: 'complaint-detail' })"
              >
                查看详情
              </el-button>
            </div>
          </div>
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1397:11:div"  class="service-metrics">
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1398:13:div"  v-for="item in serviceRatingMetrics" :key="item.label">
              <span data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1399:15:span">{{ item.label }}</span>
              <strong data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1400:15:strong">{{ item.value }}{{ item.unit }}</strong>
            </div>
          </div>
          <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1403:11:div"  class="service-chart-grid">
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1404:13:div">
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1405:15:div"  class="section-title">满意度与投诉量变化趋势</div>
              <EchartsUI data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1406:15:EchartsUI"  ref="healthChartRef" height="220px" />
            </div>
            <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1408:13:div">
              <div data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1409:15:div"  class="section-title">好评 / 中评 / 差评占比</div>
              <EchartsUI data-insp-path="udp-web/apps/registration-risk/src/views/overview/index.vue:1410:15:EchartsUI"  ref="ratingChartRef" height="220px" />
            </div>
          </div>
        </div>
      </section>
<el-dialog
        v-model="supplyRiskDialogVisible"
        title="供应链风险预警"
        width="760px"
        class="supply-risk-dialog"
      >
        <div class="supply-risk-list is-dialog">
          <div v-for="item in supplyRiskWarnings" :key="item.title">
            <span>{{ item.level }}</span>
            <strong>{{ item.title }}</strong>
            <p>{{ item.reason }}</p>
            <em>影响：{{ item.impact }}</em>
          </div>
        </div>
      </el-dialog>

      

      

      
    </div>

  </MainContainer>
</template>

<style scoped lang="scss">
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 62px;
}

.page-title {
  color: #0f172a;
  font-size: 21px;
  font-weight: 800;
  line-height: 28px;
}

.page-subtitle {
  margin-top: 3px;
  color: #64748b;
  font-size: 13px;
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  min-width: 980px;
  padding: 6px 8px;
  border: 1px solid #e5edf7;
  border-radius: 8px;
  background: #fff;
}

.filter-label {
  color: #475569;
  font-size: 13px;
  font-weight: 700;
}

.current-region {
  border-radius: 8px;
  background: #f3f8ff;
  padding: 8px 10px;
  color: #1e40af;
  font-size: 13px;
  font-weight: 800;
}

.province-select {
  width: 180px;
}

.portal-page {
  height: 100%;
  min-height: 0;
  padding: 0 2px 12px;
  background: #f3f7fc;
}

.top-grid,
.content-grid {
  display: grid;
  gap: 12px;
}

.top-grid {
  grid-template-columns: minmax(0, 1fr);
}

.hero-panel,
.portal-card {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 2px 8px rgb(15 23 42 / 5%);
}

.hero-panel {
  min-height: 188px;
  overflow: hidden;
  padding: 20px 22px;
  background:
    linear-gradient(90deg, rgb(255 255 255 / 98%) 0%, rgb(240 247 255 / 92%) 58%, rgb(225 240 255 / 72%) 100%),
    radial-gradient(circle at 84% 32%, rgb(77 148 255 / 28%), transparent 28%);
}

.hero-title {
  color: #1f2937;
  font-size: 24px;
  font-weight: 800;
  line-height: 31px;
}

.hero-desc {
  margin-top: 8px;
  color: #64748b;
  font-size: 14px;
}

.hero-cards {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-top: 14px;
}

.stat-card {
  min-height: 112px;
  border: 1px solid #dbeafe;
  border-radius: 8px;
  background: rgb(255 255 255 / 86%);
  padding: 12px;
  text-align: left;
  box-shadow: 0 8px 18px rgb(37 99 235 / 12%);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 24px rgb(37 99 235 / 18%);
  }

  span,
  strong,
  em {
    display: block;
  }
}

.stat-head {
  display: flex !important;
  align-items: center;
  gap: 10px;
  min-height: 38px;
}

.stat-icon {
  display: grid !important;
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  place-items: center;
  border-radius: 8px;
  background: linear-gradient(135deg, #2f86ff, #88b7ff);
  box-shadow: 0 8px 16px rgb(47 107 255 / 20%);
  color: #fff;
  font-size: 16px;
  font-weight: 800;
  line-height: 1;
}

.stat-name {
  margin-top: 0;
  color: #475569;
  font-size: 15px;
  font-weight: 700;
  line-height: 22px;
}

.stat-card strong {
  margin-top: 14px;
  color: #2f6bff;
  font-size: 24px;
  font-weight: 800;
  line-height: 30px;
}

.stat-card em {
  margin-top: 4px;
  color: #64748b;
  font-size: 12px;
  font-style: normal;
  line-height: 18px;
}

.portal-card {
  padding: 14px;
}

.block-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 9px;
  color: #111827;
  font-size: 18px;
  font-weight: 800;

  &::before {
    width: 10px;
    height: 10px;
    background: #2f6bff;
    content: "";
    transform: rotate(45deg);
  }
}


.content-grid {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 12px;
}

.content-grid.second {
  grid-template-columns: 1.35fr 1fr;
}

.content-grid.second:last-child {
  grid-template-columns: 1fr 1.35fr;
}

.efficiency-row,
.benchmark-row,
.category-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  margin-top: 12px;
}

.trend-ranking-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(360px, 0.8fr);
  align-items: stretch;
  gap: 12px;
  margin-top: 12px;

  .portal-card {
    height: 100%;
  }

  .city-ranking-grid {
    margin-top: 0;
  }

  .city-ranking-grid .city-evaluation-list {
    grid-template-columns: minmax(0, 1fr);
  }
}

.portal-card {
  min-height: 250px;
}

.category-card {
  grid-column: span 2;
}

.category-layout {
  display: grid;
  grid-template-columns: minmax(380px, 0.95fr) minmax(360px, 1.05fr);
  align-items: stretch;
  gap: 14px;
}

.category-chart-panel {
  display: grid;
  min-height: 430px;
  border-radius: 8px;
  background:
    linear-gradient(180deg, #f8fbff 0%, #fff 100%),
    radial-gradient(circle at 48% 42%, rgb(47 107 255 / 9%), transparent 36%);
  padding: 6px 10px 10px;
}

.category-service-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 6px;

  div {
    min-height: 68px;
    border: 1px solid #dbeafe;
    border-radius: 8px;
    background: #fff;
    padding: 9px 10px;
  }

  span,
  strong,
  em {
    display: block;
  }

  span {
    color: #64748b;
    font-size: 12px;
    font-weight: 800;
  }

  strong {
    margin-top: 4px;
    color: #2f6bff;
    font-size: 20px;
    font-weight: 800;
    line-height: 28px;
  }

  em {
    margin-top: 4px;
    color: #64748b;
    font-size: 12px;
    font-style: normal;
    font-weight: 700;
  }
}

.category-progress {
  display: grid;
  gap: 8px;
  margin-top: 8px;
  border: 1px solid #e5edf7;
  border-radius: 8px;
  background: #fff;
  padding: 10px;

  span {
    display: block;
    margin-bottom: 6px;
    color: #334155;
    font-size: 13px;
    font-weight: 800;
  }
}

.category-side {
  display: grid;
  grid-template-rows: auto auto 1fr;
  gap: 8px;
  min-height: 430px;
}

.category-total {
  border: 1px solid #dbeafe;
  border-radius: 8px;
  background: linear-gradient(90deg, #eff6ff 0%, #fff 100%);
  padding: 11px 14px;

  span,
  strong,
  em {
    display: block;
  }

  span {
    color: #475569;
    font-size: 13px;
    font-weight: 800;
  }

  strong {
    margin-top: 4px;
    color: #2f6bff;
    font-size: 24px;
    font-weight: 800;
    line-height: 34px;
  }

  em {
    margin-top: 4px;
    color: #64748b;
    font-size: 12px;
    font-style: normal;
    font-weight: 700;
  }
}

.category-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 7px;
}

.category-item {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  border: 1px solid #e5edf7;
  border-radius: 8px;
  background: #fff;
  padding: 8px 10px;

  i {
    width: 8px;
    height: 24px;
    border-radius: 10px;
  }

  span,
  em {
    display: block;
  }

  span {
    color: #0f172a;
    font-size: 13px;
    font-weight: 800;
    line-height: 18px;
  }

  em {
    display: none;
    margin-top: 2px;
    color: #64748b;
    font-size: 12px;
    font-style: normal;
    font-weight: 700;
    line-height: 18px;
  }

  strong {
    color: #1e40af;
    font-size: 16px;
    font-weight: 800;
    text-align: right;
  }
}

.category-color-0 {
  background: #2f6bff;
}

.category-color-1 {
  background: #20c7c9;
}

.category-color-2 {
  background: #8fb3ff;
}

.category-color-3 {
  background: #5ad18f;
}

.category-color-4 {
  background: #ffb84d;
}

.rank-list {
  display: grid;
  gap: 18px;
  padding: 8px 6px;
}

.rank-item {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr) 54px;
  align-items: center;
  gap: 10px;
  color: #334155;
  font-size: 14px;
  font-weight: 700;

  b {
    color: #0f172a;
    text-align: right;
  }
}

.efficiency-card {
  display: grid;
  gap: 10px;
}

.efficiency-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.efficiency-metric {
  min-height: 88px;
  border: 1px solid #dbeafe;
  border-radius: 8px;
  background: linear-gradient(180deg, #f8fbff 0%, #fff 100%);
  padding: 10px;

  span,
  strong,
  em {
    display: block;
  }

  span {
    color: #475569;
    font-size: 12px;
    font-weight: 800;
  }

  strong {
    margin-top: 5px;
    color: #2f6bff;
    font-size: 21px;
    font-weight: 800;
    line-height: 30px;
  }

  em {
    margin-top: 5px;
    color: #64748b;
    font-size: 12px;
    font-style: normal;
    font-weight: 700;
    line-height: 16px;
  }
}

.efficiency-metric.is-good strong {
  color: #16a34a;
}

.efficiency-metric.is-warn strong {
  color: #ff7a45;
}

.efficiency-section {
  border: 1px solid #e5edf7;
  border-radius: 8px;
  background: #fff;
  padding: 10px;
}

.section-title {
  margin-bottom: 10px;
  color: #0f172a;
  font-size: 15px;
  font-weight: 800;
}

.reason-list {
  display: grid;
  gap: 9px;
}

.reason-item {
  display: grid;
  grid-template-columns: 118px minmax(0, 1fr) 52px;
  align-items: center;
  gap: 8px;
  color: #334155;
  font-size: 13px;
  font-weight: 800;

  b {
    color: #0f172a;
    text-align: right;
  }
}

.duration-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;

  div {
    border-radius: 8px;
    background: #f3f8ff;
    padding: 10px 12px;
  }

  strong,
  span {
    display: block;
  }

  strong {
    color: #2f6bff;
    font-size: 20px;
    font-weight: 800;
    line-height: 26px;
  }

  span {
    margin-top: 4px;
    color: #64748b;
    font-size: 12px;
    font-weight: 800;
  }
}

.supply-chain-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  margin-top: 12px;
}

.supply-chain-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 330px;
  gap: 12px;
}

.chain-map {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: stretch;
  gap: 12px;
  min-height: 210px;
  border: 1px solid #dbeafe;
  border-radius: 8px;
  background:
    linear-gradient(180deg, #f8fbff 0%, #fff 100%),
    radial-gradient(circle at 50% 42%, rgb(47 107 255 / 10%), transparent 34%);
  padding: 14px;
}

.chain-stage {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-rows: auto 1fr auto auto;
  border: 1px solid #e5edf7;
  border-radius: 8px;
  background: #fff;
  padding: 12px;
  box-shadow: 0 8px 18px rgb(47 107 255 / 8%);

  p {
    margin: 8px 0;
    color: #64748b;
    font-size: 13px;
    font-weight: 700;
    line-height: 20px;
  }
}

.chain-stage-visual {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin: 10px 0;
  min-height: 86px;

  span {
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #dbeafe;
    border-radius: 8px;
    background:
      linear-gradient(180deg, rgb(47 107 255 / 12%) 0%, rgb(47 107 255 / 3%) 100%),
      radial-gradient(circle at 50% 24%, rgb(56 207 211 / 20%), transparent 48%);
    padding: 8px;
    color: #1e40af;
    font-size: 12px;
    font-weight: 800;
    line-height: 17px;
    text-align: center;
  }
}

.chain-stage-info {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 10px;

  div {
    border-radius: 8px;
    background: #f3f8ff;
    padding: 8px 10px;
  }

  span,
  strong {
    display: block;
  }

  span {
    color: #64748b;
    font-size: 11px;
    font-weight: 800;
  }

  strong {
    margin-top: 4px;
    color: #0f172a;
    font-size: 12px;
    font-weight: 800;
    line-height: 17px;
  }
}

.chain-stage-title {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;

  span {
    color: #0f172a;
    font-size: 15px;
    font-weight: 800;
  }

  strong {
    color: #2f6bff;
    font-size: 18px;
    font-weight: 800;
    white-space: nowrap;
  }
}

.chain-progress span {
  display: block;
  margin-bottom: 6px;
  color: #334155;
  font-size: 12px;
  font-weight: 800;
}

.chain-arrow {
  position: absolute;
  top: 50%;
  z-index: 0;
  width: 92px;
  height: 2px;
  background: #8fb3ff;
  color: #2f6bff;
  font-size: 12px;
  font-weight: 800;
  text-align: center;

  &::after {
    position: absolute;
    top: -5px;
    right: -2px;
    width: 0;
    height: 0;
    border-top: 6px solid transparent;
    border-bottom: 6px solid transparent;
    border-left: 8px solid #8fb3ff;
    content: "";
  }
}

.chain-arrow-left {
  left: 31%;
}

.chain-arrow-right {
  left: 64%;
}

.supply-metric-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.supply-metric {
  min-height: 68px;
  border: 1px solid #dbeafe;
  border-radius: 8px;
  background: linear-gradient(180deg, #f8fbff 0%, #fff 100%);
  padding: 9px 10px;

  span,
  strong {
    display: block;
  }

  span {
    color: #64748b;
    font-size: 12px;
    font-weight: 800;
    line-height: 18px;
  }

  strong {
    margin-top: 5px;
    color: #2f6bff;
    font-size: 19px;
    font-weight: 800;
    line-height: 28px;
  }
}

.supply-metric.is-good strong {
  color: #16a34a;
}

.supply-metric.is-warn strong {
  color: #f59e0b;
}

.supply-metric.is-danger strong {
  color: #ef4444;
}

.key-node-grid {
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;

  div {
    border-left: 4px solid #2f6bff;
    border-radius: 8px;
    background: #f3f8ff;
    padding: 9px 10px;
  }

  span,
  strong,
  em {
    display: block;
  }

  span {
    color: #64748b;
    font-size: 12px;
    font-weight: 800;
  }

  strong {
    margin-top: 4px;
    color: #0f172a;
    font-size: 18px;
    font-weight: 800;
  }

  em {
    margin-top: 4px;
    color: #2f6bff;
    font-size: 12px;
    font-style: normal;
    font-weight: 800;
  }
}

.supply-risk-list {
  display: grid;
  gap: 8px;

  div {
    border: 1px solid #e5edf7;
    border-radius: 8px;
    background: #fff;
    padding: 10px;
  }

  span,
  strong,
  p,
  em {
    display: block;
  }

  span {
    width: fit-content;
    border-radius: 999px;
    background: #fff7ed;
    padding: 3px 9px;
    color: #ea580c;
    font-size: 12px;
    font-weight: 800;
  }

  strong {
    margin-top: 8px;
    color: #0f172a;
    font-size: 15px;
    font-weight: 800;
  }

  p {
    margin: 6px 0 0;
    color: #475569;
    font-size: 13px;
    font-weight: 700;
    line-height: 19px;
  }

  em {
    margin-top: 6px;
    color: #64748b;
    font-size: 12px;
    font-style: normal;
    font-weight: 700;
    line-height: 18px;
  }
}

.supply-risk-list.is-dialog {
  gap: 12px;
  max-height: 62vh;
  overflow-y: auto;

  div {
    background:
      linear-gradient(180deg, #fff 0%, #f8fbff 100%),
      radial-gradient(circle at 92% 12%, rgb(47 107 255 / 12%), transparent 30%);
    padding: 14px 16px;
  }

  strong {
    font-size: 17px;
  }

  p,
  em {
    font-size: 14px;
  }
}

:deep(.supply-risk-dialog .el-dialog__header) {
  border-bottom: 1px solid #e5edf7;
  margin-right: 0;
  padding: 18px 22px 14px;
}

:deep(.supply-risk-dialog .el-dialog__title) {
  color: #0f172a;
  font-size: 20px;
  font-weight: 800;
}

.service-analysis-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: stretch;
  gap: 12px;
  margin-top: 12px;
}

.city-ranking-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  margin-top: 12px;

  .complaint-card {
    min-height: auto;
  }

  .city-evaluation-list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .city-evaluation-list button {
    grid-template-columns: 70px minmax(0, 1fr) 56px;
    min-height: 78px;
  }
}

.bottom-analysis-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  align-items: stretch;
  gap: 12px;
  margin-top: 12px;

  .portal-card {
    display: flex;
    flex-direction: column;
    min-height: 306px;
    height: auto;
    padding: 10px;
    overflow: visible;
  }

  .block-title {
    margin-bottom: 8px;
    padding-bottom: 7px;
    font-size: 17px;
  }
}

.service-card {
  grid-column: 1 / -1;
}

.service-header,
.rank-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 10px;
}

.service-header .block-title,
.rank-title-row .block-title {
  margin-bottom: 0;
  flex-shrink: 0;
}

.service-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;

  span {
    border-radius: 8px;
    background: #f3f8ff;
    padding: 8px 12px;
    color: #1e40af;
    font-size: 13px;
    font-weight: 800;
  }
}

.service-metrics {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 12px;

  div {
    min-height: 66px;
    border: 1px solid #dbeafe;
    border-radius: 8px;
    background: linear-gradient(180deg, #f8fbff 0%, #fff 100%);
    padding: 9px 10px;
  }

  span,
  strong {
    display: block;
  }

  span {
    color: #64748b;
    font-size: 12px;
    font-weight: 800;
    line-height: 18px;
  }

  strong {
    margin-top: 5px;
    color: #2f6bff;
    font-size: 19px;
    font-weight: 800;
    line-height: 28px;
  }
}

.service-chart-grid {
  display: grid;
  grid-template-columns: 1.25fr 0.75fr;
  gap: 12px;

  > div {
    border: 1px solid #e5edf7;
    border-radius: 8px;
    background: #fff;
    padding: 10px;
  }
}

.complaint-card {
  min-height: 332px;
  overflow: hidden;
}

.bottom-analysis-grid .complaint-card,
.bottom-analysis-grid .ai-card {
  min-height: 306px;
}

.city-evaluation-list {
  display: grid;
  gap: 8px;
}

.compact-channel-table {
  flex: 1 1 auto;

  :deep(.el-table__cell) {
    padding: 7px 0;
  }

  :deep(.cell) {
    color: #334155;
    font-size: 12px;
    font-weight: 700;
    line-height: 18px;
  }

  :deep(.el-table__header .cell) {
    color: #0f172a;
    font-weight: 800;
  }
}

.city-evaluation-list button {
  display: grid;
  grid-template-columns: 76px minmax(0, 1fr) 58px;
  align-items: center;
  gap: 10px;
  border: 1px solid #e5edf7;
  border-radius: 8px;
  background: #fff;
  padding: 8px 10px;
  text-align: left;
  cursor: pointer;

  span {
    color: #0f172a;
    font-size: 14px;
    font-weight: 800;
  }

  strong {
    color: #1e40af;
    font-size: 15px;
    font-weight: 800;
    text-align: right;
  }

  em {
    grid-column: 2 / 4;
    color: #64748b;
    font-size: 12px;
    font-style: normal;
    font-weight: 700;
  }

  &.active {
    border-color: #2f6bff;
    background: #f3f8ff;
    box-shadow: 0 8px 18px rgb(47 107 255 / 12%);
  }
}

.complaint-issue-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 14px;
  flex: 0 0 auto;
  min-height: 0;

  div {
    display: grid;
    grid-template-columns: 112px minmax(0, 1fr) 44px;
    align-items: center;
    gap: 8px;
    color: #334155;
    font-size: 12px;
    font-weight: 800;
  }

  b {
    color: #0f172a;
    text-align: right;
  }
}

.closure-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  margin-top: 10px;
  flex-shrink: 0;

  div {
    border-radius: 8px;
    background: #f3f8ff;
    padding: 7px 9px;
  }

  span,
  strong {
    display: block;
  }

  span {
    color: #64748b;
    font-size: 11px;
    font-weight: 800;
  }

  strong {
    margin-top: 2px;
    color: #2f6bff;
    font-size: 19px;
    font-weight: 800;
    line-height: 24px;
  }
}

.closure-summary {
  margin-top: 8px;
  border-left: 4px solid #2f6bff;
  border-radius: 8px;
  background: #f3f8ff;
  padding: 7px 10px;
  color: #334155;
  font-size: 12px;
  font-weight: 800;
  flex-shrink: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ai-card {
  min-height: 0;
  overflow: visible;
}

.bottom-analysis-grid .ai-card .service-header {
  flex-shrink: 0;
  margin-bottom: 8px;
}

.ai-summary {
  border: 1px solid #dbeafe;
  border-radius: 8px;
  background:
    linear-gradient(90deg, #eff6ff 0%, #fff 100%),
    radial-gradient(circle at 94% 20%, rgb(47 107 255 / 16%), transparent 30%);
  padding: 8px 10px;
  flex-shrink: 0;

  strong,
  span {
    display: block;
  }

  strong {
    color: #0f172a;
    font-size: 15px;
    font-weight: 800;
  }

  span {
    margin-top: 4px;
    color: #475569;
    font-size: 12px;
    font-weight: 700;
    line-height: 17px;
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }
}

.ai-suggestion-list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  margin-top: 6px;
  flex: 0 0 auto;
  min-height: 0;
}

.ai-suggestion-list button {
  display: grid;
  gap: 3px;
  align-content: start;
  border: 1px solid #e5edf7;
  border-radius: 8px;
  background: #fff;
  padding: 7px 9px;
  text-align: left;
  cursor: pointer;
  min-height: 0;
  overflow: hidden;

  span,
  em,
  strong {
    display: block;
  }

  span {
    color: #0f172a;
    font-size: 13px;
    font-weight: 800;
  }

  em {
    color: #64748b;
    font-size: 12px;
    font-style: normal;
    font-weight: 700;
    line-height: 16px;
  }

  strong {
    color: #2f6bff;
    font-size: 12px;
    font-weight: 800;
  }
}

.ai-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
  flex-shrink: 0;

  :deep(.el-button) {
    height: 30px;
    padding: 6px 14px;
  }
}

.category-notes {
  display: grid;
  gap: 6px;
  align-content: start;
  margin-top: 2px;

  span {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: start;
    gap: 8px;
    border-left: 3px solid #2f6bff;
    border-radius: 6px;
    background: #f3f8ff;
    padding: 6px 8px;
    color: #475569;
    font-size: 12px;
    font-weight: 700;
    line-height: 18px;
  }

  b {
    border-radius: 999px;
    background: #2f6bff;
    padding: 1px 7px;
    color: #fff;
    font-size: 11px;
    font-weight: 800;
    line-height: 18px;
    white-space: nowrap;
  }
}

.pass-rate-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin-top: 10px;
  border-top: 1px solid #e5edf7;
  padding-top: 10px;

  div {
    min-height: 60px;
    border: 1px solid #dbeafe;
    border-radius: 8px;
    background: linear-gradient(180deg, #f8fbff 0%, #fff 100%);
    padding: 9px 10px;
  }

  span,
  strong {
    display: block;
  }

  span {
    color: #64748b;
    font-size: 13px;
    font-weight: 700;
    line-height: 20px;
  }

  strong {
    margin-top: 4px;
    color: #0f172a;
    font-size: 16px;
    font-weight: 800;
    line-height: 26px;
  }
}

.benchmark-head {
  display: grid;
  grid-template-columns: 118px minmax(0, 1fr);
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
  padding: 10px;
  border-radius: 8px;
  background:
    linear-gradient(90deg, rgb(239 246 255 / 98%) 0%, rgb(255 255 255 / 96%) 100%),
    radial-gradient(circle at 92% 16%, rgb(47 107 255 / 18%), transparent 30%);

  div {
    display: grid;
    min-height: 62px;
    place-items: center;
    border-radius: 8px;
    background: #2f6bff;
    color: #fff;
    box-shadow: 0 10px 18px rgb(47 107 255 / 22%);
  }

  span,
  strong,
  em {
    display: block;
  }

  span {
    font-size: 13px;
    font-weight: 700;
  }

  strong {
    margin-top: -8px;
    font-size: 22px;
    font-weight: 800;
  }

  em {
    color: #475569;
    font-size: 14px;
    font-style: normal;
    font-weight: 700;
    line-height: 22px;
  }
}

@media (max-width: 1280px) {
  .toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .filter-bar {
    justify-content: flex-start;
    min-width: 0;
    width: 100%;
  }

  .top-grid,
  .content-grid,
  .content-grid.second,
  .content-grid.second:last-child,
  .trend-ranking-grid,
  .efficiency-row,
  .benchmark-row,
  .category-row {
    grid-template-columns: 1fr;
  }

  .category-card {
    grid-column: auto;
  }

  .category-layout {
    grid-template-columns: 1fr;
  }

  .hero-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .pass-rate-summary {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .service-metrics {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .service-analysis-grid,
  .bottom-analysis-grid,
  .city-ranking-grid,
  .service-chart-grid,
  .supply-chain-grid,
  .supply-chain-layout {
    grid-template-columns: 1fr;
  }

  .city-ranking-grid .city-evaluation-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .bottom-analysis-grid .portal-card {
    height: auto;
  }

  .key-node-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .benchmark-head {
    grid-template-columns: 1fr;
  }

  .complaint-issue-list,
  .ai-suggestion-list {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .toolbar,
  .filter-bar {
    align-items: stretch;
    flex-direction: column;
  }

  .filter-bar {
    min-width: 0;
  }

  .province-select {
    width: 100%;
  }

  .hero-cards,
  .pass-rate-summary {
    grid-template-columns: 1fr;
  }

  .city-ranking-grid .city-evaluation-list {
    grid-template-columns: 1fr;
  }

  .category-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .category-chart-panel {
    min-height: 280px;
  }

  .category-service-grid {
    grid-template-columns: 1fr;
  }

  .chain-map,
  .key-node-grid,
  .supply-metric-grid {
    grid-template-columns: 1fr;
  }

  .chain-arrow {
    display: none;
  }

  .duration-grid,
  .efficiency-metrics,
  .service-metrics,
  .closure-grid {
    grid-template-columns: 1fr;
  }

  .ai-suggestion-list {
    grid-template-columns: 1fr;
  }
}
</style>
