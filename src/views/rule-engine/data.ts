/**
 * 规则引擎 - 数据定义、常量与模拟数据
 */

// ==================== 类型定义 ====================
export type ProvinceCode = string;

export type RuleCategory =
  | '实名与身份'
  | '出资与注册资本'
  | '名称'
  | '经营范围与许可'
  | '住所'
  | '变更与备案'
  | '退出与注销'
  | '效能与数据质量';

export type RuleType = '法定强制' | '规范性' | '统计异常' | '情报线索';

export type TriggerTime = '事前拦截' | '事中' | '事后回溯';

export type DisposalLevel = '硬阻断' | '人工复核' | '仅打标';

export type ModelType = 'NLP解析' | '规则匹配' | '智能推荐';

export interface RuleItem {
  id: number;
  ruleName: string;
  province: string[];
  provinceLabel: string;
  lawAnchor: string;
  judgeLogic: string;
  ruleType: RuleType;
  ruleCategory: RuleCategory;
  triggerTime: TriggerTime;
  disposalLevel: DisposalLevel;
  status: boolean; // true=启用, false=停用
  lawText: string;
}

export interface ParsedDocItem {
  id: number;
  lawAnchor: string;
  ruleName: string;
  province: string;
  logicSummary: string;
  suggestType: RuleType;
  confirmed: boolean;
}

export interface ModelConfig {
  id: number;
  modelName: string;
  modelType: ModelType;
  apiUrl: string;
  apiKey: string;
  timeout: number;
  params: string;
  status: boolean;
}

// ==================== 常量 ====================
export const PROVINCE_OPTIONS = [
  { label: '全国', value: '全国' },
  { label: '北京市', value: '北京市' },
  { label: '上海市', value: '上海市' },
  { label: '广东省', value: '广东省' },
  { label: '浙江省', value: '浙江省' },
  { label: '江苏省', value: '江苏省' },
  { label: '山东省', value: '山东省' },
  { label: '四川省', value: '四川省' },
  { label: '湖北省', value: '湖北省' },
  { label: '湖南省', value: '湖南省' },
  { label: '福建省', value: '福建省' },
];

export const RULE_CATEGORY_OPTIONS = [
  { label: '全部', value: '' },
  { label: '实名与身份', value: '实名与身份' },
  { label: '出资与注册资本', value: '出资与注册资本' },
  { label: '名称', value: '名称' },
  { label: '经营范围与许可', value: '经营范围与许可' },
  { label: '住所', value: '住所' },
  { label: '变更与备案', value: '变更与备案' },
  { label: '退出与注销', value: '退出与注销' },
  { label: '效能与数据质量', value: '效能与数据质量' },
];

export const RULE_TYPE_OPTIONS = [
  { label: '法定强制', value: '法定强制' },
  { label: '规范性', value: '规范性' },
  { label: '统计异常', value: '统计异常' },
  { label: '情报线索', value: '情报线索' },
];

export const TRIGGER_TIME_OPTIONS = [
  { label: '事前拦截', value: '事前拦截' },
  { label: '事中', value: '事中' },
  { label: '事后回溯', value: '事后回溯' },
];

export const DISPOSAL_LEVEL_OPTIONS = [
  { label: '硬阻断', value: '硬阻断' },
  { label: '人工复核', value: '人工复核' },
  { label: '仅打标', value: '仅打标' },
];

export const MODEL_TYPE_OPTIONS = [
  { label: 'NLP解析', value: 'NLP解析' },
  { label: '规则匹配', value: '规则匹配' },
  { label: '智能推荐', value: '智能推荐' },
];

export const STATUS_COLOR_MAP = {
  法定强制: 'danger',
  规范性: 'warning',
  统计异常: 'info',
  情报线索: '',
} as Record<string, string>;

