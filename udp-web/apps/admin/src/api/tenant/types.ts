/**
 * 租户相关类型定义
 */

// 创建租户请求参数
export interface CreateTenantParams {
  tenantName: string;
  code: string;
  permissionWeb: string[];
  permissionApp: string[]; // APP菜单权限
  adminId: string;
  status: number;
  name: string;
  ownerAccountName: string; // 所有者账号名称
}

// 更新租户请求参数
export interface UpdateTenantParams extends CreateTenantParams {
  id: string;
}

// 租户基础信息接口
export interface Tenant extends CreateTenantParams {
  adminsName?: string;
  permissionName?: string;
  createTime?: string;
}

// 租户分页查询参数
export interface TenantQueryParams {
  tenantName?: string;
  status?: number;
}

// 租户导出参数
export interface ExportTenantParams {
  queryCondition: TenantQueryParams;
  selectedFields: string[];
  fileName: string;
}

export interface TenantQueryOtherParams {
  tenantId: string;
  userId?: string;
}

// 租户菜单树节点
export interface MenuTreeNode {
  id: string;
  menuName: string;
  parentId: string;
  children?: MenuTreeNode[];
}

// 账号信息
export interface AccountInfo {
  userId: string;
  nickname: string;
  tenantId?: string;
}

// 用户信息
export interface UserInfo {
  id: string;
  name: string;
}

// 删除租户参数
export interface DeleteTenantParams {
  id: string;
}

// 批量删除租户参数
export interface DeleteBatchTenantParams {
  tenantIdList: string[];
}

// 启用/禁用租户参数
export interface ToggleTenantStatusParams {
  id: string;
}

// 获取租户菜单树参数
export interface GetTenantMenuTreeParams {
  menuStyle: number; // 0: Web菜单, 1: APP菜单
}

// 获取账号列表参数
export interface GetAccountListParams {
  tenantId: string;
  userId?: string;
}

// 获取用户列表参数
export interface GetUserListParams {
  tenantId: number;
}
