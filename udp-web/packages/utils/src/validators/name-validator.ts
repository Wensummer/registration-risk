/**
 * 名称类校验规则
 * 规范：支持中文、字母、数字、空格和常见标点，最多20字符
 * 允许的特殊字符：. - & @ + | [ ] ( ) 【 】 『 』 ' , ; : "
 */

// 定义 Element Plus 表单校验规则类型
type FormItemRule = {
  message?: string;
  required?: boolean;
  trigger?: string | string[];
  validator?: (
    rule: any,
    value: any,
    callback: (error?: Error) => void,
  ) => void;
};

// 名称类正则表达式：支持Unicode字母、数字、空格及常见标点符号
// 允许的特殊字符：.-&@+|[]()【】『』',;:"
// 注意：JavaScript不直接支持\p{L}，需要使用u标志
export const NAME_REGEX = /^[\p{L}\p{N}\s\-.&@+|[\]()【】『』',;:"]+$/u;

// 名称类长度限制
export const NAME_MAX_LENGTH = 20;

/**
 * 校验名称格式是否合法
 * @param value 待校验的值
 * @returns 是否合法
 */
export function isValidName(value: string): boolean {
  if (!value) return true; // 空值由 required 规则处理

  // 检查XSS风险字符
  if (/<script>/i.test(value) || /\n/.test(value)) {
    return false;
  }

  return NAME_REGEX.test(value) && value.length <= NAME_MAX_LENGTH;
}

/**
 * 创建名称类校验规则（用于Element Plus表单）
 * @param required 是否必填，默认false
 * @param message 必填时的自定义提示信息，默认"请输入名称"
 * @returns Element Plus表单校验规则数组
 */
export function createNameRule(
  required = false,
  message = '请输入名称',
): FormItemRule[] {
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

      // XSS防护：检查script标签和换行符
      if (/<script>/i.test(value)) {
        callback(new Error('名称不能包含script标签'));
        return;
      }

      if (/\n/.test(value)) {
        callback(new Error('名称不能包含换行符'));
        return;
      }

      // 检查字符合法性
      if (!NAME_REGEX.test(value)) {
        callback(
          new Error(
            '名称包含非法字符，仅支持中英文、数字、空格及常用符号（.-&@+|[]()【】『』\',;:"）',
          ),
        );
        return;
      }

      // 检查长度
      if (value.length > NAME_MAX_LENGTH) {
        callback(new Error(`名称长度不能超过${NAME_MAX_LENGTH}个字符`));
        return;
      }

      callback();
    },
    trigger: ['blur', 'change'],
  });

  return rules;
}
