import { requestClient as request } from '../request';

// 缓存查询参数
export interface CacheQueryParams {
  model: {
    pattern?: string; // 缓存key模糊匹配模式（支持通配符*和?）
    expireStartTime?: number; // 过期时间开始时间（时间戳）
    expireEndTime?: number; // 过期时间结束时间（时间戳）
    cacheType?: string; // 缓存类型：redis 或 caffeine
    instanceId?: string; // 微服务实例ID（仅在微服务环境下使用）
  };
  current: number;
  size: number;
}

// 缓存响应数据
export interface CacheItem {
  cacheKey: string; // 缓存key
  cacheValue: any; // 缓存值
  expireTime: number; // 过期时间（时间戳，-1表示永不过期）
  expireTimeStr: string; // 过期时间（年月日时分秒）
  ttl: number; // 剩余生存时间（秒，-1表示永不过期）
  ttlStr: string; // 剩余生存时间（格式化：天时分秒）
  dataSize: number; // 数据大小（字节）
  dataSizeFormatted: string; // 格式化的数据大小（带单位：B/KB/MB/GB）
}

// 缓存详情查询参数
export interface CacheDetailParams {
  cacheKey: string;
  cacheType?: string; // 缓存类型：redis 或 caffeine
  instanceId?: string; // 微服务实例ID（仅在微服务环境下使用）
}

// 缓存删除参数
export interface CacheDeleteParams {
  cacheKey: string; // 单个缓存key
  cacheType?: string; // 缓存类型：redis 或 caffeine
  instanceId?: string; // 微服务实例ID（仅在微服务环境下使用）
}

// 微服务实例信息
export interface ServiceInstance {
  instanceId: string; // 实例ID
  serviceName: string; // 服务名称
  host: string; // 主机地址
  port: number; // 端口号
  status: string; // 状态：UP/DOWN
  metadata?: Record<string, string>; // 元数据
}

// 系统环境信息
export interface SystemEnvironment {
  isMicroservice: boolean; // 是否为微服务环境
  registryType?: string; // 注册中心类型：nacos/eureka/consul等
}

// 获取缓存列表
export const getCacheList = (params: CacheQueryParams) => {
  return request.post('/api/cache/page', params);
};

// 获取缓存详情
export const getCacheDetail = (params: CacheDetailParams) => {
  return request.post('/api/cache/detail', params);
};

// 删除单个缓存
export const deleteCache = (params: CacheDeleteParams) => {
  return request.post('/api/cache/delete', params);
};

// 清空所有缓存
export const clearAllCache = (cacheType?: string, instanceId?: string) => {
  return request.post<string>('/api/cache/clearAll', { cacheType, instanceId });
};

// 获取系统环境信息
export const getSystemEnvironment = () => {
  return request.post<SystemEnvironment>('/api/system/environment');
};

// 获取微服务实例列表
export const getServiceInstances = () => {
  return request.post<ServiceInstance[]>('/api/system/instances');
};
