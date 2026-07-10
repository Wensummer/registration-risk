// 安全随机数工具（本包内使用，避免跨包依赖解析问题）

/**
 * 安全随机小数 [0,1)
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
    const x = a[0] ?? 0;
    return x / 4294967296;
  }
  return 0.5;
}

/**
 * 安全随机整数 [min, max)
 */
export function secureRandomInt(min: number, max: number): number {
  if (max <= min) return min;
  const r = secureRandomFloat();
  return Math.floor(min + r * (max - min));
}
