import type { DicInfoType } from './types';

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
  dicAttr: string;
  dicDescription: string;
}

export const getBaseDicList = (params: dicListParams) => {
  return requestClient.post('/api/dic/base/page', params);
};

export const addBaseDic = (params: baseDicFormData) => {
  return requestClient.post('/api/dic/base/create', params);
};

export const updateBaseDic = (params: baseDicFormData) => {
  return requestClient.post('/api/dic/base/update', params);
};

export const deleteBaseDic = (id: string) => {
  return requestClient.post(`/api/dic/base/delete`, { id });
};

export const deleteBaseDicBatch = (ids: string[]) => {
  return requestClient.post(`/api/dic/base/deleteBatch`, { ids });
};

export const checkDicColumnApi = (params: baseDicFormData) => {
  return requestClient.post(`/api/dic/base/chekUnique`, params);
};

// 自定义字典
export interface customizeListParams {
  model: {
    searchCondition?: string;
  };
  current: number;
  size: number;
}

export interface customizeDicFormData {
  id?: string;
  dicName?: string;
  dicCode?: string;
  dicSort?: number;
  dicDescription?: string;
  cusDicName?: string;
  cusDicCode?: string;
  cusDicSort?: number;
  cusDicDescription?: string;
  cusDicClass: string;
  cusDicMethod: string;
}

export const getCustomizeDicList = (params: customizeListParams) => {
  return requestClient.post('/api/dic/customize/page', params);
};

export const addCustomizeDic = (params: customizeDicFormData) => {
  return requestClient.post('/api/dic/customize/create', params);
};

export const updateCustomizeDic = (params: customizeDicFormData) => {
  return requestClient.post('/api/dic/customize/update', params);
};

export const deleteCustomizeDic = (id: string) => {
  return requestClient.post(`/api/dic/customize/delete`, { id });
};

export const deleteCustomizeDicBatch = (ids: string[]) => {
  return requestClient.post(`/api/dic/customize/deleteBatch`, { ids });
};

export const checkClass = (params: { cusDicClass: string }) => {
  return requestClient.post(`/api/dic/customize/checkBean`, params);
};

export const checkMethod = (params: {
  cusDicClass: string;
  cusDicMethod: string;
}) => {
  return requestClient.post(`/api/dic/customize/checkMethod`, params);
};

// 树型字典
export interface treeListParams {
  model: {
    searchCondition?: string;
  };
  current: number;
  size: number;
}

export interface treeDicFormData {
  id?: string;
  dicName?: string;
  dicCode?: string;
  dicSort?: number;
  dicDescription?: string;
  treeDicName?: string;
  treeDicCode?: string;
  treeDicSort?: number;
  treeDicDescription?: string;
}

export const getTreeDicList = (params: treeListParams) => {
  return requestClient.post('/api/dic/tree/page', params);
};

export const addTreeDic = (params: treeDicFormData) => {
  return requestClient.post('/api/dic/tree/create', params);
};

export const updateTreeDic = (params: treeDicFormData) => {
  return requestClient.post('/api/dic/tree/update', params);
};

export const deleteTreeDic = (id: string) => {
  return requestClient.post(`/api/dic/tree/delete`, { id });
};

export const deleteTreeDicBatch = (ids: string[]) => {
  return requestClient.post(`/api/dic/tree/deleteBatch`, { ids });
};

// sql字典
export interface sqlListParams {
  model: {
    searchCondition?: string;
  };
  current: number;
  size: number;
}

export interface sqlItemParams {
  model: {
    id?: string;
    sqlDicItemCodeColumn?: string;
    sqlDicSelectSql?: string;
    sqlItemValueColumn?: string;
  };
  current: number;
  size: number;
}

export interface sqlItemSyncParams {
  id?: string;
  sqlDicSelectSql?: string;
  sqlItemValueColumn?: string;
  sqlDicItemCodeColumn?: string;
  sqlDicName: string;
  sqlDicCode: string;
  sqlDicDescription: string;
}

export interface sqlDicFormData {
  id?: string;
  dicName?: string;
  dicCode?: string;
  dicSort?: number;
  dicDescription?: string;
  sqlDicName?: string;
  sqlDicCode?: string;
  sqlDicDescription?: string;
  sqlDicSelectSql?: string;
  sqlItemValueColumn?: string;
  sqlDicItemCodeColumn?: string;
}

