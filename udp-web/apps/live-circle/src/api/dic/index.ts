import type { DicInfoType } from './types';

import { requestDic } from '#/api/request';

// 导出 requestDic 供需要使用字典服务的场景使用
export { requestDic };

// ==================== 基础字典 ====================

// 检查dicCode是否存在
export const checkDicCodeExists = (data: { dicCode: string; id?: string }) => {
  return requestDic.post('/api/dic/cscpHxDics/checkCscpHxDicCode', data);
};

// 检查dicName是否存在
export const checkDicNameExists = (data: { dicName: string; id?: string }) => {
  return requestDic.post('/api/dic/cscpHxDics/checkCscpHxDicName', data);
};

// 根据主键id查询字典
export const queryDicListById = (id: string) => {
  return requestDic.get(`/api/dic/cscpHxDics/${id}`);
};

// 查询所有基础字典列表
export const queryBasicDicList = () => {
  return requestDic.get('/api/dic/cscpBasicHxDics');
};

// 根据主键id删除字典
export const delDicListById = (id: string) => {
  return requestDic.delete(`/api/dic/cscpHxDics/${id}`);
};

// 根据id列表批量删除字典
export const delDicListByIds = (ids: string) => {
  return requestDic.delete(`/api/dic/cscpHxDics/delDictByIds?dicIds=${ids}`);
};

// 添加字典
export const addDicListByData = (data: Record<string, any>) => {
  return requestDic.post('/api/dic/cscpHxDics', data);
};

// 更新字典
export const updateDicListByData = (data: Record<string, any>) => {
  return requestDic.put('/api/dic/cscpHxDics', data);
};

// 根据条件查询字典列表
export const getDicListbyParams = (params: Record<string, any>) => {
  return requestDic.get('/api/dic/cscpHxDics', { params });
};

// ==================== 字典项 ====================

// 检查dicItemCode是否存在
export const checkDicItemCodeExists = (data: { itemCode: string; dicId: string; id?: string }) => {
  return requestDic.post('/api/dic/cscpHxDicItems/checkCscpHxItemCode', data);
};

// 根据id删除字典项
export const delDicItemById = (id: string) => {
  return requestDic.delete(`/api/dic/cscpHxDicItems/${id}`);
};

// 根据id删除树型字典项
export const delTreeDicItemById = (id: string) => {
  return requestDic.delete(`/api/dic/cscpHxDicItems/tree/${id}`);
};

// 根据id列表批量删除字典项
export const delDicItemByIds = (ids: string) => {
  return requestDic.delete(`/api/dic/cscpHxDicItems/delAll?itemIds=${ids}`);
};

// 根据字典id查询字典项列表
export const getDicItemsbyDicId = (dicId: string) => {
  return requestDic.get(`/api/dic/cscpHxDicItems/query/${dicId}`);
};

// 根据条件查询字典项列表
export const getDicItemsbyParams = (params: Record<string, any>) => {
  return requestDic.get('/api/dic/cscpHxDicItems/getItems', { params });
};

// 添加字典项
export const addDicItemByData = (data: Record<string, any>) => {
  return requestDic.post('/api/dic/cscpHxDicItems', data);
};

// 更新字典项
export const updateDicItemByData = (data: Record<string, any>) => {
  return requestDic.put('/api/dic/cscpHxDicItems', data);
};

// 根据主键id查询字典项
export const queryDicItemById = (id: string) => {
  return requestDic.get(`/api/dic/cscpHxDicItems?itemId.equals=${id}`);
};

// 根据条件查询字典项
export const listDicItemByParams = (params: Record<string, any>) => {
  return requestDic.get('/api/dic/cscpHxDicItems', { params });
};

// 根据条件查询树状字典项
export const getDicItemByQuery = (query: string) => {
  return requestDic.get(`/api/dic/cscpHxDicItems/list${query}`);
};

// 根据条件查询树状字典项
export const getDicItemByParams = (params: Record<string, any>) => {
  return requestDic.get('/api/dic/cscpHxDicItems/list', { params });
};

// 根据条件查询树状字典项
export const getTreeListByDicId = (dicId: string) => {
  return requestDic.get(`/api/dic/cscpHxDicItems/treeselect/${dicId}`);
};

