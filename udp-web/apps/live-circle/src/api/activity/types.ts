/**
 * 社区活动 V3.0 - 接口类型定义
 * 对接文档:第十四章「社区活动 V3.0」/api/admin/activity/**
 */

/** 活动发布状态:0=待发布 / 1=已发布 */
export type ActivityStatus = 0 | 1;

/** P 端活动列表查询参数 */
export interface ActivityPageParams {
  /** 活动标题,模糊匹配,可空 */
  title?: null | string;
  /** null=全部 / 0=待发布 / 1=已发布 */
  status?: null | ActivityStatus;
  /** 所属社区 ID,可空 */
  departmentId?: null | number | string;
  current?: number;
  size?: number;
}

/** P 端活动列表项 */
export interface ActivityPageItem {
  /** 活动 ID */
  id: number | string;
  /** 活动标题 */
  title: string;
  /** 所属社区 ID */
  departmentId: null | number | string;
  /** 所属社区名称 */
  departmentName: null | string;
  /** 活动地点 */
  address: null | string;
  /** 封面图 URL(FileHub 兑换后) */
  coverImageUrl: null | string;
  /** 开始时间 yyyy-MM-dd HH:mm:ss */
  startTime: null | string;
  /** 结束时间 yyyy-MM-dd HH:mm:ss */
  endTime: null | string;
  /** 发布状态:0=待发布 / 1=已发布 */
  status: ActivityStatus;
  /** 发布状态文案 */
  statusText: null | string;
  /** 发布人昵称(P 端冗余字段,可能为空) */
  publishByName: null | string;
  /** 创建时间 */
  createTime: null | string;
}

/** P 端活动详情(全字段) */
export interface ActivityDetail extends ActivityPageItem {
  /** 富文本内容 HTML */
  content: null | string;
  /** 排序权重 */
  sortWeight: null | number;
  /** 发布时间(已发布时回填) */
  publishTime: null | string;
}

/** 详情查询参数 */
export interface ActivityIdParams {
  id: number | string;
}

/** 活动新增/编辑保存参数(字段对齐接口 /create、/update) */
export interface ActivitySaveParams {
  /** 活动 ID(update 必填,create 不传) */
  id?: number | string;
  /** 活动标题(≤30 字符) */
  title: string;
  /** 所属社区 ID */
  departmentId: number | string;
  /** 所属社区名称 */
  departmentName: string;
  /** 活动地点(图片未展示,默认空串) */
  address?: string;
  /** 封面图 annex_num(可空) */
  coverAnnexNum?: null | string;
  /** 活动内容(富文本 HTML) */
  content: string;
  /** 开始时间 yyyy-MM-dd HH:mm:ss */
  startTime: string;
  /** 结束时间 yyyy-MM-dd HH:mm:ss */
  endTime: string;
  /** 排序权重(默认 0) */
  sortWeight?: number;
}

/** 社区下拉选项 */
export interface DepartmentOption {
  departmentId: number | string;
  departmentName: string;
}
