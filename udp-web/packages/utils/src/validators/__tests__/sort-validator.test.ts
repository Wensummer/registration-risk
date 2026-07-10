/**
 * 排序类校验器单元测试
 */

import { describe, expect, it } from 'vitest';
import { SORT_MAX, SORT_MIN, createSortRule, isValidSort } from '../sort-validator';

describe('排序类校验器', () => {
  describe('isValidSort 函数', () => {
    it('应该返回 true 对于合法的排序值', () => {
      expect(isValidSort(0)).toBe(true);
      expect(isValidSort(1)).toBe(true);
      expect(isValidSort(50)).toBe(true);
      expect(isValidSort(99)).toBe(true);
    });

    it('应该返回 true 对于字符串形式的合法排序值', () => {
      expect(isValidSort('0')).toBe(true);
      expect(isValidSort('50')).toBe(true);
      expect(isValidSort('99')).toBe(true);
    });

    it('应该返回 false 对于小于最小值的排序值', () => {
      expect(isValidSort(-1)).toBe(false);
      expect(isValidSort(-10)).toBe(false);
    });

    it('应该返回 false 对于大于最大值的排序值', () => {
      expect(isValidSort(100)).toBe(false);
      expect(isValidSort(200)).toBe(false);
    });

    it('应该返回 false 对于非整数的排序值', () => {
      expect(isValidSort(1.5)).toBe(false);
      expect(isValidSort(50.1)).toBe(false);
      expect(isValidSort(99.99)).toBe(false);
    });

    it('应该返回 false 对于非数字的排序值', () => {
      expect(isValidSort('abc' as any)).toBe(false);
      expect(isValidSort('test' as any)).toBe(false);
    });

    it('应该返回 true 对于空值', () => {
      expect(isValidSort(null as any)).toBe(true);
      expect(isValidSort(undefined as any)).toBe(true);
      expect(isValidSort('')).toBe(true);
    });

    it('应该正确处理边界值', () => {
      expect(isValidSort(SORT_MIN)).toBe(true);
      expect(isValidSort(SORT_MAX)).toBe(true);
      expect(isValidSort(SORT_MIN - 1)).toBe(false);
      expect(isValidSort(SORT_MAX + 1)).toBe(false);
    });
  });

  describe('createSortRule 函数', () => {
    it('应该生成非必填的校验规则', () => {
      const rules = createSortRule(false);
      expect(rules).toBeInstanceOf(Array);
      expect(rules.length).toBeGreaterThan(0);

      // 检查是否没有 required 规则
      const hasRequiredRule = rules.some(rule => 'required' in rule && rule.required === true);
      expect(hasRequiredRule).toBe(false);
    });

    it('应该生成必填的校验规则', () => {
      const rules = createSortRule(true);
      expect(rules).toBeInstanceOf(Array);
      expect(rules.length).toBeGreaterThan(0);

      // 检查是否有 required 规则
      const hasRequiredRule = rules.some(rule => 'required' in rule && rule.required === true);
      expect(hasRequiredRule).toBe(true);
    });

    it('校验规则应该能够验证合法的排序值', async () => {
      const rules = createSortRule(false);
      const validatorRule = rules.find(rule => 'validator' in rule);

      if (validatorRule && 'validator' in validatorRule) {
        await new Promise<void>((resolve, reject) => {
          validatorRule.validator!({} as any, 50, (error?: Error) => {
            if (error) reject(error);
            else resolve();
          });
        });
      }
    });

    it('校验规则应该能够拒绝非整数的排序值', async () => {
      const rules = createSortRule(false);
      const validatorRule = rules.find(rule => 'validator' in rule);

      if (validatorRule && 'validator' in validatorRule) {
        await expect(
          new Promise<void>((resolve, reject) => {
            validatorRule.validator!({} as any, 50.5, (error?: Error) => {
              if (error) reject(error);
              else resolve();
            });
          })
        ).rejects.toThrow();
      }
    });

    it('校验规则应该能够拒绝超出范围的排序值', async () => {
      const rules = createSortRule(false);
      const validatorRule = rules.find(rule => 'validator' in rule);

      if (validatorRule && 'validator' in validatorRule) {
        await expect(
          new Promise<void>((resolve, reject) => {
            validatorRule.validator!({} as any, 100, (error?: Error) => {
              if (error) reject(error);
              else resolve();
            });
          })
        ).rejects.toThrow();
      }
    });

    it('校验规则应该能够拒绝非数字的排序值', async () => {
      const rules = createSortRule(false);
      const validatorRule = rules.find(rule => 'validator' in rule);

      if (validatorRule && 'validator' in validatorRule) {
        await expect(
          new Promise<void>((resolve, reject) => {
            validatorRule.validator!({} as any, 'abc', (error?: Error) => {
              if (error) reject(error);
              else resolve();
            });
          })
        ).rejects.toThrow();
      }
    });

    it('校验规则应该接受边界值', async () => {
      const rules = createSortRule(false);
      const validatorRule = rules.find(rule => 'validator' in rule);

      if (validatorRule && 'validator' in validatorRule) {
        // 测试最小值
        await new Promise<void>((resolve, reject) => {
          validatorRule.validator!({} as any, SORT_MIN, (error?: Error) => {
            if (error) reject(error);
            else resolve();
          });
        });

        // 测试最大值
        await new Promise<void>((resolve, reject) => {
          validatorRule.validator!({} as any, SORT_MAX, (error?: Error) => {
            if (error) reject(error);
            else resolve();
          });
        });
      }
    });
  });
});