// ==================== 模拟数据 ====================
export const MOCK_RULES: RuleItem[] = [
  {
    id: 1001,
    ruleName: '自然人股东身份核验',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《中华人民共和国市场主体登记管理条例》第十五条',
    judgeLogic: '若股东为自然人，则必须校验身份证号格式与实名状态',
    ruleType: '法定强制',
    ruleCategory: '实名与身份',
    triggerTime: '事前拦截',
    disposalLevel: '硬阻断',
    status: true,
    lawText: '第十五条 市场主体实行实名登记。申请人应当配合登记机关核验身份信息。',
  },
  {
    id: 1002,
    ruleName: '法人股东资格校验',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《中华人民共和国公司法》第二十三条',
    judgeLogic: '若股东为法人，需校验营业执照状态为"存续（在营）"',
    ruleType: '法定强制',
    ruleCategory: '实名与身份',
    triggerTime: '事前拦截',
    disposalLevel: '硬阻断',
    status: true,
    lawText: '第二十三条 设立有限责任公司，应当具备下列条件：……（二）有符合公司章程规定的全体股东认缴的出资额；……',
  },
  {
    id: 1003,
    ruleName: '注册资本最低限额',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《中华人民共和国公司法》第二十六条',
    judgeLogic: '有限责任公司注册资本≥3万元；一人有限公司≥10万元',
    ruleType: '法定强制',
    ruleCategory: '出资与注册资本',
    triggerTime: '事前拦截',
    disposalLevel: '硬阻断',
    status: true,
    lawText: '第二十六条 有限责任公司的注册资本为在公司登记机关登记的全体股东认缴的出资额。法律、行政法规以及国务院决定对有限责任公司注册资本实缴、注册资本最低限额另有规定的，从其规定。',
  },
  {
    id: 1004,
    ruleName: '企业名称禁用词检测',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《企业名称登记管理规定》第十一条',
    judgeLogic: '名称不得含"国家级""最高级""第一"等绝对化用语',
    ruleType: '法定强制',
    ruleCategory: '名称',
    triggerTime: '事前拦截',
    disposalLevel: '硬阻断',
    status: true,
    lawText: '第十一条 企业名称不得有下列情形：（一）使用或者变相使用国家名称、国旗、国徽……（二）含有虚假、夸大或者绝对化语言……',
  },
  {
    id: 1005,
    ruleName: '经营范围前置审批检查',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《中华人民共和国市场主体登记管理条例》第十四条',
    judgeLogic: '经营范围涉及前置许可项目的，须上传对应许可证件',
    ruleType: '法定强制',
    ruleCategory: '经营范围与许可',
    triggerTime: '事前拦截',
    disposalLevel: '硬阻断',
    status: true,
    lawText: '第十四条 市场主体登记事项包括……经营范围中属于在登记前依法须经批准的许可项目，应当先向有关部门提出申请。',
  },
  {
    id: 1006,
    ruleName: '住所使用证明核查',
    province: ['广东省'],
    provinceLabel: '广东省',
    lawAnchor: '《广东省商事登记条例》第二十条',
    judgeLogic: '住所地址须为行政区划内实际地址，上传租赁合同或产权证',
    ruleType: '法定强制',
    ruleCategory: '住所',
    triggerTime: '事前拦截',
    disposalLevel: '硬阻断',
    status: true,
    lawText: '第二十条 商事主体的住所应当为其主要办事机构所在地，申请人应当提交住所使用证明。',
  },
  {
    id: 1007,
    ruleName: '董事监事变更备案时限',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《中华人民共和国市场主体登记管理条例》第二十九条',
    judgeLogic: '董事监事变更应在决议作出后30日内申请变更登记',
    ruleType: '法定强制',
    ruleCategory: '变更与备案',
    triggerTime: '事后回溯',
    disposalLevel: '人工复核',
    status: true,
    lawText: '第二十九条 市场主体变更登记事项，应当自变更决议或者决定作出之日起三十日内向登记机关申请变更登记。',
  },
  {
    id: 1008,
    ruleName: '注销清算公告核查',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《中华人民共和国公司法》第一百八十五条',
    judgeLogic: '注销前须在国家企业信用信息公示系统公告清算组信息',
    ruleType: '法定强制',
    ruleCategory: '退出与注销',
    triggerTime: '事中',
    disposalLevel: '硬阻断',
    status: true,
    lawText: '第一百八十五条 清算组应当自成立之日起十日内通知债权人，并于六十日内在报纸上公告。',
  },
  {
    id: 1009,
    ruleName: '企业年报异常监测',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《企业信息公示暂行条例》第八条',
    judgeLogic: '企业应于每年1月1日至6月30日报送上一年度年度报告',
    ruleType: '规范性',
    ruleCategory: '效能与数据质量',
    triggerTime: '事后回溯',
    disposalLevel: '仅打标',
    status: true,
    lawText: '第八条 企业应当于每年1月1日至6月30日，通过企业信用信息公示系统向工商行政管理部门报送上一年度年度报告。',
  },
  {
    id: 1010,
    ruleName: '股东出资比例合规校验',
    province: ['北京市'],
    provinceLabel: '北京市',
    lawAnchor: '《北京市优化营商环境条例》第三十二条',
    judgeLogic: '同一自然人不得为两个以上有限责任公司50%以上控股股东（穿透）',
    ruleType: '规范性',
    ruleCategory: '出资与注册资本',
    triggerTime: '事前拦截',
    disposalLevel: '人工复核',
    status: true,
    lawText: '第三十二条 本市推行市场主体登记便利化改革，……加强对虚假登记、违规持股等行为的监测。',
  },
  {
    id: 1011,
    ruleName: '行业禁入人员筛查',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《中华人民共和国公司法》第一百四十六条',
    judgeLogic: '法定代表人/高管不得为破产清算未满3年/被吊销未满3年人员',
    ruleType: '法定强制',
    ruleCategory: '实名与身份',
    triggerTime: '事前拦截',
    disposalLevel: '硬阻断',
    status: true,
    lawText: '第一百四十六条 有下列情形之一的，不得担任公司的董事、监事、高级管理人员：（一）无民事行为能力或者限制民事行为能力；（二）因……被判处刑罚，执行期满未逾五年……',
  },
  {
    id: 1012,
    ruleName: '企业名称行政区划规范',
    province: ['上海市'],
    provinceLabel: '上海市',
    lawAnchor: '《上海市企业名称登记管理规定》第八条',
    judgeLogic: '名称中行政区划须使用"上海市"，不得缩写为"沪"',
    ruleType: '规范性',
    ruleCategory: '名称',
    triggerTime: '事前拦截',
    disposalLevel: '硬阻断',
    status: false,
    lawText: '第八条 企业名称中的行政区划应当使用本市行政区划名称，不得使用简称。',
  },
  {
    id: 1013,
    ruleName: '经营范围关键字合规',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《企业经营范围登记管理规定》第五条',
    judgeLogic: '经营范围用语须与《国民经济行业分类》标准术语一致',
    ruleType: '规范性',
    ruleCategory: '经营范围与许可',
    triggerTime: '事前拦截',
    disposalLevel: '人工复核',
    status: true,
    lawText: '第五条 经营范围应当参照《国民经济行业分类》标准，使用规范用语表述。',
  },
  {
    id: 1014,
    ruleName: '注册资本认缴制异常预警',
    province: ['浙江省'],
    provinceLabel: '浙江省',
    lawAnchor: '《浙江省保障"最多跑一次"改革规定》第二十条',
    judgeLogic: '注册资本认缴金额显著高于行业平均水平的，触发人工复核',
    ruleType: '统计异常',
    ruleCategory: '出资与注册资本',
    triggerTime: '事后回溯',
    disposalLevel: '仅打标',
    status: true,
    lawText: '第二十条 ……通过数据共享和业务协同，实现企业登记、变更、注销等事项的便捷办理。',
  },
  {
    id: 1015,
    ruleName: '同一地址重复登记预警',
    province: ['广东省'],
    provinceLabel: '广东省',
    lawAnchor: '《广东省商事登记条例》第三十五条',
    judgeLogic: '同一住所地址登记企业超过5家的，标记为异常聚集',
    ruleType: '统计异常',
    ruleCategory: '住所',
    triggerTime: '事后回溯',
    disposalLevel: '仅打标',
    status: true,
    lawText: '第三十五条 商事登记机关应当加强对商事主体住所（经营场所）的事中事后监管。',
  },
  {
    id: 1016,
    ruleName: '快速注销适用性检查',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《市场主体登记管理条例》第三十三条',
    judgeLogic: '无债权债务且未开展经营活动方可适用简易注销程序',
    ruleType: '规范性',
    ruleCategory: '退出与注销',
    triggerTime: '事前拦截',
    disposalLevel: '硬阻断',
    status: true,
    lawText: '第三十三条 市场主体未发生债权债务或者已将债权债务清偿完结……可以适用简易注销程序。',
  },
  {
    id: 1017,
    ruleName: '法定代表人任职资格校验',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《企业法人法定代表人登记管理规定》第四条',
    judgeLogic: '法定代表人须具有完全民事行为能力，未被列入失信名单',
    ruleType: '法定强制',
    ruleCategory: '实名与身份',
    triggerTime: '事前拦截',
    disposalLevel: '硬阻断',
    status: true,
    lawText: '第四条 有下列情形之一的，不得担任企业法定代表人……（八）有法律和国务院规定不得担任法定代表人的其他情形的。',
  },
  {
    id: 1018,
    ruleName: '连锁企业分支机构命名规范',
    province: ['江苏省'],
    provinceLabel: '江苏省',
    lawAnchor: '《江苏省企业名称登记管理规定》第十五条',
    judgeLogic: '连锁企业分支机构名称须含"××分公司/分店"字样',
    ruleType: '规范性',
    ruleCategory: '名称',
    triggerTime: '事前拦截',
    disposalLevel: '人工复核',
    status: false,
    lawText: '第十五条 企业设立分支机构的，企业名称应当冠以其所从属企业的名称，并标注"分公司"等字样。',
  },
  {
    id: 1019,
    ruleName: '股权出质登记检查',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《股权出质登记办法》第五条',
    judgeLogic: '申请股权出质登记的股权须未被冻结、未被质押',
    ruleType: '法定强制',
    ruleCategory: '变更与备案',
    triggerTime: '事前拦截',
    disposalLevel: '硬阻断',
    status: true,
    lawText: '第五条 申请股权出质登记，应当提交下列材料……（二）记载有出质人姓名（名称）及其出资额的有限责任公司股东名册……',
  },
  {
    id: 1020,
    ruleName: '数据质量完整性检查',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《市场监管数据管理办法》第二十条',
    judgeLogic: '登记数据必填项缺失率＞5%的，自动生成补正工单',
    ruleType: '统计异常',
    ruleCategory: '效能与数据质量',
    triggerTime: '事后回溯',
    disposalLevel: '仅打标',
    status: true,
    lawText: '第二十条 各级市场监管部门应当加强数据质量管控，确保数据的准确性、完整性和及时性。',
  },
  {
    id: 1021,
    ruleName: '实际控制人信息备案',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《中华人民共和国市场主体登记管理条例》第十八条',
    judgeLogic: '有限责任公司须备案实际控制人信息，未备案不予通过',
    ruleType: '法定强制',
    ruleCategory: '实名与身份',
    triggerTime: '事前拦截',
    disposalLevel: '硬阻断',
    status: true,
    lawText: '第十八条 市场主体登记申请人应当对提交材料的真实性、合法性和有效性负责。',
  },
  {
    id: 1022,
    ruleName: '注册资本认缴期限合规',
    province: ['山东省'],
    provinceLabel: '山东省',
    lawAnchor: '《山东省市场主体登记管理条例实施细则》第二十五条',
    judgeLogic: '认缴出资期限不得超过企业章程规定的经营期限',
    ruleType: '规范性',
    ruleCategory: '出资与注册资本',
    triggerTime: '事前拦截',
    disposalLevel: '人工复核',
    status: true,
    lawText: '第二十五条 申请人在申请设立登记时，应当提交全体股东签署的公司章程，章程应当载明股东的出资方式、出资额和出资时间。',
  },
  {
    id: 1023,
    ruleName: '驰名商标字样排查',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《商标法》第十四条',
    judgeLogic: '企业名称及经营范围中不得使用"驰名商标"字样',
    ruleType: '法定强制',
    ruleCategory: '名称',
    triggerTime: '事前拦截',
    disposalLevel: '硬阻断',
    status: true,
    lawText: '第十四条 生产、经营者不得将"驰名商标"字样用于商品、商品包装或者容器上，或者用于广告宣传。',
  },
  {
    id: 1024,
    ruleName: '外资企业行业准入负面清单',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《外商投资准入特别管理措施（负面清单）》',
    judgeLogic: '外资企业不得进入负面清单禁止类行业，限制类行业须审批',
    ruleType: '法定强制',
    ruleCategory: '经营范围与许可',
    triggerTime: '事前拦截',
    disposalLevel: '硬阻断',
    status: true,
    lawText: '外商投资准入负面清单规定禁止投资的领域，外国投资者不得投资……',
  },
  {
    id: 1025,
    ruleName: '严重违法失信企业关联筛查',
    province: ['全国'],
    provinceLabel: '全国',
    lawAnchor: '《严重违法失信企业名单管理暂行办法》第十三条',
    judgeLogic: '申请企业的法定代表人/股东不得为严重违法失信企业关联人',
    ruleType: '法定强制',
    ruleCategory: '实名与身份',
    triggerTime: '事前拦截',
    disposalLevel: '硬阻断',
    status: true,
    lawText: '第十三条 列入严重违法失信企业名单的企业……其法定代表人、负责人……3年内不得担任其他企业的法定代表人、负责人。',
  },
];

