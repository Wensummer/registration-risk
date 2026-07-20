/**
 * 社区活动 - 页面 UI 选项与映射
 * 字段口径对齐 api/activity(接口文档第十四章)
 */
import type { ActivityStatus } from '#/api/activity/types';

/** 发布状态下拉选项(0=待发布 / 1=已发布) */
export const ACTIVITY_STATUS_OPTIONS = [
  { label: '待发布', value: 0 as ActivityStatus },
  { label: '已发布', value: 1 as ActivityStatus },
];

/** 发布状态文案与标签配色 */
export const ACTIVITY_STATUS_MAP: Record<
  ActivityStatus,
  { text: string; type: 'success' | 'warning' }
> = {
  0: { text: '待发布', type: 'warning' },
  1: { text: '已发布', type: 'success' },
};

/** 活动时间区间格式化:start ~ end,任一为空返回 '-' */
export const formatTimeRange = (
  start: null | string,
  end: null | string,
): string => {
  if (!start || !end) return '-';
  return `${start} ~ ${end}`;
};
