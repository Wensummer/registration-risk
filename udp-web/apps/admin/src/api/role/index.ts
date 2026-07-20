import { requestClient as request } from '../request';

// 角色
export interface RoleListParams {
  model?: {
    departId?: number;
    name?: string;
    roleStatus?: number;
    roleType?: number;
    nameCode?: string;
  };
  current?: number;
  size?: number;
}

// 角色管理导出参数
export interface ExportRoleParams {
  model?: {
    nameCode?: string;
    roleStatus?: number;
    roleType?: number;
    selectedFields: string[];
  };
  current?: number;
}

export interface RoleAppMenu {
  appId: string;
  menuIds: string[];
}

export interface RoleFormData {
  id?: string;
  name: string;
  roleCode: string;
  roleType: number;
  roleSort: number;
  roleStatus: number;
  menuIds?: Array<string>;
  departIds?: Array<string>;
  appMenus?: RoleAppMenu[];
  appAppMenus?: RoleAppMenu[];
}

export type RoleGroupBaseType = {
  /**
   * 绑定人员
   */
  bindPeoples?: string;
  /**
   * 选择所有角色 1：是  0：否
   */
  chooseAllRoles?: string;
  /**
   * DeleteFlag
   */
  deleteFlag?: number;
  /**
   * 首页路由配置
   */
  homepageRoute?: string;
  /**
   * Id
   */
  id?: string;
  /**
   * 角色组名
   */
  name?: string;
  /**
   * 自定义权限部门id
   */
  officeIds?: string[];
  /**
   * 规则ID
   */
  permissionId?: string;
  /**
   * 绑定角色id，多个用逗号隔开
   */
  roleIds?: string[];
  /**
   * 包含角色
   */
  roleNames?: string[];
  /**
   * 角色代码
   */
  viewCode?: string;
};

// 获取角色列表
export const getRoleList = (params: RoleListParams) => {
  return request.post('/api/role/page', params);
};

// 新增角色
export const addRole = (data: RoleFormData) => {
  return request.post('/api/role/create', data);
};

// 更新角色
export const updateRole = (data: RoleFormData) => {
  return request.post('/api/role/update', data);
};

// 更新角色状态请求参数
export interface UpdateRoleStatusRequest {
  id: string;
  roleStatus: number;
}

// 更新角色状态
export const updateRoleStatus = (data: UpdateRoleStatusRequest) => {
  return request.post('/api/role/update/status', data);
};

// 删除角色
export const deleteRole = (params: { id: string }) => {
  return request.post('/api/role/delete', params);
};

// 批量删除角色
export const deleteBatchRole = (params: any) => {
  return request.post('/api/role/deleteBatch', params);
};

// 组织树+角色成员查询参数
export interface QueryDepartUserRequest {
  roleId?: string;
  keyword?: string;
  parentId?: number | string;
}

// 角色成员绑定参数
export interface SaveAccountRoleRequest {
  roleId: string;
  userIds: string[];
}

// 组织树+角色成员（全量）
export const queryDepartUsers = (params: QueryDepartUserRequest) => {
  return request.post('/api/userDepart/list', params);
};

// 角色成员绑定
export const createAccountRole = (params: SaveAccountRoleRequest) => {
  return request.post('/api/accountRole/create', params);
};

// 已选择的成员
export const checkAccounts = (params: any) => {
  return request.post('/api/accountRole/list', params);
};

// 接口规则权限功能列表查询
export const queryPermissionButtons = (params: any) => {
  return request.post('/api/dataPermissionRule/queryPermissionButtons', params);
};

// 按钮权限查询功能数据权限、业务数据权限
export const queryPermissions = (params: any) => {
  return request.post('/api/dataPermissionRule/queryPermissions', params);
};

// 保存功能数据权限
export const saveFunctionPermission = (params: any) => {
  return request.post('/api/dataPermissionRule/create-function', params);
};

// 保存业务数据权限
export const saveBusinessPermission = (params: any) => {
  return request.post('/api/dataPermissionRule/create-business', params);
};

/**
 * 批量查询角色权限
 * @param roleIds 角色id列表
 * @returns 角色权限列表
 */
export const queryRolePermission = (roleIds: string[]) => {
  return request.post('/api/role/query/batch', { roleIds });
};

/**
 * 导出角色管理
 * @param params 导出参数
 * @param onProgress 下载进度回调函数（可选）
 * @returns Blob
 */
export const exportRole = (
  params: ExportRoleParams,
  onProgress?: (progress: number) => void
): Promise<Blob> => {
  return request.download<Blob>('/api/role/excel/export', params, {
    responseReturn: 'body',
    ...(onProgress && {
      onDownloadProgress: ({ progress }) => {
        if (progress !== undefined) {
          onProgress(progress);
        }
      }
    })
  });
};
