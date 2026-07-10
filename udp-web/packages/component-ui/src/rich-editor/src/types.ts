import type {
  IEditorConfig,
  IToolbarConfig,
  IDomEditor,
} from '@wangeditor-next/editor';

// 富文本编辑器模式
export type EditorMode = 'default' | 'simple';

// 插入函数类型
export type InsertFnType = (url: string, alt: string, href: string) => void;

// 富文本编辑器属性
export interface RichEditorProps {
  // 编辑器内容
  modelValue: string;
  // 编辑器高度
  height?: string;
  // 编辑器宽度
  width?: string;
  // 是否只读
  readOnly?: boolean;
  // 编辑器模式
  mode?: EditorMode;
  // 工具栏配置
  toolbarConfig?: Partial<IToolbarConfig>;
  // 编辑器配置
  editorConfig?: Partial<IEditorConfig>;
  // 是否显示工具栏
  showToolbar?: boolean;
  // 上传URL地址
  uploadUrl?: string;
  // 访问令牌
  accessToken?: string;
  // 是否启用 Word 导入功能
  enableWordImport?: boolean;
  /** 文件预览函数：传入 fileId，返回 blob URL。编辑态图片/视频显示需要 */
  previewFn?: (fileId: string) => Promise<string>;
}

// 富文本编辑器实例暴露的方法
export interface RichEditorMethods {
  // 获取编辑器内容
  getContent: () => string;
  // 设置编辑器内容
  setContent: (html: string) => void;
  // 禁用编辑器
  disable: () => void;
  // 启用编辑器
  enable: () => void;
  // 获取编辑器实例
  getEditor: () => IDomEditor | undefined;
  /** 获取"干净"的 HTML 内容（blob URL → ID 引用），用于保存到后端 */
  getContentForSave: () => string;
  /** 设置内容并处理编辑回显（ID 引用 → blob URL），所有图片加载完成后 resolve */
  setPreviewContent: (html: string) => Promise<void>;
}
