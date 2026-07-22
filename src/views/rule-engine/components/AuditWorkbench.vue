<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import {
  Search,
  Refresh,
  View,
} from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';

defineOptions({ name: 'AuditWorkbench' });

// ==================== 类型定义 ====================
type AuditStatus = 'pending' | 'approved' | 'rejected' | 'uncertain';
type RuleType = '法定强制' | '规范性' | '统计异常' | '情报线索';
type ApplyType = '设立' | '变更' | '注销';

interface RuleHit {
  ruleName: string;
  ruleType: RuleType;
  lawAnchor: string;
  judgeLogic: string;
  actualValue: string;
  expectedValue: string;
  matched: boolean;
  evidenceSummary: string;
}

interface AuditRecord {
  id: number;
  applicationId: string;
  companyName: string;
  creditCode: string;
  applyType: ApplyType;
  province: string;
  hitRules: RuleHit[];
  engineResult: 'pass' | 'fail' | 'uncertain';
  engineSummary: string;
  applyTime: string;
  auditStatus: AuditStatus;
  // 企业信息
  enterpriseType: string;
  registeredCapital: string;
  establishedDate: string;
  address: string;
  legalRepresentative: string;
  applicantName: string;
  applicantContact: string;
}

// ==================== 模拟数据（25条） ====================
const ruleTemplates: RuleHit[] = [
  {
    ruleName: '自然人股东身份核验', ruleType: '法定强制',
    lawAnchor: '《市场主体登记管理条例》第十五条',
    judgeLogic: 'IF 股东类型="自然人" THEN 校验身份证号格式 AND 实名状态',
    actualValue: '股东:张三, 身份证:11010819******1234',
    expectedValue: '身份证号格式正确, 实名状态=已核验',
    matched: true, evidenceSummary: '身份证号格式校验通过, 公安部接口返回匹配',
  },
  {
    ruleName: '注册资本最低限额', ruleType: '法定强制',
    lawAnchor: '《公司法》第二十六条',
    judgeLogic: 'IF 公司类型="有限责任公司" THEN 注册资本(万元) >= 3',
    actualValue: '认缴总额: 800万', expectedValue: '注册资本 >= 3万',
    matched: true, evidenceSummary: '认缴总额800万 >= 3万, 满足最低限额要求',
  },
  {
    ruleName: '行业禁入人员筛查', ruleType: '法定强制',
    lawAnchor: '《公司法》第一百四十六条',
    judgeLogic: 'IF 法人/高管 IS NOT NULL THEN 查询失信/破产/吊销记录',
    actualValue: '法人:李四, 无失信记录', expectedValue: '未被列入严重违法失信名单',
    matched: true, evidenceSummary: '信用中国接口查询无异常',
  },
  {
    ruleName: '法定代表人任职资格校验', ruleType: '法定强制',
    lawAnchor: '《企业法人法定代表人登记管理规定》第四条',
    judgeLogic: 'IF 法人 IS NOT NULL THEN 校验完全民事行为能力 AND 未被限制',
    actualValue: '法人:王五, 年龄:42岁', expectedValue: '年龄>=18, 无任职限制',
    matched: false, evidenceSummary: '王五因P2P暴雷被列入金融失信人名单',
  },
  {
    ruleName: '企业名称禁用词检测', ruleType: '法定强制',
    lawAnchor: '《企业名称登记管理规定》第十一条',
    judgeLogic: 'IF 名称 MATCHES 禁用词列表 THEN 驳回',
    actualValue: '企业名称: 华夏国信科技有限公司', expectedValue: '不含"国"字头禁用词',
    matched: true, evidenceSummary: '名称比对禁用词库通过',
  },
  {
    ruleName: '经营范围前置审批检查', ruleType: '法定强制',
    lawAnchor: '《市场主体登记管理条例》第十四条',
    judgeLogic: 'IF 经营范围 CONTAINS 前置许可项目 THEN 必须上传许可证',
    actualValue: '经营范围: 食品销售, 未上传食品经营许可证',
    expectedValue: '涉及前置许可须上传对应证件',
    matched: false, evidenceSummary: '食品经营许可证附件缺失',
  },
  {
    ruleName: '经营范围关键字合规', ruleType: '规范性',
    lawAnchor: '《企业经营范围登记管理规定》第五条',
    judgeLogic: 'IF 经营范围 NOT IN 国标行业分类 THEN 警告',
    actualValue: '"互联网信息服务"', expectedValue: '匹配国标I64大类',
    matched: true, evidenceSummary: 'I6420互联网信息服务匹配',
  },
  {
    ruleName: '住所使用证明核查', ruleType: '法定强制',
    lawAnchor: '《广东省商事登记条例》第二十条',
    judgeLogic: 'IF 住所地址 IS NOT NULL THEN 上传租赁合同 OR 产权证',
    actualValue: '上传了租赁合同扫描件', expectedValue: '租赁合同需含出租方签字盖章',
    matched: true, evidenceSummary: '租赁合同盖章清晰, 有效期至2028年',
  },
  {
    ruleName: '注册资本认缴制异常预警', ruleType: '统计异常',
    lawAnchor: '《浙江省保障"最多跑一次"改革规定》第二十条',
    judgeLogic: 'IF 认缴金额 > 行业均值*3 THEN 触发预警',
    actualValue: '认缴总额: 5000万, 行业均值: 800万',
    expectedValue: '认缴金额 <= 2400万',
    matched: false, evidenceSummary: '认缴5000万显著高于行业均值800万, 比例6.25x',
  },
  {
    ruleName: '同一地址重复登记预警', ruleType: '统计异常',
    lawAnchor: '《广东省商事登记条例》第三十五条',
    judgeLogic: 'IF 同一地址已登记企业 > 5家 THEN 标记聚集',
    actualValue: '该地址已有3家企业登记',
    expectedValue: '同一地址企业数 <= 5',
    matched: true, evidenceSummary: '当前地址3家 < 5家阈值',
  },
  {
    ruleName: '股东出资比例合规校验', ruleType: '规范性',
    lawAnchor: '《北京市优化营商环境条例》第三十二条',
    judgeLogic: 'IF 同一自然人控股 > 2家有限责任公司50%+ THEN 预警',
    actualValue: '张三控股3家公司超过50%',
    expectedValue: '不超过2家',
    matched: false, evidenceSummary: '张三在北京已控股3家50%以上企业',
  },
  {
    ruleName: '企业年报异常监测', ruleType: '规范性',
    lawAnchor: '《企业信息公示暂行条例》第八条',
    judgeLogic: 'IF 企业成立满1年 AND 未报送年报 THEN 标记',
    actualValue: '企业成立日期: 2025-01-15, 2025年度年报已报送',
    expectedValue: '应于每年1.1-6.30报送年报',
    matched: true, evidenceSummary: '2025年度报告已公示',
  },
  {
    ruleName: '数据质量完整性检查', ruleType: '统计异常',
    lawAnchor: '《市场监管数据管理办法》第二十条',
    judgeLogic: 'IF 必填项缺失率 > 5% THEN 生成补正工单',
    actualValue: '必填项缺失率: 0%',
    expectedValue: '缺失率 <= 5%',
    matched: true, evidenceSummary: '所有必填字段已完整填写',
  },
  {
    ruleName: '外资企业行业准入负面清单', ruleType: '法定强制',
    lawAnchor: '《外商投资准入特别管理措施（负面清单）》',
    judgeLogic: 'IF 外资企业 AND 行业 IN 负面清单 THEN 驳回',
    actualValue: '非外资企业',
    expectedValue: '不适用',
    matched: true, evidenceSummary: '内资企业, 不触发负面清单检查',
  },
  {
    ruleName: '严重违法失信企业关联筛查', ruleType: '法定强制',
    lawAnchor: '《严重违法失信企业名单管理暂行办法》第十三条',
    judgeLogic: 'IF 法人/股东关联企业 IN 严重违法失信名单 THEN 拦截',
    actualValue: '法人关联企业无严重违法失信记录',
    expectedValue: '无关联失信企业',
    matched: true, evidenceSummary: '国家企业信用信息公示系统查询无记录',
  },
  {
    ruleName: '实际控制人信息备案', ruleType: '法定强制',
    lawAnchor: '《市场主体登记管理条例》第十八条',
    judgeLogic: 'IF 有限责任公司 THEN 必须备案实际控制人信息',
    actualValue: '已备案实际控制人信息',
    expectedValue: '备案信息完整',
    matched: true, evidenceSummary: '实际控制人: 赵六, 备案日期: 2026-07-21',
  },
];

