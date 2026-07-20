import { requestClient } from '#/api/request';

export interface LaunchPageRequest {
  id?: string;
  name?: string;
  status?: number;
  displayFlag?: number;
  startTime?: string;
  endTime?: string;
  launchPageUrl?: string;
}

export interface LaunchPageResponse {
  id: string;
  name: string;
  displayFlag: number;
  status: number;
  startTime: string;
  endTime: string;
  launchPageUrl: string;
  createTime: string;
  createUser: string;
}

export interface LaunchPageQueryResponse {
  screenshot: number;
  waterMark: number;
  imageList: {
    url: string;
    displayFlag: number;
    startTime: string;
    endTime: string;
  }[];
}

// 分页查询启动页
export async function pageLaunchPage(params: any) {
  return requestClient.post('/api/launchPage/page', params);
}

// 创建启动页
export async function createLaunchPage(data: LaunchPageRequest) {
  return requestClient.post('/api/launchPage/create', data);
}

// 更新启动页
export async function updateLaunchPage(data: LaunchPageRequest) {
  return requestClient.post('/api/launchPage/update', data);
}

// 删除启动页
export async function deleteLaunchPage(id: string) {
  return requestClient.post('/api/launchPage/delete', { id });
}

// 启用启动页
export async function enableLaunchPage(id: string) {
  return requestClient.post('/api/launchPage/enable', { id });
}

// 禁用启动页
export async function disableLaunchPage(id: string) {
  return requestClient.post('/api/launchPage/disable', { id });
}

// 查询启动页配置
export async function queryLaunchPage() {
  return requestClient.post('/api/launchPage/query');
}
