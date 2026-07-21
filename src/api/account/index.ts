import type { MenuResponse } from './types';

import { localMenus } from '#/router/local-menus';
import { getWujieMenus } from '#/utils/wujieHelper';

/**
 * 获取当前子应用菜单。
 * 接入主应用时使用 Wujie 下发菜单；本地开发时使用本地菜单。
 */
export async function getAllMenusApi(
  _applicationId: string = '1',
): Promise<MenuResponse[]> {
  const menus = getWujieMenus();
  if (menus) {
    return menus;
  }

  return import.meta.env.DEV ? localMenus : [];
}
