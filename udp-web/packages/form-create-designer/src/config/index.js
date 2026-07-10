/* [DISABLED] 组件配置导入 - 暂时不需要
 原始组件 - 已全部注释，保留备用
import radio from './rule/radio';
import checkbox from './rule/checkbox';
import input from './rule/input';
import textarea from './rule/textarea';
import password from './rule/password';
import number from './rule/number';
import select from './rule/select';
import _switch from './rule/switch';
import slider from './rule/slider';
import time from './rule/time';
import timeRange from './rule/timeRange';
import date from './rule/date';
import dateRange from './rule/dateRange';
import rate from './rule/rate';
import color from './rule/color';
import row from './rule/row';
import col from './rule/col';
import tabPane from './rule/tabPane';
import divider from './rule/divider';
import cascader from './rule/cascader';
import upload from './rule/upload';
import transfer from './rule/transfer';
import tree from './rule/tree';
import alert from './rule/alert';
import text from './rule/text';
import space from './rule/space';
import tabs from './rule/tabs';
import button from './rule/button';
import editor from './rule/editor';
import group from './rule/group';
import subForm from './rule/subForm';
import card from './rule/card';
import collapse from './rule/collapse';
import collapseItem from './rule/collapseItem';
import treeSelect from './rule/treeSelect';
import tag from './rule/tag';
import html from './rule/html';
import table from './rule/table';
import tableForm from './rule/tableForm';
import tableFormColumn from './rule/tableFormColumn';
import image from './rule/image';
import signaturePad from './rule/signaturePad';
import title from './rule/title';
*/

// ============================================
// 需求组件导入（按需求保留）
// ============================================
// 基础表单组件
import input from './customRule/input';
import textarea from './customRule/textarea';
import number from './customRule/number';
import radio from './customRule/radio';
import checkbox from './customRule/checkbox';
import select from './customRule/select';
import date from './customRule/date';
import time from './customRule/time';
import _switch from './customRule/switch';
import upload from './customRule/upload';
import cascader from './customRule/cascader';
import checkCascader from './customRule/checkCascader';
import personList from './customRule/personList';

// 🆕 新增基础组件
import password from './customRule/password';
import rate from './customRule/rate';
import color from './customRule/color';
import slider from './customRule/slider';
import dateRange from './customRule/dateRange';
import timeRange from './customRule/timeRange';
import transfer from './customRule/transfer';
import tree from './customRule/tree';
import treeSelect from './customRule/treeSelect';

// 辅助组件
import text from './customRule/text';
import editor from './customRule/editor';
import title from './customRule/title';
import divider from './customRule/divider';
import image from './customRule/image';
import button from './customRule/button';

// 🆕 新增辅助组件
import alert from './customRule/alert';
import html from './customRule/html';
import tag from './customRule/tag';

// 布局组件
import row from './customRule/row';
import col from './customRule/col';
import table from './customRule/table';

// 🆕 新增布局组件
import tabs from './customRule/tabs';
import tabPane from './customRule/tabPane';
import collapse from './customRule/collapse';
import collapseItem from './customRule/collapseItem';
import card from './customRule/card';
import group from './customRule/group';
import space from './customRule/space';

// 🆕 特殊组件
import subForm from './customRule/subForm';
import tableForm from './customRule/tableForm';
import tableFormColumn from './customRule/tableFormColumn';
import signaturePad from './customRule/signaturePad';

const ruleList = [
  // ========== 基础组件 ==========
  input, // 输入框
  textarea, // 多行文本
  number, // 数字组件
  radio, // 单选按钮
  checkbox, // 复选按钮
  select, // 下拉选择（支持多选模式）
  date, // 日期选择器（支持日期时间选择，通过type='datetime'配置）
  time, // 时间选择器
  _switch, // 开关
  upload, // 附件上传
  cascader, // 级联选择器（支持多选模式，通过props.multiple配置）
  checkCascader, // 多选级联选择器（支持多选模式，通过props.multiple配置）
  personList, // 人员列表
  password, // 密码输入框
  rate, // 评分
  color, // 颜色选择器
  slider, // 滑块
  dateRange, // 日期区间
  timeRange, // 时间区间
  transfer, // 穿梭框
  tree, // 树形控件
  treeSelect, // 树形选择器
  editor, // 富文本
  signaturePad, // 手写签名

  // ========== 子表单组件 ==========
  subForm, // 子表单
  group, // 分组
  tableForm, // 表格表单
  tableFormColumn, // 表格表单列

  // ========== 辅助组件 ==========
  alert, // 提示
  button, // 按钮
  text, // 文字
  title, // 标题
  html, // HTML
  divider, // 分割线
  tag, // 标签
  image, // 图片

  // ========== 布局组件 ==========
  row, // 栅格布局-行
  col, // 栅格布局-列
  table, // 表格布局
  tabs, // 标签页
  tabPane, // 标签页面板
  space, // 间距
  card, // 卡片
  collapse, // 折叠面板
  collapseItem, // 折叠项
];

export default ruleList;

export function defaultDrag(rule) {
  return {
    icon: rule.field ? 'icon-input' : 'icon-cell',
    label: rule.field || rule.type,
    name: '_',
    mask: true,
    handleBtn: ['delete'],
    rule() {
      return rule;
    },
    props() {
      return [];
    },
  };
}