const MOCK_RECORDS: AuditRecord[] = [
  { id: 1, applicationId: 'APP-20260721-001', companyName: '北京智汇云创科技有限公司', creditCode: '91110108MA7******', applyType: '设立', province: '北京市', applyTime: '2026-07-21 09:15:30', auditStatus: 'pending', engineResult: 'pass', engineSummary: '所有规则均通过, 建议核准', enterpriseType: '有限责任公司(自然人投资或控股)', registeredCapital: '1000万元', establishedDate: '', address: '北京市海淀区中关村大街1号', legalRepresentative: '张三', applicantName: '张三', applicantContact: '138****1234', hitRules: ruleTemplates.slice(0, 5) },
  { id: 2, applicationId: 'APP-20260721-002', companyName: '上海瑞祥国际贸易有限公司', creditCode: '91310115MA1******', applyType: '变更', province: '上海市', applyTime: '2026-07-21 09:30:00', auditStatus: 'pending', engineResult: 'uncertain', engineSummary: '部分规则数据异常, 建议人工审核', enterpriseType: '有限责任公司(自然人独资)', registeredCapital: '500万元', establishedDate: '2019-03-12', address: '上海市浦东新区陆家嘴环路1000号', legalRepresentative: '李四', applicantName: '李四', applicantContact: '139****5678', hitRules: ruleTemplates.slice(0, 3).concat(ruleTemplates.slice(10, 12)) },
  { id: 3, applicationId: 'APP-20260721-003', companyName: '广州粤味食品科技有限公司', creditCode: '91440101MA5******', applyType: '设立', province: '广东省', applyTime: '2026-07-21 10:00:00', auditStatus: 'pending', engineResult: 'fail', engineSummary: '经营范围前置审批材料缺失, 建议不通过', enterpriseType: '有限责任公司', registeredCapital: '300万元', establishedDate: '', address: '广州市天河区黄埔大道西100号', legalRepresentative: '王五', applicantName: '王五', applicantContact: '136****9012', hitRules: ruleTemplates.slice(0, 3).concat(ruleTemplates.slice(5, 6)) },
  { id: 4, applicationId: 'APP-20260721-004', companyName: '深圳前海创新金融服务有限公司', creditCode: '91440300MA6******', applyType: '设立', province: '广东省', applyTime: '2026-07-21 10:30:00', auditStatus: 'approved', engineResult: 'pass', engineSummary: '所有规则均通过, 建议核准', enterpriseType: '有限责任公司', registeredCapital: '2000万元', establishedDate: '', address: '深圳市前海深港合作区前湾一路1号', legalRepresentative: '赵六', applicantName: '赵六', applicantContact: '137****3456', hitRules: ruleTemplates.slice(0, 5) },
  { id: 5, applicationId: 'APP-20260721-005', companyName: '杭州云上电商有限公司', creditCode: '91330100MA2******', applyType: '变更', province: '浙江省', applyTime: '2026-07-21 11:00:00', auditStatus: 'rejected', engineResult: 'fail', engineSummary: '注册资本认缴异常预警且未合理解释, 建议不通过', enterpriseType: '有限责任公司(自然人独资)', registeredCapital: '5000万元', establishedDate: '2020-06-01', address: '杭州市西湖区文三路500号', legalRepresentative: '孙七', applicantName: '孙七', applicantContact: '158****7890', hitRules: ruleTemplates.slice(0, 3).concat(ruleTemplates.slice(8, 9)) },
  { id: 6, applicationId: 'APP-20260721-006', companyName: '成都天府文化传媒有限公司', creditCode: '91510100MA3******', applyType: '设立', province: '四川省', applyTime: '2026-07-21 11:30:00', auditStatus: 'pending', engineResult: 'pass', engineSummary: '所有规则均通过, 建议核准', enterpriseType: '有限责任公司', registeredCapital: '100万元', establishedDate: '', address: '成都市高新区天府大道北段100号', legalRepresentative: '周八', applicantName: '周八', applicantContact: '159****2345', hitRules: ruleTemplates.slice(0, 4) },
  { id: 7, applicationId: 'APP-20260721-007', companyName: '武汉东湖高科生物有限公司', creditCode: '91420100MA9******', applyType: '设立', province: '湖北省', applyTime: '2026-07-21 13:00:00', auditStatus: 'pending', engineResult: 'uncertain', engineSummary: '部分规则数据需人工核实, 建议人工审核', enterpriseType: '有限责任公司', registeredCapital: '800万元', establishedDate: '', address: '武汉市东湖高新区高新大道666号', legalRepresentative: '吴九', applicantName: '吴九', applicantContact: '186****6789', hitRules: ruleTemplates.slice(0, 4).concat(ruleTemplates.slice(12, 13)) },
  { id: 8, applicationId: 'APP-20260721-008', companyName: '南京金陵智能制造有限公司', creditCode: '91320100MA8******', applyType: '变更', province: '江苏省', applyTime: '2026-07-21 13:30:00', auditStatus: 'pending', engineResult: 'pass', engineSummary: '所有规则均通过, 建议核准', enterpriseType: '有限责任公司(自然人投资或控股)', registeredCapital: '3000万元', establishedDate: '2018-11-20', address: '南京市江宁区秣陵街道创新大道200号', legalRepresentative: '郑十', applicantName: '郑十', applicantContact: '187****0123', hitRules: ruleTemplates.slice(0, 3).concat(ruleTemplates.slice(11, 13)) },
  { id: 9, applicationId: 'APP-20260721-009', companyName: '济南泉城信息技术有限公司', creditCode: '91370100MA5******', applyType: '设立', province: '山东省', applyTime: '2026-07-21 14:00:00', auditStatus: 'pending', engineResult: 'pass', engineSummary: '所有规则均通过, 建议核准', enterpriseType: '有限责任公司', registeredCapital: '200万元', establishedDate: '', address: '济南市历下区经十路9999号', legalRepresentative: '陈一', applicantName: '陈一', applicantContact: '188****3456', hitRules: ruleTemplates.slice(0, 4).concat(ruleTemplates.slice(13, 15)) },
  { id: 10, applicationId: 'APP-20260721-010', companyName: '长沙湘江文化创意有限公司', creditCode: '91430100MA7******', applyType: '设立', province: '湖南省', applyTime: '2026-07-21 14:30:00', auditStatus: 'pending', engineResult: 'fail', engineSummary: '法定代表人被列入金融失信名单, 建议不通过', enterpriseType: '有限责任公司(自然人独资)', registeredCapital: '50万元', establishedDate: '', address: '长沙市岳麓区潇湘中路100号', legalRepresentative: '刘二', applicantName: '刘二', applicantContact: '189****7890', hitRules: ruleTemplates.slice(0, 2).concat(ruleTemplates.slice(3, 4)) },
  { id: 11, applicationId: 'APP-20260721-011', companyName: '福州海西跨境电子商务有限公司', creditCode: '91350100MA4******', applyType: '设立', province: '福建省', applyTime: '2026-07-21 15:00:00', auditStatus: 'approved', engineResult: 'pass', engineSummary: '所有规则均通过, 建议核准', enterpriseType: '有限责任公司', registeredCapital: '500万元', establishedDate: '', address: '福州市马尾区江滨东大道88号', legalRepresentative: '黄三', applicantName: '黄三', applicantContact: '136****9012', hitRules: ruleTemplates.slice(0, 3) },
  { id: 12, applicationId: 'APP-20260721-012', companyName: '苏州工业园区精密仪器有限公司', creditCode: '91320594MA6******', applyType: '变更', province: '江苏省', applyTime: '2026-07-21 15:30:00', auditStatus: 'pending', engineResult: 'uncertain', engineSummary: '股东出资比例异常, 需人工审核', enterpriseType: '有限责任公司(自然人投资或控股)', registeredCapital: '1500万元', establishedDate: '2017-08-15', address: '苏州工业园区苏虹西路200号', legalRepresentative: '何四', applicantName: '何四', applicantContact: '137****2345', hitRules: ruleTemplates.slice(0, 3).concat(ruleTemplates.slice(10, 11)) },
  { id: 13, applicationId: 'APP-20260721-013', companyName: '青岛海洋生物科技有限公司', creditCode: '91370200MA5******', applyType: '设立', province: '山东省', applyTime: '2026-07-21 16:00:00', auditStatus: 'pending', engineResult: 'pass', engineSummary: '所有规则均通过, 建议核准', enterpriseType: '有限责任公司', registeredCapital: '1000万元', establishedDate: '', address: '青岛市崂山区海尔路100号', legalRepresentative: '马五', applicantName: '马五', applicantContact: '138****5678', hitRules: ruleTemplates.slice(0, 3).concat(ruleTemplates.slice(14, 15)) },
  { id: 14, applicationId: 'APP-20260720-001', companyName: '厦门鹭岛文化旅游有限公司', creditCode: '91350200MA3******', applyType: '注销', province: '福建省', applyTime: '2026-07-20 09:00:00', auditStatus: 'approved', engineResult: 'pass', engineSummary: '所有规则均通过, 建议核准', enterpriseType: '有限责任公司', registeredCapital: '300万元', establishedDate: '2016-05-10', address: '厦门市思明区环岛南路300号', legalRepresentative: '林六', applicantName: '林六', applicantContact: '139****7890', hitRules: ruleTemplates.slice(0, 3) },
  { id: 15, applicationId: 'APP-20260720-002', companyName: '西安大唐信息技术有限公司', creditCode: '91610100MA8******', applyType: '变更', province: '陕西省', applyTime: '2026-07-20 10:00:00', auditStatus: 'rejected', engineResult: 'fail', engineSummary: '住所使用证明材料不符合要求, 建议不通过', enterpriseType: '有限责任公司', registeredCapital: '200万元', establishedDate: '2019-01-20', address: '西安市高新区科技路100号', legalRepresentative: '高七', applicantName: '高七', applicantContact: '150****0123', hitRules: ruleTemplates.slice(0, 2).concat(ruleTemplates.slice(7, 8)) },
  { id: 16, applicationId: 'APP-20260720-003', companyName: '郑州中原供应链管理有限公司', creditCode: '91410100MA6******', applyType: '设立', province: '河南省', applyTime: '2026-07-20 11:00:00', auditStatus: 'pending', engineResult: 'uncertain', engineSummary: '股东出资比例数据需进一步核实', enterpriseType: '有限责任公司(自然人独资)', registeredCapital: '2000万元', establishedDate: '', address: '郑州市郑东新区商务外环100号', legalRepresentative: '曹八', applicantName: '曹八', applicantContact: '151****3456', hitRules: ruleTemplates.slice(0, 3).concat(ruleTemplates.slice(10, 11)).concat(ruleTemplates.slice(15, 16)) },
  { id: 17, applicationId: 'APP-20260720-004', companyName: '合肥量子信息科技有限公司', creditCode: '91340100MA9******', applyType: '设立', province: '安徽省', applyTime: '2026-07-20 14:00:00', auditStatus: 'approved', engineResult: 'pass', engineSummary: '所有规则均通过, 建议核准', enterpriseType: '有限责任公司', registeredCapital: '5000万元', establishedDate: '', address: '合肥市高新区望江西路800号', legalRepresentative: '韩九', applicantName: '韩九', applicantContact: '152****6789', hitRules: ruleTemplates.slice(0, 3).concat(ruleTemplates.slice(13, 15)) },
  { id: 18, applicationId: 'APP-20260719-001', companyName: '重庆山城餐饮管理有限公司', creditCode: '91500100MA5******', applyType: '设立', province: '重庆市', applyTime: '2026-07-19 09:30:00', auditStatus: 'pending', engineResult: 'pass', engineSummary: '所有规则均通过, 建议核准', enterpriseType: '有限责任公司', registeredCapital: '100万元', establishedDate: '', address: '重庆市渝北区龙山大道100号', legalRepresentative: '魏十', applicantName: '魏十', applicantContact: '153****0123', hitRules: ruleTemplates.slice(0, 4) },
  { id: 19, applicationId: 'APP-20260719-002', companyName: '沈阳重工装备制造有限公司', creditCode: '91210100MA7******', applyType: '变更', province: '辽宁省', applyTime: '2026-07-19 10:00:00', auditStatus: 'pending', engineResult: 'pass', engineSummary: '所有规则均通过, 建议核准', enterpriseType: '有限责任公司(国有控股)', registeredCapital: '10000万元', establishedDate: '2015-03-20', address: '沈阳市铁西区重工北街200号', legalRepresentative: '冯一', applicantName: '冯一', applicantContact: '155****3456', hitRules: ruleTemplates.slice(0, 3).concat(ruleTemplates.slice(12, 13)) },
  { id: 20, applicationId: 'APP-20260718-001', companyName: '昆明四季如春旅游开发有限公司', creditCode: '91530100MA4******', applyType: '设立', province: '云南省', applyTime: '2026-07-18 09:00:00', auditStatus: 'rejected', engineResult: 'fail', engineSummary: '法定代表人任职资格校验不通过', enterpriseType: '有限责任公司', registeredCapital: '500万元', establishedDate: '', address: '昆明市官渡区彩云北路500号', legalRepresentative: '褚二', applicantName: '褚二', applicantContact: '156****7890', hitRules: ruleTemplates.slice(0, 2).concat(ruleTemplates.slice(3, 4)) },
];

