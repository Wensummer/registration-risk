export interface PersonalCenterUserInfo {
  id?: number;
  name?: string;
  gender?: number;
  mobile?: string;
  idnum?: string;
  addr?: string;
  emergencyPerson?: string;
  emergencyCall?: string;
  remark?: string;
  sort?: number;
  createUser?: number;
  createTime?: string;
  delFlag?: boolean;
  avatar?: string;
}

// 类型定义
export interface CurrentAccountInfo {
  id?: number;
  loginCode?: string;
  nickname?: string;
  userId?: number;
  tenantId?: number;
  departmentId?: number;
  postId?: number;
  email?: null | string;
  description?: null | string;
  sort?: number;
  status?: number;
  workNum?: null | string;
  telephone?: null | string;
  createUser?: number;
  createTime?: string;
  delFlag?: number;
  type?: number;
  bindStatus?: null | number;
  subPositions?: any;
}
