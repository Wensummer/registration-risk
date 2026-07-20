// 数据接口创建参数
export interface DataConnectCreateParams {
  fullName: string; // 数据连接名称
  dbType: string; // 数据库类型编码
  userName: string; // 用户
  serviceName: string; // 数据库名
  password: string; // 密码
  port: string | number; // 端口
  host: string; // ip地址
  dbSchema?: string; // 模式
  tableSpace?: string; // 表空间
  oracleExtend: boolean; // oracle额外信息
  oracleLinkType?: string; // oracle连接类型
  oracleService?: string; // oracle服务名
  oracleRole?: string; // oracle角色
  dbSort?: number; // 数据库排序
}

// 数据连接更新参数
export interface DataConnectUpdateParams extends DataConnectCreateParams {
  id: number | string;
}

// 分页查询参数
export interface DataConnectQueryParams {
  current?: number;
  size?: number;
  model?: {
    fullName?: string;
    dbType?: string;
  };
}

// 数据连接导出参数
export interface ExportDataContectParams {
  model?: {
    fullName?: string;
    dbType?: string;
    selectedFields: string[];
  };
  current?: number;
}

// 数据连接行数据类型
export interface DataConnectRow {
  id?: string;
  fullName: string;
  dbType: string;
  host: string;
  port: string;
  nickName: string;
  createTime: string;
  updateTime: string;
  [key: string]: unknown;
}

// 搜索参数类型
export interface DataConnectSearchParams {
  fullName?: string;
  dbType?: string;
  [key: string]: unknown;
}

// 编辑数据类型
export interface EditData {
  id?: string;
  fullName?: string;
  dbType?: string;
  userName?: string;
  serviceName?: string;
  password?: string;
  port?: string;
  host?: string;
  dbSchema?: string;
  tableSpace?: string;
  oracleExtend?: number | null;
  oracleLinkType?: string;
  oracleService?: string;
  oracleRole?: string;
  dbSort?: number;
  [key: string]: unknown;
}

// 列配置项类型
export interface ColumnConfigItem {
  prop: string;
  hidden: boolean;
  sort: number;
}
