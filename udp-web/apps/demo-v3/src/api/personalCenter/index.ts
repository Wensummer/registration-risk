import { requestClientUdpAdmin } from '../request';

// 用户基础信息查询
export const getCurrentUser = () => {
  return requestClientUdpAdmin.post('/api/user/current/get');
};

// 账号信息获取
export const getCurrentAccount = () => {
  return requestClientUdpAdmin.post('/api/account/current/get');
};
