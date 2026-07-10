/**
 * 脱敏指令
 * 用于在显示层面对文本进行脱敏处理，不影响原始数据
 * @Example v-mask="phone" - 默认手机号脱敏
 * @Example v-mask:phone="phone" - 指定手机号脱敏
 * @Example v-mask:idCard="idCard" - 身份证脱敏
 * @Example v-mask:custom="text" - 自定义脱敏（使用默认配置 start: 3, end: 4）
 * @Example v-mask:custom="{ text: '1234567890', start: 2, end: 3 }" - 自定义脱敏（指定配置）
 */
import type { App, Directive, DirectiveBinding } from 'vue';

import type { MaskOptions, MaskType } from './types';

import { useMask } from './use-mask';

interface MaskDirectiveValue {
  type?: MaskType;
  start?: number;
  end?: number;
  maskChar?: string;
  customRule?: (text: string, start?: number, end?: number) => string;
}

function getMaskOptions(
  binding: DirectiveBinding<MaskDirectiveValue | string>,
): MaskOptions {
  const arg = binding.arg as MaskType | undefined;
  const value = binding.value;

  // 如果 value 是对象，直接使用
  if (typeof value === 'object' && value !== null) {
    return {
      type: arg || value.type || 'phone',
      start: value.start,
      end: value.end,
      maskChar: value.maskChar,
      customRule: value.customRule,
    };
  }

  // 如果 arg 存在，使用 arg 作为类型
  if (arg) {
    return {
      type: arg,
    };
  }

  // 默认使用 phone 类型
  return {
    type: 'phone',
  };
}

function updateMaskedText(
  el: HTMLElement,
  binding: DirectiveBinding<MaskDirectiveValue | number | string>,
) {
  const { maskText } = useMask();
  const value = binding.value;

  if (value === null || value === undefined || value === '') {
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      el.value = '';
    } else {
      el.textContent = '';
    }
    return;
  }

  // 获取原始文本
  let textToMask: string;
  if (typeof value === 'string' || typeof value === 'number') {
    textToMask = String(value);
  } else if (typeof value === 'object' && 'text' in value) {
    // 如果传入的是对象且包含 text 属性
    textToMask = String((value as any).text);
  } else {
    // 尝试从元素的 data 属性获取原始文本
    textToMask = el.dataset.originalText || '';
  }

  if (!textToMask) {
    return;
  }

  // 保存原始文本到 data 属性，以便后续使用（如表单提交、校验等）
  el.dataset.originalText = textToMask;

  // 获取脱敏配置
  const options = getMaskOptions(binding as any);

  // 执行脱敏
  const maskedText = maskText(textToMask, options);

  // 更新显示文本（支持输入框和普通元素）
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    // 对于输入框，需要特殊处理：显示脱敏值，但保持原始值用于提交
    const input = el as HTMLInputElement | HTMLTextAreaElement;
    // 保存原始值到 data 属性
    input.dataset.originalValue = textToMask;
    // 显示脱敏值
    input.value = maskedText;
  } else {
    // 普通元素直接更新文本内容
    el.textContent = maskedText;
  }
}

const mounted = (
  el: HTMLElement,
  binding: DirectiveBinding<MaskDirectiveValue | number | string>,
) => {
  updateMaskedText(el, binding);
};

const updated = (
  el: HTMLElement,
  binding: DirectiveBinding<MaskDirectiveValue | number | string>,
) => {
  updateMaskedText(el, binding);
};

export const maskDirective: Directive = {
  mounted,
  updated,
};

/**
 * 注册脱敏指令
 */
export function registerMaskDirective(app: App) {
  app.directive('mask', maskDirective);
}
