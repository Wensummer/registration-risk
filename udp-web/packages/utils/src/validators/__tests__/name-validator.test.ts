/**
 * 名称类校验器单元测试
 */

import { describe, expect, it } from 'vitest';
import { NAME_MAX_LENGTH, NAME_REGEX, createNameRule, isValidName } from '../name-validator';

describe('名称类校验器', () => {
  describe('NAME_REGEX 正则表达式', () => {
    it('应该匹配中文名称', () => {
      expect(NAME_REGEX.test('用户注册流程')).toBe(true);
      expect(NAME_REGEX.test('订单审批流程 V2')).toBe(true);
    });

    it('应该匹配英文名称', () => {
      expect(NAME_REGEX.test('User Registration')).toBe(true);
      expect(NAME_REGEX.test('Invoice Approval')).toBe(true);
    });

    it('应该匹配包含数字的名称', () => {
      expect(NAME_REGEX.test('流程V2')).toBe(true);
      expect(NAME_REGEX.test('2024年度报告')).toBe(true);
    });

    it('应该匹配包含特殊字符的名称', () => {
      expect(NAME_REGEX.test('Invoice Approval & Payment')).toBe(true);
      expect(NAME_REGEX.test('用户@注册')).toBe(true);
      expect(NAME_REGEX.test('订单-审批')).toBe(true);
      expect(NAME_REGEX.test('流程(v1)')).toBe(true);
      expect(NAME_REGEX.test('测试【重要】')).toBe(true);
    });

    it('应该匹配包含空格的名称', () => {
      expect(NAME_REGEX.test('User Registration Process')).toBe(true);
      expect(NAME_REGEX.test('订单 审批 流程')).toBe(true);
    });
  });

  describe('isValidName 函数', () => {
    it('应该返回 true 对于合法的名称', () => {
      expect(isValidName('用户注册流程')).toBe(true);
      expect(isValidName('Invoice & Pay')).toBe(true); // 修正：原来的字符串太长（27字符）
      expect(isValidName('流程V2')).toBe(true);
    });

    it('应该返回 false 对于包含script标签的名称', () => {
      expect(isValidName('<script>alert(1)</script>')).toBe(false);
      expect(isValidName('test<script>')).toBe(false);
    });

    it('应该返回 false 对于包含换行符的名称', () => {
      expect(isValidName('测试\n名称')).toBe(false);
      expect(isValidName('line1\nline2')).toBe(false);
    });

    it('应该返回 false 对于超过长度限制的名称', () => {
      const longName = '测'.repeat(NAME_MAX_LENGTH + 1);
      expect(isValidName(longName)).toBe(false);
    });

    it('应该返回 true 对于等于长度限制的名称', () => {
      const maxLengthName = '测'.repeat(NAME_MAX_LENGTH);
      expect(isValidName(maxLengthName)).toBe(true);
    });

    it('应该返回 true 对于空值', () => {
      expect(isValidName('')).toBe(true);
    });
  });

  describe('createNameRule 函数', () => {
    it('应该生成非必填的校验规则', () => {
      const rules = createNameRule(false);
      expect(rules).toBeInstanceOf(Array);
      expect(rules.length).toBeGreaterThan(0);

      // 检查是否没有 required 规则
      const hasRequiredRule = rules.some(rule => 'required' in rule && rule.required === true);
      expect(hasRequiredRule).toBe(false);
    });

    it('应该生成必填的校验规则', () => {
      const rules = createNameRule(true);
      expect(rules).toBeInstanceOf(Array);
      expect(rules.length).toBeGreaterThan(0);

      // 检查是否有 required 规则
      const hasRequiredRule = rules.some(rule => 'required' in rule && rule.required === true);
      expect(hasRequiredRule).toBe(true);
    });

    it('校验规则应该能够验证合法名称', async () => {
      const rules = createNameRule(false);
      const validatorRule = rules.find(rule => 'validator' in rule);

      if (validatorRule && 'validator' in validatorRule) {
        await new Promise<void>((resolve, reject) => {
          validatorRule.validator!({} as any, '用户注册流程', (error?: Error) => {
            if (error) reject(error);
            else resolve();
          });
        });
      }
    });

    it('校验规则应该能够拒绝包含script标签的名称', async () => {
      const rules = createNameRule(false);
      const validatorRule = rules.find(rule => 'validator' in rule);

      if (validatorRule && 'validator' in validatorRule) {
        await expect(
          new Promise<void>((resolve, reject) => {
            validatorRule.validator!({} as any, '<script>alert(1)</script>', (error?: Error) => {
              if (error) reject(error);
              else resolve();
            });
          })
        ).rejects.toThrow();
      }
    });

    it('校验规则应该能够拒绝包含换行符的名称', async () => {
      const rules = createNameRule(false);
      const validatorRule = rules.find(rule => 'validator' in rule);

      if (validatorRule && 'validator' in validatorRule) {
        await expect(
          new Promise<void>((resolve, reject) => {
            validatorRule.validator!({} as any, 'test\nname', (error?: Error) => {
              if (error) reject(error);
              else resolve();
            });
          })
        ).rejects.toThrow();
      }
    });

    it('校验规则应该能够拒绝超长名称', async () => {
      const rules = createNameRule(false);
      const validatorRule = rules.find(rule => 'validator' in rule);
      const longName = '测'.repeat(NAME_MAX_LENGTH + 1);

      if (validatorRule && 'validator' in validatorRule) {
        await expect(
          new Promise<void>((resolve, reject) => {
            validatorRule.validator!({} as any, longName, (error?: Error) => {
              if (error) reject(error);
              else resolve();
            });
          })
        ).rejects.toThrow();
      }
    });
  });
});

