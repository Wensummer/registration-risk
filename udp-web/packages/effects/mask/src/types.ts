/**
 * 脱敏类型
 */
export type MaskType =
  | 'phone' // 手机号：138****5678
  | 'idCard' // 身份证：110101********1234
  | 'bankCard' // 银行卡：6222 **** **** 1234
  | 'email' // 邮箱：abc***@example.com
  | 'name' // 姓名：张*、张*三
  | 'custom'; // 自定义

/**
 * 脱敏配置选项
 */
export interface MaskOptions {
  /**
   * 脱敏类型
   * @default 'phone'
   */
  type?: MaskType;

  /**
   * 自定义脱敏规则（当 type 为 'custom' 时使用）
   * @param text 原始文本
   * @param start 保留开始字符数
   * @param end 保留结束字符数
   * @returns 脱敏后的文本
   */
  customRule?: (text: string, start?: number, end?: number) => string;

  /**
   * 保留开始字符数（用于 custom 类型）
   * @default 3
   */
  start?: number;

  /**
   * 保留结束字符数（用于 custom 类型）
   * @default 4
   */
  end?: number;

  /**
   * 脱敏符号
   * @default '*'
   */
  maskChar?: string;
}