export const MOCK_PARSED_DOCS: ParsedDocItem[] = [
  {
    id: 1,
    lawAnchor: '《企业名称登记管理规定》第十七条',
    ruleName: '名称近似判定',
    province: '全国',
    logicSummary: '企业名称与同一登记机关已登记名称近似的，不予核准',
    suggestType: '法定强制',
    confirmed: false,
  },
  {
    id: 2,
    lawAnchor: '《广东省商事登记条例》第四十二条',
    ruleName: '经营异常名录移出时限',
    province: '广东省',
    logicSummary: '被列入经营异常名录满3年仍未移出的，列入严重违法失信名单',
    suggestType: '法定强制',
    confirmed: false,
  },
  {
    id: 3,
    lawAnchor: '《公司法》第一百七十七条',
    ruleName: '减资公告程序检查',
    province: '全国',
    logicSummary: '减少注册资本须在报纸上公告，公告期不少于45日',
    suggestType: '法定强制',
    confirmed: false,
  },
  {
    id: 4,
    lawAnchor: '《区块链存证司法规定》第十条',
    ruleName: '电子证据区块链核验',
    province: '全国',
    logicSummary: '使用区块链存证的电子材料须核验哈希值一致性',
    suggestType: '规范性',
    confirmed: false,
  },
  {
    id: 5,
    lawAnchor: '《上海市优化营商环境条例》第五十条',
    ruleName: '一网通办材料复用',
    province: '上海市',
    logicSummary: '政府部门能通过共享获取的材料，不得要求申请人重复提交',
    suggestType: '规范性',
    confirmed: false,
  },
];

export const MOCK_MODELS: ModelConfig[] = [
  {
    id: 1,
    modelName: '法条NLP解析模型',
    modelType: 'NLP解析',
    apiUrl: 'https://api.example.com/v1/nlp/parse',
    apiKey: 'sk-nlp-*******a1b2',
    timeout: 30,
    params: '{"temperature": 0.1, "max_tokens": 2048}',
    status: true,
  },
  {
    id: 2,
    modelName: '规则匹配引擎v2',
    modelType: '规则匹配',
    apiUrl: 'https://api.example.com/v1/rule/match',
    apiKey: 'sk-rule-*******c3d4',
    timeout: 15,
    params: '{"temperature": 0.0, "batch_size": 100}',
    status: true,
  },
  {
    id: 3,
    modelName: '智能推荐分析模型',
    modelType: '智能推荐',
    apiUrl: 'https://api.example.com/v1/recommend',
    apiKey: 'sk-rec-*******e5f6',
    timeout: 60,
    params: '{"temperature": 0.2, "top_k": 10}',
    status: false,
  },
];

// ==================== 工具函数 ====================
let nextRuleId = 1100;
export const generateRuleId = (): number => nextRuleId++;