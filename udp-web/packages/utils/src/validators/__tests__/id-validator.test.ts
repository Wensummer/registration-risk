/**
 * ID类校验器单元测试
 */

import { describe, expect, it } from 'vitest';
import { ID_MAX_LENGTH, ID_REGEX, createIdRule, isValidId } from '../id-validator';

describe('ID类校验器', () => {
  describe('ID_REGEX 正则表达式', () => {
    it('应该匹配以字母开头的ID', () => {
      expect(ID_REGEX.test('userRegistration')).toBe(true);
      expect(ID_REGEX.test('User_Registration')).toBe(true);
      expect(ID_REGEX.test('u')).toBe(true);
    });

    it('应该匹配包含字母、数字、下划线、连字符的ID', () => {
      expect(ID_REGEX.test('user_registration')).toBe(true);
      expect(ID_REGEX.test('invoice-process-2')).toBe(true);
      expect(ID_REGEX.test('orderApproval_v1')).toBe(true);
      expect(ID_REGEX.test('ABC123_def-456')).toBe(true);
    });

    it('不应该匹配以数字开头的ID', () => {
      expect(ID_REGEX.test('1process')).toBe(false);
      expect(ID_REGEX.test('2user')).toBe(false);
    });

    it('不应该匹配包含空格的ID', () => {
      expect(ID_REGEX.test('my process')).toBe(false);
      expect(ID_REGEX.test('user registration')).toBe(false);
    });

    it('不应该匹配包含非法字符的ID', () => {
      expect(ID_REGEX.test('proc@id')).toBe(false);
      expect(ID_REGEX.test('user#name')).toBe(false);
      expect(ID_REGEX.test('test.id')).toBe(false);
      expect(ID_REGEX.test('id(1)')).toBe(false);
    });
  });

  describe('isValidId 函数', () => {
    it('应该返回 true 对于合法的ID', () => {
      expect(isValidId('userRegistration')).toBe(true);
      expect(isValidId('invoice-process-2')).toBe(true);
      expect(isValidId('a')).toBe(true);
    });

    it('应该返回 false 对于非法的ID', () => {
      expect(isValidId('1process')).toBe(false);
      expect(isValidId('my process')).toBe(false);
      expect(isValidId('proc@id')).toBe(false);
    });

    it('应该返回 false 对于超过长度限制的ID', () => {
      const longId = 'a'.repeat(ID_MAX_LENGTH + 1);
      expect(isValidId(longId)).toBe(false);
    });

    it('应该返回 true 对于等于长度限制的ID', () => {
      const maxLengthId = 'a' + 'b'.repeat(ID_MAX_LENGTH - 1);
      expect(isValidId(maxLengthId)).toBe(true);
    });

    it('应该返回 true 对于空值', () => {
      expect(isValidId('')).toBe(true);
    });
  });

  describe('createIdRule 函数', () => {
    it('应该生成非必填的校验规则', () => {
      const rules = createIdRule(false);
      expect(rules).toBeInstanceOf(Array);
      expect(rules.length).toBeGreaterThan(0);

      // 检查是否没有 required 规则
      const hasRequiredRule = rules.some(rule => 'required' in rule && rule.required === true);
      expect(hasRequiredRule).toBe(false);
    });

    it('应该生成必填的校验规则', () => {
      const rules = createIdRule(true);
      expect(rules).toBeInstanceOf(Array);
      expect(rules.length).toBeGreaterThan(0);

      // 检查是否有 required 规则
      const hasRequiredRule = rules.some(rule => 'required' in rule && rule.required === true);
      expect(hasRequiredRule).toBe(true);
    });

    it('校验规则应该能够验证合法ID', async () => {
      const rules = createIdRule(false);
      const validatorRule = rules.find(rule => 'validator' in rule);

      if (validatorRule && 'validator' in validatorRule) {
        await new Promise<void>((resolve, reject) => {
          validatorRule.validator!({} as any, 'userRegistration', (error?: Error) => {
            if (error) reject(error);
            else resolve();
          });
        });
      }
    });

    it('校验规则应该能够拒绝非法ID（数字开头）', async () => {
      const rules = createIdRule(false);
      const validatorRule = rules.find(rule => 'validator' in rule);

      if (validatorRule && 'validator' in validatorRule) {
        await expect(
          new Promise<void>((resolve, reject) => {
            validatorRule.validator!({} as any, '1process', (error?: Error) => {
              if (error) reject(error);
              else resolve();
            });
          })
        ).rejects.toThrow();
      }
    });

    it('校验规则应该能够拒绝超长ID', async () => {
      const rules = createIdRule(false);
      const validatorRule = rules.find(rule => 'validator' in rule);
      const longId = 'a'.repeat(ID_MAX_LENGTH + 1);

      if (validatorRule && 'validator' in validatorRule) {
        await expect(
          new Promise<void>((resolve, reject) => {
            validatorRule.validator!({} as any, longId, (error?: Error) => {
              if (error) reject(error);
              else resolve();
            });
          })
        ).rejects.toThrow();
      }
    });
  });
});