// 根据条件查询字典项
export const getCscpBasicHxItemCode = (params: { dictCode: string }) => {
  return requestDic.get('/api/dic/cscpHxDicItems/getCscpBasicHxItemCode', { params });
};

// 根据字典编码查询字典数据信息
export const getDictsByDictCode = (dictCode: string) => {
  return requestDic.get(`/api/dic/cscpHxDicItems/getCscpBasicHxItemCode?dictCode=${dictCode}`);
};

// 清空字典缓存
export const clearDictCache = () => {
  return requestDic.get('/api/dic/cscpHxDicItems/clearDictCache');
};

// 重置字典缓存
export const resetDictCache = () => {
  return requestDic.get('/api/dic/cscpHxDicItems/resetDictCache');
};

// ==================== 自定义字典 ====================

// 添加自定义字典
export const addCustomDicByData = (data: Record<string, any>) => {
  return requestDic.post('/api/cscpHxDicCustoms', data);
};

// 更新自定义字典
export const updateCustomDicByData = (data: Record<string, any>) => {
  return requestDic.put('/api/cscpHxDicCustoms', data);
};

// 根据主键id查询自定义字典
export const queryCustomDicById = (dicId: string) => {
  return requestDic.get(`/api/cscpHxDicCustoms/${dicId}`);
};

// 根据条件查询自定义字典列表
export const getCustomDicByParams = (params: Record<string, any>) => {
  return requestDic.get('/api/cscpHxDicCustoms', { params });
};

// 根据id删除自定义字典
export const delCustomDicById = (dicId: string) => {
  return requestDic.delete(`/api/cscpHxDicCustoms/${dicId}`);
};

// 根据主键id删除字典项
export const delCustomDicItemById = (itemId: string) => {
  return requestDic.delete(`/api/dic/cscpHxDicItems/${itemId}`);
};

// ==================== SQL字典 ====================

// 检查dicCode是否存在
export const checkSqlDicCodeExistsByParams = (params: { dicCode: string }) => {
  return requestDic.get('/api/cscpHxSqldicBaseinfos/validateDicExisted', { params });
};

// 根据条件查询字典列表
export const getSqlDicByParams = (params: Record<string, any>) => {
  return requestDic.get('/api/cscpHxSqldicBaseinfos', { params });
};

// 根据主键id查询字典
export const querySqlDicById = (id: string) => {
  return requestDic.get(`/api/cscpHxSqldicBaseinfos/${id}`);
};

// 添加字典
export const addSqlDicByData = (data: Record<string, any>) => {
  return requestDic.post('/api/cscpHxSqldicBaseinfos', data);
};

// 更新字典
export const updateSqlDicByData = (data: Record<string, any>) => {
  return requestDic.put('/api/cscpHxSqldicBaseinfos', data);
};

// 根据主键id删除字典
export const delSqlDicById = (id: string) => {
  return requestDic.delete(`/api/cscpHxSqldicBaseinfos/${id}`);
};

// 导出字典
export const exportSqlDic = (responseType?: string) => {
  return requestDic.post('/api/cscpHxSqldicBaseinfos/export', {}, { responseType });
};

// 根据主键id同步字典
export const syncSqlDicById = (id: string) => {
  return requestDic.post(`/api/syncdic/${id}`);
};

// 根据字典id查询字典项列表
export const getSqlDicItemByDicId = (dicId: string) => {
  return requestDic.get(`/api/selectDicItemByDicCode/${dicId}`);
};

// 根据字典id获取执行结果列表
export const getSqlDicItemByDicId2 = (dicId: string) => {
  return requestDic.get(`/api/selectSqlDic/${dicId}`);
};

// ==================== 兼容旧接口名称 ====================

// 兼容旧的 getDicItems 接口
export const getDicItems = (params: { dictCode: string }) => {
  return getDictsByDictCode(params.dictCode);
};

// 兼容旧的 getDicItemListByDicCode 接口
export const getDicItemListByDicCode = (params: DicInfoType) => {
  return requestDic.get('/api/dic/cscpHxDicItems/getCscpBasicHxItemCode', { params });
};
