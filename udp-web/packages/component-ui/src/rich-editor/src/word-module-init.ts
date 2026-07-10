import { Boot } from '@wangeditor-next/editor';
// @ts-ignore
import wordModule from 'wang-editor-next-plugin-import-from-word';

// 注册 Word 导入插件 - 要在创建编辑器之前注册，且只能注册一次，不可重复注册
let isRegistered = false;
let registrationFailed = false;

export function initWordModule() {
  if (!isRegistered && !registrationFailed) {
    try {
      Boot.registerModule(wordModule);
      isRegistered = true;
      console.log('Word导入插件注册成功');
    } catch (error) {
      registrationFailed = true;
      console.error('Word导入插件注册失败:', error);
    }
  }
}

export function isWordModuleAvailable() {
  return isRegistered && !registrationFailed;
}