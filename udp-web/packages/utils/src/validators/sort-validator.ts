/**
 * 排序类校验规则
 * 规范：0-99的整数，用于排序字段
 * 排序逻辑：99最前，0/1最后
 */

// 定义 Element Plus 表单校验规则类型
type FormItemRule = {
  required?: boolean;
  message?: string;
  trigger?: string | string[];
  validator?: (rule: any, value: any, callback: (error?: Error) => void) => void;
};

// 排序值范围
export const SORT_MIN = 0;
export const SORT_MAX = 99;

/**
 * 校验排序值是否合法
 * @param value 待校验的值
 * @returns 是否合法
 */
export function isValidSort(value: number | string): boolean {
  if (value === null || value === undefined || value === '') return true; // 空值由 required 规则处理

  const num = typeof value === 'string' ? Number(value) : value;

  // 必须是整数
  if (!Number.isInteger(num)) {
    return false;
  }

  // 必须在0-99范围内
  return num >= SORT_MIN && num <= SORT_MAX;
}

/**
 * 创建排序类校验规则（用于Element Plus表单）
 * @param required 是否必填，默认false
 * @param message 必填时的自定义提示信息，默认"请输入排序值"
 * @returns Element Plus表单校验规则数组
 */
export function createSortRule(required = false, message = '请输入排序值'): FormItemRule[] {
  const rules: FormItemRule[] = [];

  // 必填校验
  if (required) {
    rules.push({
      required: true,
      message,
      trigger: ['blur', 'change'],
    });
  }

  // 格式和范围校验
  rules.push({
    validator: (_rule: any, value: any, callback: (error?: Error) => void) => {
      if (value === null || value === undefined || value === '') {
        callback();
        return;
      }

      const num = typeof value === 'string' ? Number(value) : value;

      // 检查是否为数字
      if (Number.isNaN(num)) {
        callback(new Error('排序值必须是数字'));
        return;
      }

      // 检查是否为整数
      if (!Number.isInteger(num)) {
        callback(new Error('排序值必须是整数'));
        return;
      }

      // 检查范围
      if (num < SORT_MIN || num > SORT_MAX) {
        callback(new Error(`排序值必须在${SORT_MIN}-${SORT_MAX}之间`));
        return;
      }

      callback();
    },
    trigger: ['blur', 'change'],
  });

  return rules;
}