// ==================== 状态 ====================
const records = ref<AuditRecord[]>(MOCK_RECORDS);

// 筛选条件
const filterStatus = ref<string>('');        // 审核状态
const filterRuleType = ref<string>('');       // 规则类型
const filterDateStart = ref<string>('');     // 起始日期
const filterDateEnd = ref<string>('');       // 结束日期
const filterKeyword = ref<string>('');       // 搜索关键字

// 分页
const currentPage = ref(1);
const pageSize = ref(10);

// 审核弹窗
const dialogVisible = ref(false);
const currentRecord = ref<AuditRecord | null>(null);

// 企业信息折叠面板控制（空数组=折叠，['enterprise']=展开）
const enterpriseInfoExpanded = ref<string[]>([]);

// 人工审核表单
const auditForm = reactive({
  conclusion: '' as 'pass' | 'fail' | 'uncertain' | '',
  auditOpinion: '',
  defaultOpinion: '',
  auditor: '当前审核员',
});

const submitting = ref(false);

// ==================== 计算属性 ====================
const filteredRecords = computed(() => {
  return records.value.filter((item) => {
    // 审核状态筛选
    if (filterStatus.value && filterStatus.value !== '') {
      if (item.auditStatus !== filterStatus.value) return false;
    }

    // 规则类型筛选(命中规则中是否包含该类型)
    if (filterRuleType.value && filterRuleType.value !== '') {
      const hasType = item.hitRules.some((r) => r.ruleType === filterRuleType.value);
      if (!hasType) return false;
    }

    // 时间范围筛选
    if (filterDateStart.value) {
      if (item.applyTime < filterDateStart.value) return false;
    }
    if (filterDateEnd.value) {
      if (item.applyTime > filterDateEnd.value + ' 23:59:59') return false;
    }

    // 关键词搜索
    if (filterKeyword.value.trim()) {
      const kw = filterKeyword.value.trim().toLowerCase();
      const matchCompany = item.companyName.toLowerCase().includes(kw);
      const matchCreditCode = item.creditCode.toLowerCase().includes(kw);
      if (!matchCompany && !matchCreditCode) return false;
    }

    return true;
  });
});

