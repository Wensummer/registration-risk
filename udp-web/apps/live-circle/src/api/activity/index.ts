import type { HttpListResponse } from '@udp/request';

import type {
  ActivityDetail,
  ActivityIdParams,
  ActivityPageItem,
  ActivityPageParams,
  ActivitySaveParams,
  DepartmentOption,
} from './types';

import { requestClientYgYkzshq } from '../request';

/**
 * P 端 - 社区活动分页列表
 * POST /api/admin/activity/page
 */
export function getActivityPage(
  params: ActivityPageParams,
): Promise<HttpListResponse<ActivityPageItem>> {
  return requestClientYgYkzshq.post<HttpListResponse<ActivityPageItem>>(
    '/api/admin/activity/page',
    params,
  );
}

/**
 * P 端 - 活动详情(全字段)
 * POST /api/admin/activity/detail
 */
export function getActivityDetail(
  data: ActivityIdParams,
): Promise<ActivityDetail> {
  return requestClientYgYkzshq.post<ActivityDetail>(
    '/api/admin/activity/detail',
    data,
  );
}

/**
 * P 端 - 发布活动(CAS 0→1)
 * POST /api/admin/activity/publish
 */
export function publishActivity(data: ActivityIdParams): Promise<boolean> {
  return requestClientYgYkzshq.post<boolean>(
    '/api/admin/activity/publish',
    data,
  );
}

/**
 * P 端 - 下线活动(CAS 1→0)
 * POST /api/admin/activity/offline
 */
export function offlineActivity(data: ActivityIdParams): Promise<boolean> {
  return requestClientYgYkzshq.post<boolean>(
    '/api/admin/activity/offline',
    data,
  );
}

/**
 * P 端 - 删除活动(仅待发布可删,逻辑删除)
 * POST /api/admin/activity/delete
 */
export function deleteActivity(data: ActivityIdParams): Promise<boolean> {
  return requestClientYgYkzshq.post<boolean>(
    '/api/admin/activity/delete',
    data,
  );
}

/**
 * P 端 - 创建活动(默认 status=0 待发布)
 * POST /api/admin/activity/create
 */
export function createActivity(
  data: ActivitySaveParams,
): Promise<number | string> {
  return requestClientYgYkzshq.post<number | string>(
    '/api/admin/activity/create',
    data,
  );
}

/**
 * P 端 - 编辑活动(仅待发布可改)
 * POST /api/admin/activity/update
 */
export function updateActivity(data: ActivitySaveParams): Promise<boolean> {
  return requestClientYgYkzshq.post<boolean>(
    '/api/admin/activity/update',
    data,
  );
}

/**
 * 查询当前账号权限下的社区下拉选项
 * TODO: 接口待后端提供(图片提示「可选社区范围:本账号权限下的所有社区」)。
 *       届时改为 requestClientYgYkzshq.post(...) 返回 DepartmentOption[] 即可。
 */
export async function getDepartmentOptions(): Promise<DepartmentOption[]> {
  return [
    { departmentId: 100, departmentName: '朝阳社区' },
    { departmentId: 101, departmentName: '海淀社区' },
    { departmentId: 102, departmentName: '西城社区' },
  ];
}
