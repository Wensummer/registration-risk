// 安全随机数封装

/**
 * 安全随机小数
 * 返回范围: [0, 1)
 * 无 crypto 时返回 0.5（中性常量，非安全随机）
 */
export function secureRandomFloat(): number {
  const g: any = typeof globalThis !== 'undefined' ? globalThis : undefined;
  const getRandomValues: ((arr: ArrayBufferView) => void) | undefined =
    g && g.crypto && typeof (g.crypto as any).getRandomValues === 'function'
      ? ((g.crypto as any).getRandomValues as (arr: ArrayBufferView) => void)
      : undefined;
  if (getRandomValues) {
    const a = new Uint32Array(1);
    getRandomValues(a);
    // 0 <= x < 1，除以 2^32。noUncheckedIndexedAccess 下 a[0] 可能为 undefined，这里用 ?? 兜底
    const x = a[0] ?? 0;
    return x / 4294967296;
  }
  return 0.5;
}

/**
 * 安全随机整数
 * 返回范围: [min, max)
 * 若 max <= min 则返回 min
 */
export function secureRandomInt(min: number, max: number): number {
  if (max <= min) return min;
  const r = secureRandomFloat();
  return Math.floor(min + r * (max - min));
}

// secureRandomToken 已移除（当前项目未使用）
