import { requestClient } from '#/api/request';

// 基础字典
export interface dicListParams {
  model: {
    searchCondition?: string;
  };
  current: number;
  size: number;
}

export interface baseDicFormData {
  id?: string;
  dicName: string;
  dicCode: string;
  dicSort: number;
  dicDescription: string;
}

export interface MenuActiveConfig {
  menuLevel: number;
  textColor: string;
  backgroundColor: string;
}

export interface baseConfigFormData {
  id?: string;
  porLogoUrl?: string;
  porProjectName?: string;
  porVersion?: string;
  waterMarkStatus?: string;
  waterMarkText?: string;
  waterMarkTextColor?: string;
  waterMarkTextSize?: string;
  avatar?: string;
  topAvatar?: string;
  mobileVersion?: string;
  porTextColor?: string;
  porTextFontFormat?: string;
  porTextFontSize?: number | string;
  topBackgroundImage?: string;
  topBackgroundPosition?: string;
  topBackgroundType?: string;
  topMenuActiveTextColor?: string;
  topMenuTextColor?: string;
  topMenuTextFontFormat?: string;
  sideMenuTextColor?: string;
  sideMenuTextFontFormat?: string;
  sideMenuBackgroundColor?: string;
  sideMenuActiveTextColor?: string;
  sideMenuActiveBgColor?: string;
  menuActiveStyleList?: MenuActiveConfig[];
}

export const list = (params: { configType?: string }) => {
  return requestClient.post('/api/custom/sys/config/list', params);
};

export const saveBatch = (params: []) => {
  return requestClient.post('/api/sys/config/saveBatch', params);
};

export const baseList = (params: { tenantId: null | string }) => {
  return requestClient.post('/api/configure/portal/list', params);
};

export const updateBaseConfig = (params: baseConfigFormData) => {
  return requestClient.post('/api/configure/portal/update', params);
};

// fjl modify
export const listByKey = (params: {
  configKey?: string;
  configStatus?: string;
  configType?: string;
  tenantId?: null | string;
}) => {
  return requestClient.post('/api/sys/config/list', params, {
    responseReturn: 'body',
  } as any);
};