const paginatedRecords = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredRecords.value.slice(start, end);
});

const totalCount = computed(() => filteredRecords.value.length);

// 统计数据
const statsPending = computed(() => records.value.filter((r) => r.auditStatus === 'pending').length);
const statsTodayNew = computed(() => {
  const today = '2026-07-21';
  return records.value.filter((r) => r.applyTime.startsWith(today) && r.auditStatus === 'pending').length;
});
const statsPassRate = computed(() => {
  const audited = records.value.filter((r) => r.auditStatus !== 'pending');
  if (audited.length === 0) return '0.0%';
  const passed = audited.filter((r) => r.auditStatus === 'approved').length;
  return ((passed / audited.length) * 100).toFixed(1) + '%';
});
const statsAvgTime = computed(() => {
  return '2.3小时';
});

// ==================== 方法 ====================
const handleSearch = () => {
  currentPage.value = 1;
};

const handleReset = () => {
  filterStatus.value = '';
  filterRuleType.value = '';
  filterDateStart.value = '';
  filterDateEnd.value = '';
  filterKeyword.value = '';
  currentPage.value = 1;
};

const openAuditDialog = (record: AuditRecord) => {
  currentRecord.value = record;
  auditForm.conclusion = '';
  auditForm.auditOpinion = '';
  // 根据引擎结果生成默认审核意见
  const engineLabel = record.engineResult === 'pass' ? '通过'
    : record.engineResult === 'fail' ? '不通过'
    : '不确定';
  auditForm.defaultOpinion = `建议：按引擎判定结果（${engineLabel}）处理。理由：${record.engineSummary}`;
  auditForm.auditor = '当前审核员';
  dialogVisible.value = true;
};

