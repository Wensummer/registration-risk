import { requestClient } from '#/api/request';

/**
 * 系统监控信息接口
 */
export interface ServiceMonitor {
  /** 监控数据ID */
  id?: string;
  /** CPU使用率(%) */
  cpuUsageRate?: number;
  /** 内存使用率(%) */
  memoryUsageRate?: number;
  /** JVM使用率(%) */
  jvmUsageRate?: number;
  /** CPU空闲容量 */
  cpuFreeCapacity?: number;
  /** 内存空闲容量(GB) */
  memoryFreeCapacity?: number;
  /** JVM空闲容量(GB) */
  jvmFreeCapacity?: number;
  /** 磁盘类型 */
  diskType?: string;
  /** 磁盘总容量(GB) */
  diskTotalCapacity?: number;
  /** 磁盘空闲容量(GB) */
  diskFreeCapacity?: number;
  /** 磁盘使用容量(GB) */
  diskUsedCapacity?: number;
  /** 磁盘使用率(%) */
  diskUsageRate?: number;
  /** 主机名称 */
  hostName?: string;
  /** 主机IP */
  hostIp?: string;
  /** 主机类型 */
  hostType?: string;
  /** 显卡类型 */
  graphicsCardType?: string;
  /** 所在路径 */
  currentPaths?: string;
  /** 实例ID（微服务场景下使用） */
  instanceId?: string;
  /** 创建人 */
  createUser?: number;
  /** 创建时间 */
  createTime?: Date;
  /** 更新人 */
  updateUser?: number;
  /** 更新时间 */
  updateTime?: Date;
  /** 删除标识 */
  delFlag?: number;
  /** 租户ID */
  tenantId?: number;
}

/**
 * 获取系统监控列表参数
 */
export interface ServiceMonitorListParams {
  startTime?: string;
  endTime?: string;
  instanceId?: string;
}

/**
 * 获取系统监控列表
 */
export const getServiceMonitorList = (
  params?: ServiceMonitorListParams,
): Promise<ServiceMonitor[]> => {
  return requestClient.post<ServiceMonitor[]>(
    '/api/monitor/list',
    params || null,
  );
};

/**
 * 获取系统环境信息
 */
export const getEnvironment = () => {
  return requestClient.post(`/api/system/environment`);
};
