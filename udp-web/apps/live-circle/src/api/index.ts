import { requestClient } from './request';

// 下载模板
export const downloadTemplate = (fileName: string) => {
  return requestClient.download(
    `/api/common/download/file?fileName=${fileName}&source=local`,
    {
      responseReturn: 'body',
    },
  );
};

/** *********table列设置*/

export interface ColumnConfigType {
  /**
   * id
   */
  id?: string;

  /**
   * 账号id
   */
  accountId?: string;

  /**
   * 模块中的表格字段汇总
   */
  accountGrid?: string;

  /**
   * 类型
   */
  type?: string;

  /**
   * 模块中的表格字段汇总json数组格式
   */
  accountGridArr?: {
    hidden: boolean;
    prop: string;
    sort: number;
  }[];
}

/**
 * 获取表格列
 * @param type 表格类型
 * @returns 表格列
 */
export const getTableColumns = (type: string): Promise<ColumnConfigType> => {
  return requestClient.post(`/api/accountTableColumn/list`, { type });
};

export const saveTableColumns = (
  data: ColumnConfigType,
): Promise<{ id: string }> => {
  return requestClient.post(`/api/accountTableColumn/update`, data);
};
