// 菜单相关接口
export type MenuCreateParams = {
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
};

export type Menu = MenuCreateParams & {
  children?: Menu[];
  createTime?: string;
  createUser?: string;
  hasChildren?: boolean;
  id: string;
  stopUse: number;
  tenantId: string;
  updateTime?: string;
  updateUser?: string;
};

export type MenuFilterParams = {
  applicationId: string;
  id?: string;
  menuStyle?: number; // 菜单样式：0-Web菜单，1-App菜单
  menuType?: number;
  parentId?: string;
  searchKeyword?: string; // 菜单名称或标签的组合查询关键字
  stopUse?: number;
  visual?: number;
};

export interface MenuResponse {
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
  children?: MenuResponse[];
  hasChildren?: boolean;
  labels?: LabelResponse[];
}

export interface LabelResponse {
  id: string;
  labelName: string;
  labelDescription?: string;
}

export interface MenuLabelResponse {
  id: string;
  labelName: string;
  labelDescription?: string;
  createUser?: string;
  createTime?: string;
}

export interface MenuLabelCreateRequest {
  labelName: string;
  labelDescription?: string;
  labelStyle?: number; // 标签样式：0-Web菜单，1-App菜单
}

export interface MenuLabelUpdateRequest {
  id: string;
  labelName: string;
  labelDescription?: string;
  labelStyle?: number; // 标签样式：0-Web菜单，1-App菜单
}

export interface MenuLabelQueryRequest {
  labelName?: string;
  labelStyle?: number; // 标签样式：0-Web菜单，1-App菜单
}

export interface MenuLabelRequest {
  menuId: string;
  labelIds: string[];
}
