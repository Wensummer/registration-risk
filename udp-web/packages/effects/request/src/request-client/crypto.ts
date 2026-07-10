import { sm2 } from 'sm-crypto-v2';

// 开发环境记得更换公私钥
const publicKey =
  '046ff855e20b0e02214015e2791bbb012f8e4b1a53944b4b3c76f68ee8606a6cb5409087a8a41a372964e6772ca2ee40f0b8772f373d6c0bf159655a2f5c981de5';

const privateKey =
  '53f3c8765c8da4294b5043bdce2879cf1426f361b8a4b1f1627d95abfe8de22b';

// 数据加密 用于axios请求拦截器
export const encryptSm2 = (requestParams: any) => {
  if (!requestParams) return;
  return `04${sm2.doEncrypt(requestParams, publicKey, 1)}`;
};

// 数据解密 用于axios相应拦截器
export const decryptSm2 = (result: any) => {
  if (!result) return;
  return sm2.doDecrypt(result.slice(2), privateKey, 1, {
    output: 'string',
  });
};
