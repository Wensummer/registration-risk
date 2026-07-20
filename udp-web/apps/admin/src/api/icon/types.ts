

/****** 图标库 ***************************/
export interface HxIconLib {
  id?: string;
  libCode: string;
  typeId?: string;
  libName: string;
  libType?: string;
  libDesc?: string;
  width?: number;
  height?: number;
  createUser?: string;
  createTime?: string;
  updateUser?: string;
  updateTime?: string;
  tenantId?: string;
}


/****** 图标 ***************************/
export interface HxIcon {
  id?: string;
  iconifyName: string;
  body: string;
  svg?: any;
  libCode: string;
  typeId: string;
  createUser?: string;
  createTime?: string;
  updateUser?: string;
  updateTime?: string;
  iconifyJson?: HxIconifyJson;
  overFlag?: number; // 0-不覆盖，1-覆盖
  iconifyNames?: string[];
  ids?: string[];
}

export interface HxIconifyJson {
  prefix: string;
  icons: Record<string, HxIconifyJsonIcon>;
  lastModified?: number;
  width?: number;
  height?: number;
}

export interface HxIconifyJsonIcon {
  body: string;
}

/****** 图标类型 ***************************/
export interface HxIconType {
  id?: string;
  typeName: string;
}

