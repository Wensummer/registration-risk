// fjl modify
import { baseUrlComponent } from '#/api/request';

/**
 * 将通用配置同步到 localStorage
 */
export const syncConfigToStorage = (configList: any[]) => {
  const item = configList.find((item) => item.configKey === 'file.upload.url');
  if (item) {
    item.configValue = `${baseUrlComponent}${item.configValue}`;
  }

  localStorage.setItem('commonConfigList', JSON.stringify(configList));
};

/**
 * 2026年7月9日 fjl modify 从 localStorage 读取通用配置项
 * @param configKey 配置键
 */
export const getConfigByKey = (configKey: string) => {
  try {
    const list = JSON.parse(localStorage.getItem('commonConfigList') || '[]');
    return (list as any[]).find((item) => item.configKey === configKey);
  } catch {
    return undefined;
  }
};

/**
 * 2026年7月9日 fjl modify 判断配置项是否启用（configStatus === 1）
 */
export const isConfigEnabled = (configKey: string) => {
  return getConfigByKey(configKey)?.configStatus === 1;
};