export const getSqlDicList = (params: sqlListParams) => {
  return requestClient.post('/api/dic/sql/page', params);
};

export const addSqlDic = (params: sqlDicFormData) => {
  return requestClient.post('/api/dic/sql/create', params);
};

export const updateSqlDic = (params: sqlDicFormData) => {
  return requestClient.post('/api/dic/sql/update', params);
};

export const deleteSqlDic = (id: string) => {
  return requestClient.post(`/api/dic/sql/delete`, { id });
};

export const deleteSqlDicBatch = (ids: string[]) => {
  return requestClient.post(`/api/dic/sql/deleteBatch`, { ids });
};

export const getSqlDicResultListApi = (params: sqlItemParams) => {
  return requestClient.post('/api/dic/sql/sqlDicResult', params);
};

export const syncSqlDic = (params: sqlItemSyncParams) => {
  return requestClient.post('/api/dic/sql/syncSqlDic', params);
};

// 字典项配置
export interface itemListParams {
  model: {
    dicId?: string;
    itemCode?: string;
    treeDicFlag?: string;
  };
  current: number;
  size: number;
}

export interface itemDicFormData {
  id?: string;
  dicId?: number;
  itemParentId?: string;
  dicName?: string;
  dicCode?: string;
  dicSort?: number;
  dicDescription?: string;
}

export const getDicItemList = (params: itemListParams) => {
  return requestClient.post('/api/dic/item/page', params);
};

export const listDicItem = (params: itemDicFormData) => {
  return requestClient.post(`/api/dic/item/list`, params);
};

export const addDicItem = (params: itemDicFormData) => {
  return requestClient.post('/api/dic/item/create', params);
};

export const updateDicItem = (params: itemDicFormData) => {
  return requestClient.post('/api/dic/item/update', params);
};

export const deleteDicItem = (id: string) => {
  return requestClient.post(`/api/dic/item/delete`, { id });
};

export const deleteDicItemBatch = (ids: string[]) => {
  return requestClient.post(`/api/dic/item/deleteBatch`, { ids });
};

export const getTreeDicOptions = (params: { dicId: string; id: any }) => {
  return requestClient.post(`/api/dic/item/treeSelect`, params);
};

export const checkItemCode = (params: {
  dicId: string;
  id: any;
  itemCode: string;
}) => {
  return requestClient.post(`/api/dic/item/checkItemCode`, params);
};

export const getDicItemListByDicCode = (params: DicInfoType) => {
  return requestClient.post(`/api/dic/item/getDicItemListByDicCode`, params);
};

/**
 * 导入字典项Excel
 * @param formData Excel文件的FormData
 * @returns Promise
 */
export function importItemExcel(formData: FormData) {
  return requestClient.post('/api/dic/item/excel/import', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

/**
 * 导出字典项Excel
 * @param data 导出参数
 * @param onProgress 下载进度回调函数（可选）
 * @returns Blob数据流
 */
export function exportItemExcel(
  data: {
    columns: string[];
    dicId: string;
    fileName: string;
    filter?: string;
  },
  onProgress?: (progress: number) => void
) {
  return requestClient.download('/api/dic/item/excel/export', data, {
    responseReturn: 'body',
    ...(onProgress && {
      onDownloadProgress: ({ progress }) => {
        if (progress !== undefined) {
          onProgress(progress);
        }
      }
    })
  });
}


/**
 * 导入字典项Excel
 * @param formData Excel文件的FormData
 * @returns Promise
 */
export function importTreeItemExcel(formData: FormData) {
  return requestClient.post('/api/dic/item/tree/excel/import', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

/**
 * 导出字典项Excel
 * @param data 导出参数
 * @param onProgress 下载进度回调函数（可选）
 * @returns Blob数据流
 */
export function exportTreeItemExcel(
  data: {
    columns: string[];
    dicId: string;
    fileName: string;
    filter?: string;
  },
  onProgress?: (progress: number) => void
) {
  return requestClient.download('/api/dic/item/tree/excel/export', data, {
    responseReturn: 'body',
    ...(onProgress && {
      onDownloadProgress: ({ progress }) => {
        if (progress !== undefined) {
          onProgress(progress);
        }
      }
    })
  });
}