const handleSubmitAudit = () => {
  if (!currentRecord.value) return;
  if (!auditForm.conclusion) {
    ElMessage.warning('请选择审核结论');
    return;
  }
  if (auditForm.conclusion === 'fail' && !auditForm.auditOpinion.trim()) {
    ElMessage.warning('选择"不通过"时请填写审核意见');
    return;
  }

  submitting.value = true;
  setTimeout(() => {
    if (currentRecord.value) {
      if (auditForm.conclusion === 'pass') {
        currentRecord.value.auditStatus = 'approved';
        ElMessage.success('审核通过');
      } else if (auditForm.conclusion === 'fail') {
        currentRecord.value.auditStatus = 'rejected';
        ElMessage.success(`已驳回: ${auditForm.auditOpinion || '无意见'}`);
      } else {
        currentRecord.value.auditStatus = 'uncertain';
        ElMessage.info('已标记为不确定');
      }
    }
    submitting.value = false;
    dialogVisible.value = false;
  }, 500);
};

const handleTabOpinion = () => {
  if (!auditForm.auditOpinion.trim()) {
    auditForm.auditOpinion = auditForm.defaultOpinion;
  }
};

const handleRejectReaudit = () => {
  if (!currentRecord.value) return;
  currentRecord.value.auditStatus = 'pending';
  ElMessage.info('已驳回重新审核');
  dialogVisible.value = false;
};

const getRuleTypeTagType = (ruleType: RuleType): string => {
  const map: Record<string, string> = {
    '法定强制': 'danger',
    '规范性': 'primary',
    '统计异常': 'warning',
    '情报线索': '',
  };
  return map[ruleType] || 'info';
};

const getEngineResultTag = (result: string) => {
  const map: Record<string, { type: string; label: string }> = {
    pass: { type: 'success', label: '通过' },
    fail: { type: 'danger', label: '不通过' },
    uncertain: { type: 'warning', label: '不确定' },
  };
  return map[result] || { type: 'info', label: result };
};

const getAuditStatusInfo = (status: AuditStatus) => {
  const map: Record<string, { dot: string; label: string }> = {
    pending: { dot: 'danger', label: '待审核' },
    approved: { dot: 'success', label: '已审核' },
    rejected: { dot: 'danger', label: '已驳回' },
    uncertain: { dot: 'warning', label: '不确定' },
  };
  return map[status] || { dot: 'info', label: status };
};
</script>

