// 支持的编程语言类型
export type CodeLanguage = 
  | 'javascript' 
  | 'typescript'
  | 'sql' 
  | 'json' 
  | 'java' 
  | 'xml' 
  | 'vue'
  | 'html'
  | 'css'
  | 'yaml'
  | 'properties'
  | 'markdown'
  | 'text';

// 编辑器基本配置
export interface CodeEditorProps {
  // 编辑器内容
  modelValue: string | undefined;
  // 编程语言
  language?: CodeLanguage;
  // 是否只读
  readOnly?: boolean;
  // 高度
  height?: string;
  // 宽度
  width?: string;
}

// 编辑器实例暴露的方法
export interface CodeEditorMethods {
  // 获取焦点
  focus: () => void;
  // 获取编辑器实例
  getEditor: () => any;
}
 