/**
 * 数据连接模块常量配置
 */

/**
 * 数据库类型选项
 */
export const DB_TYPE_OPTIONS = [
  { label: 'DM', value: 'DM' },
  { label: 'PostgreSQL', value: 'PostgreSQL' },
  { label: 'KingbaseES', value: 'KingbaseES' },
  { label: 'MySQL', value: 'MySQL' },
] as const;

/**
 * Oracle 连接方式选项
 */
export const ORACLE_LINK_TYPE_OPTIONS = [
  { label: 'SERVICE', value: 'SERVICE' },
  { label: 'SID', value: 'SID' },
  { label: 'SCHEMA', value: 'SCHEMA' },
  { label: 'TNS', value: 'TNS' },
] as const;

/**
 * 数据库类型图标映射
 */
export const DB_TYPE_ICON_MAP: Record<string, string> = {
  DM: 'simple-icons:databricks',
  PostgreSQL: 'simple-icons:postgresql',
  KingbaseES: 'simple-icons:databricks',
  MySQL: 'simple-icons:mysql',
  SQLServer: 'simple-icons:microsoftsqlserver',
  Oracle: 'simple-icons:oracle',
} as const;

/**
 * 连接状态类型
 */
export type ConnectionStatus = 'failed' | 'idle' | 'success' | 'testing';

/**
 * 列配置类型标识
 */
export const COLUMN_CONFIG_TYPE = 'dataConnect' as const;