<template>
  <div class="audit-workbench">
    <!-- 功能一：审核统计概览（顶部4个统计卡片） -->
    <div class="stats-row">
      <div class="stat-card stat-card--pending">
        <div class="stat-icon">📋</div>
        <div class="stat-info">
          <div class="stat-label">待审核总数</div>
          <div class="stat-value stat-value--danger">{{ statsPending }}</div>
        </div>
      </div>
      <div class="stat-card stat-card--today">
        <div class="stat-icon">🆕</div>
        <div class="stat-info">
          <div class="stat-label">今日新增待审核</div>
          <div class="stat-value stat-value--orange">{{ statsTodayNew }}</div>
        </div>
      </div>
      <div class="stat-card stat-card--rate">
        <div class="stat-icon">✅</div>
        <div class="stat-info">
          <div class="stat-label">审核通过率</div>
          <div class="stat-value stat-value--green">{{ statsPassRate }}</div>
        </div>
      </div>
      <div class="stat-card stat-card--time">
        <div class="stat-icon">⏱️</div>
        <div class="stat-info">
          <div class="stat-label">平均审核时长</div>
          <div class="stat-value stat-value--blue">{{ statsAvgTime }}</div>
        </div>
      </div>
    </div>

    <!-- 功能二：审核列表 -->
    <div class="audit-section">
      <!-- 2.1 筛选查询栏 -->
      <div class="filter-bar">
        <div class="filter-row">
          <div class="filter-item">
            <span class="filter-label">审核状态</span>
            <el-select
              v-model="filterStatus"
              placeholder="全部"
              clearable
              style="width: 130px"
              size="small"
            >
              <el-option label="全部" value="" />
              <el-option label="待审核" value="pending" />
              <el-option label="已通过" value="approved" />
              <el-option label="未通过" value="rejected" />
              <el-option label="不确定" value="uncertain" />
            </el-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">规则类型</span>
            <el-select
              v-model="filterRuleType"
              placeholder="全部"
              clearable
              style="width: 130px"
              size="small"
            >
              <el-option label="全部" value="" />
              <el-option label="法定强制" value="法定强制" />
              <el-option label="规范性" value="规范性" />
              <el-option label="统计异常" value="统计异常" />
              <el-option label="情报线索" value="情报线索" />
            </el-select>
          </div>
          <div class="filter-item">
            <span class="filter-label">起始日期</span>
            <el-date-picker
              v-model="filterDateStart"
              type="date"
              placeholder="起始日期"
              value-format="YYYY-MM-DD"
              style="width: 140px"
              size="small"
            />
          </div>
          <div class="filter-item">
            <span class="filter-label">结束日期</span>
            <el-date-picker
              v-model="filterDateEnd"
              type="date"
              placeholder="结束日期"
              value-format="YYYY-MM-DD"
              style="width: 140px"
              size="small"
            />
          </div>
          <div class="filter-item filter-item--grow">
            <el-input
              v-model="filterKeyword"
              placeholder="搜索企业名称或统一社会信用代码"
              clearable
              :prefix-icon="Search"
              size="small"
            />
          </div>
          <div class="filter-actions">
            <el-button type="primary" :icon="Search" size="small" @click="handleSearch">查询</el-button>
            <el-button :icon="Refresh" size="small" @click="handleReset">重置</el-button>
          </div>
        </div>
      </div>

      <!-- 2.2 审核列表表格 -->
      <div class="audit-table-wrapper">
        <el-table
          :data="paginatedRecords"
          border
          stripe
          style="width: 100%"
          highlight-current-row
          size="small"
          :header-cell-style="{ background: '#f5f7fa', color: '#303133' }"
        >
          <el-table-column prop="applicationId" label="申请编号" width="180" fixed />
          <el-table-column prop="companyName" label="企业名称" min-width="160" show-overflow-tooltip />
          <el-table-column prop="creditCode" label="统一社会信用代码" width="150" show-overflow-tooltip />
          <el-table-column prop="applyType" label="申请类型" width="90" align="center">
            <template #default="{ row }">
              <el-tag :type="row.applyType === '注销' ? 'danger' : row.applyType === '变更' ? 'warning' : 'success'" size="small" effect="plain">
                {{ row.applyType }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="province" label="所属省份" width="100" align="center" />
          <el-table-column label="命中规则" min-width="200">
            <template #default="{ row }">
              <div class="hit-rules-cell">
                <template v-for="(rule, idx) in row.hitRules.slice(0, 2)" :key="idx">
                  <el-tag
                    :type="getRuleTypeTagType(rule.ruleType) as any"
                    size="small"
                    class="rule-tag"
                  >
                    {{ rule.ruleName }}
                  </el-tag>
                </template>
                <el-tag v-if="row.hitRules.length > 2" size="small" type="info">
                  +{{ row.hitRules.length - 2 }}
                </el-tag>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="引擎判定结果" width="110" align="center">
            <template #default="{ row }">
              <el-tag
                :type="getEngineResultTag(row.engineResult).type as any"
                size="small"
                effect="dark"
                class="engine-result-tag"
              >
                {{ getEngineResultTag(row.engineResult).label }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="engineSummary" label="判定原因摘要" min-width="180" show-overflow-tooltip />
          <el-table-column prop="applyTime" label="申请时间" width="170" />
          <el-table-column label="审核状态" width="90" align="center">
            <template #default="{ row }">
              <div class="audit-status-cell">
                <span
                  class="status-dot"
                  :class="`status-dot--${getAuditStatusInfo(row.auditStatus).dot}`"
                />
                <span>{{ getAuditStatusInfo(row.auditStatus).label }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="90" fixed="right" align="center">
            <template #default="{ row }">
              <el-button
                v-if="row.auditStatus === 'pending'"
                type="primary"
                size="small"
                @click="openAuditDialog(row)"
              >
                审核
              </el-button>
              <el-button
                v-else
                size="small"
                :icon="View"
                @click="openAuditDialog(row)"
              >
                查看
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="currentPage"
            :page-size="pageSize"
            layout="total, prev, pager, next"
            :total="totalCount"
            small
          />
        </div>
      </div>
    </div>

    <!-- 功能三：审核详情弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="`审核详情 - ${currentRecord?.applicationId || ''}`"
      width="900px"
      top="5vh"
      :close-on-click-modal="false"
      :close-on-press-escape="true"
      draggable
      class="audit-dialog"
    >
      <template v-if="currentRecord">
        <!-- 3.1 申请信息区 - 企业基本信息（可折叠） -->
        <div class="dialog-section">
          <el-collapse v-model="enterpriseInfoExpanded" class="enterprise-collapse">
            <el-collapse-item :title="`📋 ${currentRecord.companyName}`" name="enterprise">
              <el-descriptions :column="3" border size="small" class="info-descriptions">
                <el-descriptions-item label="企业名称" :span="2">{{ currentRecord.companyName }}</el-descriptions-item>
                <el-descriptions-item label="统一社会信用代码">{{ currentRecord.creditCode }}</el-descriptions-item>
                <el-descriptions-item label="企业类型" :span="2">{{ currentRecord.enterpriseType }}</el-descriptions-item>
                <el-descriptions-item label="注册资本">{{ currentRecord.registeredCapital }}</el-descriptions-item>
                <el-descriptions-item label="成立日期">{{ currentRecord.establishedDate || '-' }}</el-descriptions-item>
                <el-descriptions-item label="住所">{{ currentRecord.address }}</el-descriptions-item>
                <el-descriptions-item label="法定代表人">{{ currentRecord.legalRepresentative }}</el-descriptions-item>
                <el-descriptions-item label="申请类型">
                  <el-tag :type="currentRecord.applyType === '注销' ? 'danger' : currentRecord.applyType === '变更' ? 'warning' : 'success'" size="small">
                    {{ currentRecord.applyType }}
                  </el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="申请时间">{{ currentRecord.applyTime }}</el-descriptions-item>
                <el-descriptions-item label="申请人/代理人">{{ currentRecord.applicantName }}</el-descriptions-item>
                <el-descriptions-item label="联系方式">{{ currentRecord.applicantContact }}</el-descriptions-item>
              </el-descriptions>
            </el-collapse-item>
          </el-collapse>
        </div>

        <!-- 3.2 规则引擎判定详情区 -->
        <div class="dialog-section">
          <div class="section-title">⚙️ 规则引擎判定详情</div>
          <div class="rule-hit-list">
            <div
              v-for="(rule, idx) in currentRecord.hitRules"
              :key="idx"
              class="rule-hit-card"
              :class="{ 'rule-hit-card--fail': !rule.matched }"
            >
              <div class="rule-hit-header">
                <div class="rule-hit-name">
                  <el-tag :type="getRuleTypeTagType(rule.ruleType) as any" size="small" class="rule-type-tag">
                    {{ rule.ruleType }}
                  </el-tag>
                  <span class="rule-name-text">{{ rule.ruleName }}</span>
                </div>
                <el-tag
                  :type="rule.matched ? 'success' : 'danger'"
                  size="small"
                  effect="dark"
                >
                  {{ rule.matched ? '命中 ✓' : '未命中 ✗' }}
                </el-tag>
              </div>
              <div class="rule-hit-body">
                <div class="rule-hit-row">
                  <span class="row-label">法条锚点</span>
                  <span class="row-value">{{ rule.lawAnchor }}</span>
                </div>
                <div class="rule-hit-row">
                  <span class="row-label">判定逻辑</span>
                  <span class="row-value row-value--code">{{ rule.judgeLogic }}</span>
                </div>
                <div class="rule-hit-row rule-hit-row--compare">
                  <span class="row-label">数据对比</span>
                  <div class="compare-values">
                    <div class="compare-item">
                      <span class="compare-label">实际数据值</span>
                      <span class="compare-val compare-val--actual">{{ rule.actualValue }}</span>
                    </div>
                    <div class="compare-arrow">⇨</div>
                    <div class="compare-item">
                      <span class="compare-label">规则要求值</span>
                      <span class="compare-val compare-val--expected">{{ rule.expectedValue }}</span>
                    </div>
                  </div>
                </div>
                <div class="rule-hit-row">
                  <span class="row-label">证据链摘要</span>
                  <span class="row-value row-value--evidence">{{ rule.evidenceSummary }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 引擎最终结论 -->
          <div class="engine-conclusion">
            <div class="conclusion-label">规则引擎最终结论</div>
            <div class="conclusion-value">
              <el-tag
                :type="getEngineResultTag(currentRecord.engineResult).type as any"
                size="large"
                effect="dark"
              >
                {{ getEngineResultTag(currentRecord.engineResult).label }}
              </el-tag>
              <span class="conclusion-summary">{{ currentRecord.engineSummary }}</span>
            </div>
          </div>
        </div>

        <!-- 3.3 人工审核操作区 -->
        <div class="dialog-section">
          <div class="section-title">✋ 人工审核</div>
          <div class="audit-row">
            <!-- 审核结论按钮 -->
            <div class="audit-conclusion-col">
              <span class="audit-label">审核结论</span>
              <div class="conclusion-buttons">
                <el-button
                  :type="auditForm.conclusion === 'pass' ? 'success' : 'default'"
                  :class="{ 'conclusion-btn-active': auditForm.conclusion === 'pass' }"
                  size="large"
                  @click="auditForm.conclusion = 'pass'"
                >
                  ✅ 通过
                </el-button>
                <el-button
                  :type="auditForm.conclusion === 'fail' ? 'danger' : 'default'"
                  :class="{ 'conclusion-btn-active': auditForm.conclusion === 'fail' }"
                  size="large"
                  @click="auditForm.conclusion = 'fail'"
                >
                  ❌ 不通过
                </el-button>
                <el-button
                  :type="auditForm.conclusion === 'uncertain' ? 'warning' : 'default'"
                  :class="{ 'conclusion-btn-active': auditForm.conclusion === 'uncertain' }"
                  size="large"
                  @click="auditForm.conclusion = 'uncertain'"
                >
                  ❓ 不确定
                </el-button>
              </div>
            </div>

            <!-- 审核意见框 -->
            <div class="audit-opinion-col">
              <span class="audit-label">审核意见</span>
              <el-input
                v-model="auditForm.auditOpinion"
                type="textarea"
                :rows="3"
                :placeholder="auditForm.defaultOpinion"
                class="audit-opinion-input"
                @keydown.tab.prevent="handleTabOpinion"
              />
              <div class="opinion-hint">
                按 <kbd>Tab</kbd> 键引用默认意见
              </div>
            </div>
          </div>

          <div class="audit-field">
            <span class="audit-label">审核人</span>
            <el-input
              v-model="auditForm.auditor"
              style="width: 240px"
              placeholder="请输入审核人姓名"
            />
          </div>
        </div>
      </template>

      <!-- 弹窗底部按钮 -->
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleRejectReaudit">驳回重新审核</el-button>
          <el-button
            type="primary"
            :loading="submitting"
            @click="handleSubmitAudit"
          >
            提交审核
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.audit-workbench {
  height: 100%;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
  background: var(--el-bg-color-page);
}

// ==================== 统计卡片 ====================
.stats-row {
  display: flex;
  gap: 16px;
}

.stat-card {
  flex: 1;
  background: var(--el-bg-color);
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  transition: transform 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  &--pending { background: linear-gradient(135deg, #fff5f5 0%, #ffe0e0 100%); }
  &--today { background: linear-gradient(135deg, #fff7e6 0%, #ffe4b3 100%); }
  &--rate { background: linear-gradient(135deg, #f0fff4 0%, #c6f6d5 100%); }
  &--time { background: linear-gradient(135deg, #e8f4fd 0%, #b3d9f2 100%); }
}

.stat-icon {
  font-size: 32px;
  width: 56px;
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 12px;
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  margin-bottom: 4px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;

  &--danger { color: var(--el-color-danger); }
  &--orange { color: #e67e22; }
  &--green { color: var(--el-color-success); }
  &--blue { color: var(--el-color-primary); }
}

// ==================== 筛选栏 ====================
.audit-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
}

.filter-bar {
  background: var(--el-bg-color);
  padding: 16px;
  border-radius: 8px;
  border: 1px solid var(--el-border-color-light);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.filter-row {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 6px;

  &--grow {
    flex: 1;
    min-width: 200px;
  }
}

.filter-label {
  font-size: 13px;
  color: var(--el-text-color-secondary);
  white-space: nowrap;
}

.filter-actions {
  display: flex;
  gap: 8px;
}

// ==================== 表格 ====================
.audit-table-wrapper {
  flex: 1;
  background: var(--el-bg-color);
  border-radius: 8px;
  border: 1px solid var(--el-border-color-light);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.hit-rules-cell {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  align-items: center;

  .rule-tag {
    max-width: 90px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.engine-result-tag {
  font-weight: 600;
}

.audit-status-cell {
  display: flex;
  align-items: center;
  gap: 6px;
  justify-content: center;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;

  &--danger { background: var(--el-color-danger); }
  &--success { background: var(--el-color-success); }
  &--warning { background: var(--el-color-warning); }
  &--info { background: var(--el-text-color-secondary); }
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  padding: 12px 16px;
  border-top: 1px solid var(--el-border-color-light);
}

// ==================== 弹窗样式 ====================
.audit-dialog {
  :deep(.el-dialog__body) {
    padding: 20px 24px;
    max-height: 70vh;
    overflow-y: auto;
  }
}

.dialog-section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 2px solid var(--el-color-primary-light-5);
}

// ==================== 企业信息折叠面板 ====================
.enterprise-collapse {
  border: 1px solid var(--el-border-color-light);
  border-radius: 8px;
  overflow: hidden;

  :deep(.el-collapse-item__header) {
    font-size: 15px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    padding: 0 16px;
    height: 48px;
    border-bottom: none;
  }

  :deep(.el-collapse-item__content) {
    padding: 0 16px 16px;
    border-top: 1px solid var(--el-border-color-light);
  }
}

.info-descriptions {
  :deep(.el-descriptions__label) {
    font-weight: 600;
    color: var(--el-text-color-secondary);
    background: var(--el-bg-color-page);
  }
}

// ==================== 规则命中卡片 ====================
.rule-hit-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rule-hit-card {
  border: 1px solid var(--el-border-color-light);
  border-radius: 8px;
  overflow: hidden;
  transition: box-shadow 0.2s;

  &:hover {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  }

  &--fail {
    border-color: var(--el-color-danger-light-5);
    background: var(--el-color-danger-light-9);
  }
}

.rule-hit-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px;
  background: var(--el-bg-color-page);
  border-bottom: 1px solid var(--el-border-color-light);
}

.rule-hit-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rule-type-tag {
  flex-shrink: 0;
}

.rule-name-text {
  font-weight: 600;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.rule-hit-body {
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.rule-hit-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  font-size: 13px;

  &--compare {
    background: var(--el-bg-color-page);
    padding: 10px 12px;
    border-radius: 6px;
  }
}

.row-label {
  min-width: 70px;
  color: var(--el-text-color-secondary);
  font-weight: 500;
  flex-shrink: 0;
}

.row-value {
  color: var(--el-text-color-primary);
  line-height: 1.5;

  &--code {
    font-family: 'Courier New', monospace;
    background: var(--el-bg-color-page);
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 12px;
    color: var(--el-color-primary);
  }

  &--evidence {
    color: var(--el-text-color-secondary);
    font-style: italic;
  }
}

.compare-values {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.compare-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.compare-label {
  font-size: 11px;
  color: var(--el-text-color-secondary);
}

.compare-val {
  font-size: 13px;
  font-weight: 500;
  padding: 2px 8px;
  border-radius: 4px;

  &--actual {
    color: var(--el-color-danger);
    background: var(--el-color-danger-light-9);
  }

  &--expected {
    color: var(--el-color-success);
    background: var(--el-color-success-light-9);
  }
}

.compare-arrow {
  font-size: 18px;
  color: var(--el-text-color-secondary);
}

// ==================== 引擎结论 ====================
.engine-conclusion {
  margin-top: 16px;
  padding: 16px;
  background: var(--el-bg-color-page);
  border-radius: 8px;
  border: 1px solid var(--el-border-color-light);
  display: flex;
  align-items: center;
  gap: 16px;
}

.conclusion-label {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  white-space: nowrap;
}

.conclusion-value {
  display: flex;
  align-items: center;
  gap: 12px;
}

.conclusion-summary {
  font-size: 13px;
  color: var(--el-text-color-regular);
}

// ==================== 人工审核区 ====================
.audit-row {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
}

.audit-conclusion-col {
  flex: 0 0 auto;
}

.audit-opinion-col {
  flex: 1;
  min-width: 0;
}

.audit-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  margin-bottom: 8px;
}

.conclusion-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.conclusion-btn-active {
  box-shadow: 0 0 0 2px currentColor;
  font-weight: 600;
}

.audit-opinion-input {
  :deep(.el-textarea__inner) {
    &::placeholder {
      color: var(--el-text-color-placeholder);
      font-style: italic;
    }
  }
}

.opinion-hint {
  margin-top: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);

  kbd {
    display: inline-block;
    padding: 1px 6px;
    font-size: 11px;
    font-family: 'Courier New', monospace;
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
    border: 1px solid var(--el-color-primary-light-5);
    border-radius: 3px;
    line-height: 1.4;
  }
}

.audit-field {
  margin-bottom: 16px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>