import { requestClient, requestYygl } from '../request';

// 用户基础信息查询
export const getCurrentUser = () => {
  return requestClient.post('/api/user/current/get');
};

// 账号信息获取
export const getCurrentAccount = () => {
  return requestClient.post('/api/account/current/get');
};

// 获取当前用户详情（运营平台） fjl modify
export const getCurrentUserDetail = () => {
  return requestYygl.get('/api/system/cscpCurrentUserDetails', {
    responseReturn: 'body',
  } as any);
};
