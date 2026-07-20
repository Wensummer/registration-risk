// 应用菜单相关接口类型定义

// 菜单创建参数
export type AppMenuCreateParams = {
  icon?: string;
  labels?: string[];
  menuName: string;
  menuStyle: number; // 菜单样式：0-Web菜单，1-App菜单
  menuType: number;
  orderBy: number;
  parentId?: string;
  permissionCode?: string;
  permissionType?: string;
  remarks?: string;
  target: string;
  url?: string;
  visual: number;
  applicationId: string | number; // 应用ID
  extendValues?: MenuExtendValueItem[]; // 扩展属性值
};

// 菜单对象
export type AppMenu = AppMenuCreateParams & {
  children?: AppMenu[];
  createTime?: string;
  createUser?: string;
  hasChildren?: boolean;
  id: string;
  stopUse: number;
  tenantId: string;
  updateTime?: string;
  updateUser?: string;
  applicationId: string | number; // 应用ID
  extendValues?: MenuExtendValueItem[]; // 扩展属性值
};

// 菜单查询参数
export type AppMenuFilterParams = {
  id?: string;
  menuStyle?: number; // 菜单样式：0-Web菜单，1-App菜单
  menuType?: number;
  parentId?: string;
  searchKeyword?: string; // 菜单名称或标签的组合查询关键字
  stopUse?: number;
  visual?: number;
  applicationId?: string | number; // 应用ID
};

// 菜单响应对象
export interface AppMenuResponse {
  id: string;
  menuName: string;
  icon?: string;
  url?: string;
  target?: string;
  parentId?: string;
  menuType: number;
  permissionCode?: string;
  permissionType?: string;
  orderBy: number;
  visual: number;
  remarks?: string;
  stopUse: number;
  parentIds?: string;
  createUser?: string;
  updateUser?: string;
  createTime?: string;
  updateTime?: string;
  children?: AppMenuResponse[];
  hasChildren?: boolean;
  labels?: LabelResponse[];
  applicationId: string | number; // 应用ID
}

// 标签响应对象
export interface LabelResponse {
  id: string;
  labelName: string;
  labelDescription?: string;
}

// 菜单标签响应对象
export interface MenuLabelResponse {
  id: string;
  labelName: string;
  labelDescription?: string;
  createUser?: string;
  createTime?: string;
}

// 菜单标签创建请求
export interface AppMenuLabelCreateRequest {
  labelName: string;
  labelDescription?: string;
  labelStyle?: number; // 标签样式：0-Web菜单，1-App菜单
  applicationId: string | number; // 应用ID
}

// 菜单标签更新请求
export interface AppMenuLabelUpdateRequest {
  id: string;
  labelName: string;
  labelDescription?: string;
  labelStyle?: number; // 标签样式：0-Web菜单，1-App菜单
  applicationId: string | number; // 应用ID
}

// 菜单标签查询请求
export interface AppMenuLabelQueryRequest {
  labelName?: string;
  labelStyle?: number; // 标签样式：0-Web菜单，1-App菜单
  applicationId?: string | number; // 应用ID
}

// 菜单标签请求
export interface MenuLabelRequest {
  menuId: string;
  labelIds: string[];
}

// ==================== 菜单扩展属性相关类型 ====================

/**
 * 菜单扩展属性值项
 */
export interface MenuExtendValueItem {
  fieldsId: string;
  fieldName: string;
  fieldValue: string;
  fieldOption?: string;
}

/**
 * 菜单扩展属性项（元数据）
 */
export interface MenuExtendItem {
  id: string;
  fieldName: string;
  fieldType: string;
  fieldOption?: string;
  isShow: number;
  createTime: string;
}

/**
 * 菜单扩展属性表单数据
 */
export interface MenuExtendFormData {
  id?: string;
  fieldName: string;
  fieldType: string;
  fieldOption?: string;
  isShow: number;
}

/**
 * 菜单扩展属性查询参数
 */
export interface MenuExtendQueryParams {
  applicationId?: string;
  menuStyle?: number;
  fieldName?: string;
  fieldType?: string;
}

/**
 * 菜单扩展属性值查询参数
 */
export interface MenuExtendValueQueryParams {
  dataId: string;
}
