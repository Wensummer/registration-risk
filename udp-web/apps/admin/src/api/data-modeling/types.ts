export interface DataModeling {
  id?: string;
  linkId: string;
  linkName: string;
  linkDeleted?: number; // 关联的连接是否已删除，0：正常，1：需要处理
  modelName: string;
  tableName: string;
  description: string;
  syncStatus?: string;
  columns: CommonField[];
  // 关联类型，必填，下拉选择，可选值：已有表、自建表
  linkType: number;
  sort: number;
  createTime?: string;
  updateTime?: string;
}

export interface CommonField {
  id?: string;
  tableModelId: string;
  // 列名，必填，最大长度50，仅允许字母、数字和下划线，且不能以数字开头，不允许有空格
  columnName: string;
  // 类型，必填，下拉选择，可选值：字符串、整型、日期时间、浮点、长整型、文本
  columnType: string;
  dataType?: string;
  // 说明，必填，最大长度50，非特殊字符非空格
  description: string;
  // 长度，必填，范围1-999999
  columnLength: number;
  // 允许为空，必填，开关
  isAllowNull: number;
  isPrimary: number;
  isAutoInc?: number;
  defaultValue?: string;
  syncStatus?: number;
  sort?: number;
  javaType?: string;
  jdbcType?: string;
  propertyName?: string;
  capitalizedPropertyName?: string;
}

export interface DataModelingFilterParams {
  keyword?: string;
  dataType?: string;
  modelName?: string;
}

export interface DataModelingDataFilterParams {
  columnName?: string;
  keyword?: string;
  tableModelId: string;
}

export interface TableColumnsSearchParams {
  id?: string;
  linkId: string;
  tableName: string;
}

export interface TableInfo {
  tableName: string;
  tableComment: string;
  engine: string;
  charset: string;
  dataLength: string;
  rows: string;
  createTime: string;
  updateTime: string;
}
