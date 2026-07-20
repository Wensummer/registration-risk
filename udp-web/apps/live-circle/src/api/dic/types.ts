export type DicFilterType = {
  dicAttr?: string;
};

/** 基础字典 */
export type DicInfoType = {
  dicId?: string; // 字典id
  dicCode?: string; // 字典编码
  dicName?: string; // 字典名称
  dicSort?: number; // 序号
  dicAttr?: string; // 字典类型 基础字典：list，自定义字典：custom，SQL字典：sql， 树型字典：tree
  description?: string; // 描述
};

/** 自定义字典 */
export type CustomDicInfoType = {
  dicMethod?: string; // 方法
  dicClass?: string; // 类名
} & DicInfoType;

/** SQL字典 */
export type SqlDicInfoType = {
  id?: string; // 字典id
  dicSelectSql?: string; // 查询SQL
  dicNotes?: string; // 备注
  dicItemCodeColumn?: string; // 字典项编码列名
  dicItemValueColumn?: string; // 字典项值列名
  dicItemValueNotes?: string; // 字典项备注列
} & DicInfoType;

export type DicItemResultType = {
  itemCode: string;
  itemValue: string;
};

export type DicItemFilterType = DicItemInfoType & FilterType;

export type DicItemInfoType = {
  itemId?: string;
  itemCode?: string;
  itemValue?: string;
  itemSort?: string;
  dicId?: string;
  itemParentId?: string;
  children?: DicItemInfoType[];
  dicCode?: string;
  sort?: number;
};

export type SqlResultInfoType = {
  item_code?: string;
  item_note?: string;
  item_value?: string;
};

export type TreeDicOptions = {
  id: string;
  label: string;
  children?: TreeDicOptions[];
};
