import type { MaskOptions } from './types';

import { useSystemStore } from '@udp/stores';

/**
 * 脱敏处理 composable
 */
function useMask() {
  const systemStore = useSystemStore();
  /**
   * 手机号脱敏：138****5678
   * 与后端保持统一格式
   */
  const maskPhone = (phone: string, maskChar = '*'): string => {
    if (!phone || phone.length < 11 || !systemStore.maskConfig.phone)
      return phone;
    return phone.replace(/(\d{3})\d{4}(\d{4})/, `$1${maskChar.repeat(4)}$2`);
  };

  /**
   * 身份证脱敏：110101********1234
   */
  const maskIdCard = (idCard: string, maskChar = '*'): string => {
    if (!idCard || idCard.length < 8) return idCard;
    const start = 6;
    const end = 4;
    const maskLength = idCard.length - start - end;
    if (maskLength <= 0) return idCard;
    return (
      idCard.slice(0, start) + maskChar.repeat(maskLength) + idCard.slice(-end)
    );
  };

  /**
   * 银行卡脱敏：6222 **** **** 1234
   */
  const maskBankCard = (bankCard: string, maskChar = '*'): string => {
    if (!bankCard || bankCard.length < 8) return bankCard;
    const start = 4;
    const end = 4;
    const middle = bankCard.slice(start, -end);
    const maskedMiddle = middle.replaceAll(/\d/g, maskChar);
    // 每4位一组格式化
    const formatted = `${bankCard.slice(0, start)} ${maskedMiddle.slice(0, 4)} ${maskedMiddle.slice(4, 8)} ${bankCard.slice(-end)}`;
    return formatted.replaceAll(/\s+/g, ' ').trim();
  };

  /**
   * 邮箱脱敏：a*****@example.com
   * 与后端保持统一格式
   */
  const maskEmail = (email: string, maskChar = '*'): string => {
    if (!email || !email.includes('@')) return email;
    const [localPart, domain] = email.split('@');
    if (!localPart || localPart.length <= 2) return email;
    const visibleStart = 1;
    const masked =
      localPart.slice(0, visibleStart) +
      maskChar.repeat(localPart.length - visibleStart);
    return `${masked}@${domain}`;
  };

  /**
   * 姓名脱敏：张*、张*三
   */
  const maskName = (name: string, maskChar = '*'): string => {
    if (!name) return name;
    if (name.length === 1) return name;
    if (name.length === 2) return `${name[0]}${maskChar}`;
    // 3个字及以上：保留首尾
    return `${name[0]}${maskChar}${name.slice(-1)}`;
  };

  /**
   * 自定义脱敏规则
   */
  const maskCustom = (
    text: string,
    start = 3,
    end = 4,
    maskChar = '*',
  ): string => {
    if (!text) return text;

    // 当 end=0 时，只保留前 start 位，后面全部用星号替换
    if (end === 0) {
      if (text.length <= start) return text;
      return text.slice(0, start) + maskChar.repeat(text.length - start);
    }

    // 当 end > 0 时，保留前 start 位和后 end 位
    if (text.length <= start + end) return text;
    const maskLength = text.length - start - end;
    if (maskLength <= 0) return text;
    return (
      text.slice(0, start) + maskChar.repeat(maskLength) + text.slice(-end)
    );
  };

  /**
   * 根据类型进行脱敏处理
   */
  const maskText = (text: string, options: MaskOptions = {}): string => {
    if (!text) return text;

    const {
      type = 'phone',
      customRule,
      start = 3,
      end = 4,
      maskChar = '*',
    } = options;

    switch (type) {
      case 'bankCard': {
        return maskBankCard(text, maskChar);
      }
      case 'custom': {
        if (customRule) {
          return customRule(text, start, end);
        }
        return maskCustom(text, start, end, maskChar);
      }
      case 'email': {
        return maskEmail(text, maskChar);
      }
      case 'idCard': {
        return maskIdCard(text, maskChar);
      }
      case 'name': {
        return maskName(text, maskChar);
      }
      case 'phone': {
        return maskPhone(text, maskChar);
      }
      default: {
        return text;
      }
    }
  };

  return {
    maskPhone,
    maskIdCard,
    maskBankCard,
    maskEmail,
    maskName,
    maskCustom,
    maskText,
  };
}

export { useMask };
