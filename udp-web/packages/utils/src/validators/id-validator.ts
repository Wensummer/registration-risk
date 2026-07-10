/**
 * ID类校验规则
 * 规范：字母开头，只能包含字母、数字、下划线、连字符，最多50字符
 */

// 定义 Element Plus 表单校验规则类型
type FormItemRule = {
  required?: boolean;
  message?: string;
  trigger?: string | string[];
  validator?: (rule: any, value: any, callback: (error?: Error) => void) => void;
};

// ID类正则表达式：必须字母开头，后续可跟字母、数字、下划线、连字符
export const ID_REGEX = /^[a-zA-Z][a-zA-Z0-9_-]*$/;

// ID类长度限制
export const ID_MAX_LENGTH = 50;

/**
 * 校验ID格式是否合法
 * @param value 待校验的值
 * @returns 是否合法
 */
export function isValidId(value: string): boolean {
  if (!value) return true; // 空值由 required 规则处理
  return ID_REGEX.test(value) && value.length <= ID_MAX_LENGTH;
}

/**
 * 创建ID类校验规则（用于Element Plus表单）
 * @param required 是否必填，默认false
 * @param message 必填时的自定义提示信息，默认"请输入ID"
 * @returns Element Plus表单校验规则数组
 */
export function createIdRule(required = false, message = '请输入ID'): FormItemRule[] {
  const rules: FormItemRule[] = [];

  // 必填校验
  if (required) {
    rules.push({
      required: true,
      message,
      trigger: ['blur', 'change'],
    });
  }

  // 格式校验
  rules.push({
    validator: (_rule: any, value: any, callback: (error?: Error) => void) => {
      if (!value) {
        callback();
        return;
      }

      // 检查是否字母开头
      if (!/^[a-zA-Z]/.test(value)) {
        callback(new Error('ID必须以字母开头'));
        return;
      }

      // 检查字符合法性
      if (!ID_REGEX.test(value)) {
        callback(new Error('ID只能包含字母、数字、下划线、连字符'));
        return;
      }

      // 检查长度
      if (value.length > ID_MAX_LENGTH) {
        callback(new Error(`ID长度不能超过${ID_MAX_LENGTH}个字符`));
        return;
      }

      callback();
    },
    trigger: ['blur', 'change'],
  });

  return rules;
}

