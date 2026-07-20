/**
 * 地图配置管理
 * 用于统一管理地图相关的配置信息
 */

// 高德地图 key
export const mapConfig = {
  // 从环境变量读取API key，如果不存在则使用默认值
  key: import.meta.env.VITE_APP_AMAPAPIKEY || '747a499f6fa57428208d62adb26ad836',
  securityJsCode: import.meta.env.VITE_APP_AMAPSECURITYJSCODE || 'd0cb7332b63b32469e87ad76d129ae2c',
  // 高德地图 API 地址
  restApiUrl: 'http://shzlbcp.devops.com/restapi',
};

export default mapConfig;
