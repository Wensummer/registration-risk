/**
 * 通用工具函数 Hook
 */

/**
 * 生成指定长度的随机数字字符串
 * @param n 随机数的位数
 * @returns 随机数字字符串
 */
export const rndNum = (n: number): string => {
  let rnd = '';
  for (let i = 0; i < n; i++) {
    rnd += Math.floor(Math.random() * 10);
  }
  return rnd;
};

/**
 * 生成附件编号
 * 格式: 10位随机数 + 时间戳 + 后缀
 * @param suffix 后缀，默认为空
 * @returns 附件编号
 */
export const generateAnnexNum = (suffix = ''): string => {
  return rndNum(10) + new Date().getTime() + suffix;
};
