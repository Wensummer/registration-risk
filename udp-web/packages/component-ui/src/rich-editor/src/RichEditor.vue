<script setup lang="ts">
import type { IDomEditor, IEditorConfig } from '@wangeditor-next/editor';
import { initWordModule, isWordModuleAvailable } from './word-module-init';

import type { InsertFnType, RichEditorMethods, RichEditorProps } from './types';

import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue';

import { Editor, Toolbar } from '@wangeditor-next/editor-for-vue';
import { ElLoading, ElMessage } from 'element-plus';

import '@wangeditor-next/editor/dist/css/style.css';

// 定义组件属性
const props = withDefaults(defineProps<RichEditorProps>(), {
  height: '300px',
  width: '100%',
  readOnly: false,
  mode: 'default',
  showToolbar: true,
  toolbarConfig: () => ({ excludeKeys: [] }),
  editorConfig: () => ({ placeholder: '请输入内容...' }),
  uploadUrl: '',
  accessToken: '',
  enableWordImport: true,
  previewFn: undefined,
});

// 初始化Word模块（如果启用了Word导入功能）
if (props.enableWordImport) {
  initWordModule();
}

// 定义事件
const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'change', value: string): void;
  (e: 'created', editor: IDomEditor): void;
}>();

// 编辑器实例，必须用shallowRef
const editorRef = shallowRef<IDomEditor>();
// 内容HTML
const valueHtml = ref(props.modelValue || '<p></p>');

// Loading 遮罩与上传计数（最小化实现）
const containerRef = ref<HTMLElement | null>(null);
const uploadingCount = ref(0);
const wordImportingCount = ref(0); // Word导入计数
let loadingInstance: any | null = null;
let wordImportSuccessTimer: any = null; // Word导入成功提示的防抖定时器
let lastErrorMessage = ''; // 记录最后一个错误消息，避免重复提示
let errorDebounceTimer: any = null; // 错误提示防抖定时器

// blobUrl → fileId 映射表（用于保存时替换回 ID 引用）
const blobUrlMap = new Map<string, string>();
// fileId → blobUrl 映射表（反向，用于去重和回显）
const fileIdToBlobUrl = new Map<string, string>();
// 是否正在内部更新 HTML（防止 watch 循环）
let isInternalHtmlUpdate = false;

const openLoading = (text: string) => {
  if (!containerRef.value) return;
  if (loadingInstance) return;
  loadingInstance = ElLoading.service({
    target: containerRef.value,
    lock: true,
    text,
    background: 'rgba(0,0,0,0.25)',
  });
};

const updateLoading = (text: string) => {
  // @ts-ignore - setText 在运行时可用
  loadingInstance?.setText?.(text);
};

const closeLoading = () => {
  loadingInstance?.close?.();
  loadingInstance = null;
};

const incUpload = (text: string) => {
  uploadingCount.value += 1;
  if (uploadingCount.value === 1) openLoading(text);
};

const decUpload = () => {
  uploadingCount.value = Math.max(0, uploadingCount.value - 1);
  if (uploadingCount.value === 0) closeLoading();
};

// Word导入专用的loading管理
const incWordImport = () => {
  wordImportingCount.value += 1;
  if (wordImportingCount.value === 1) {
    openLoading('正在导入Word文档...');
  }
  // 清除之前的成功提示定时器
  if (wordImportSuccessTimer) {
    clearTimeout(wordImportSuccessTimer);
    wordImportSuccessTimer = null;
  }
};

const decWordImport = () => {
  wordImportingCount.value = Math.max(0, wordImportingCount.value - 1);
  if (wordImportingCount.value === 0) {
    // 延迟显示成功提示，避免多次弹出
    wordImportSuccessTimer = setTimeout(() => {
      closeLoading();
      ElMessage.success('Word文档导入成功');
    }, 200); // 200ms延迟，确保所有上传都完成
  }
};

// 监听属性变化
watch(
  () => props.modelValue,
  (val) => {
    if (val !== valueHtml.value && val !== undefined) {
      valueHtml.value = val;
    }
  },
);

// 监听内容变化
watch(
  () => valueHtml.value,
  (val) => {
    if (isInternalHtmlUpdate) return; // 内部更新不 emit，防止循环
    emit('update:modelValue', val);
    emit('change', val);
  },
);

// 监听只读状态变化
watch(
  () => props.readOnly,
  (val) => {
    if (editorRef.value) {
      if (val) {
        editorRef.value.disable();
      } else {
        editorRef.value.enable();
      }
    }
  },
);

// 自定义图片插入处理
const customImageInsert = (res: any, insertFn: InsertFnType) => {
  try {
    // 根据API文档的返回格式进行适配: { code: 0, msg: "", data: "文件URL" }
    if (res.code === 0 && res.data) {
      // 图片URL在data字段中
      const url = res.data.fileUrl;
      const alt = '';
      const href = '';

      insertFn(url, alt, href);
      ElMessage.success('图片上传成功');
    } else {
      console.error('上传成功但返回格式异常:', res);
      ElMessage.error(res.msg || '图片上传失败：返回数据格式异常');
    }
  } catch (error) {
    console.error('处理图片插入失败:', error);
    ElMessage.error('图片处理失败');
  }
};

// 自定义校验链接
const customCheckLinkFn = (
  _text: string,
  url: string,
): boolean | string | undefined => {
  // TS 语法

  if (!url) {
    ElMessage.warning('请输入链接地址');
    return;
  }
  if (url.indexOf('http') !== 0) {
    ElMessage.warning('链接必须以 http/https 开头');
    return '链接必须以 http/https 开头';
  }
  return true;

  // 返回值有三种选择：
  // 1. 返回 true ，说明检查通过，编辑器将正常插入链接
  // 2. 返回一个字符串，说明检查未通过，编辑器会阻止插入。会 alert 出错误信息（即返回的字符串）
  // 3. 返回 undefined（即没有任何返回），说明检查未通过，编辑器会阻止插入。但不会提示任何信息
};

// 自定义转换链接 url
const customParseLinkUrl = (url: string): string => {
  // TS 语法

  if (url.indexOf('http') !== 0) {
    return `http://${url}`;
  }
  return url;
};

// 自定义视频插入处理
const customVideoInsert = (
  res: any,
  insertFn: (url: string, poster?: string) => void,
) => {
  try {
    // 根据API文档的返回格式进行适配: { code: 0, msg: "", data: "文件URL" }
    if (res.code === 0 && res.data) {
      // 视频URL在data字段中
      const url = res.data.fileUrl;
      // 无封面图
      const poster = '';

      insertFn(url, poster);
      ElMessage.success('视频上传成功');
    } else {
      ElMessage.error(res.msg || '视频上传失败：返回数据格式异常');
    }
  } catch (error) {
    ElMessage.error('视频处理失败');
  }
};

// 创建编辑器配置
const editorConfigWithUpload = computed<Partial<IEditorConfig>>(() => {
  // 使用外部传入的上传URL，如果没有则使用默认值
  const finalUploadUrl = props.uploadUrl || '/api/common/upload/file';

  const config: Partial<IEditorConfig> = {
    ...props.editorConfig,
    MENU_CONF: {
      ...props.editorConfig?.MENU_CONF,
      // 图片上传配置
      uploadImage: {
        customUpload: async (
          file: File,
          insertFn: (url: string, alt: string, href: string) => void,
        ) => {
          try {
            // 显示上传进度
            incUpload('正在上传图片...');

            // 构建表单数据
            const formData = new FormData();
            formData.append('file', file);
            formData.append('source', 'minio');

            // 发送上传请求
            const finalUploadUrl = props.uploadUrl || '/api/common/upload/file';
            const response = await fetch(finalUploadUrl, {
              method: 'POST',
              body: formData,
              headers: {
                ...(props.accessToken ? { Satoken: props.accessToken } : {}),
              },
            });

            if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();

            if (result.code === 0 && result.data?.fileUrl) {
              const fileInfo = result.data;
              const fileId = fileInfo.id;

              if (props.previewFn && fileId) {
                // 新流程：fetch blob URL 插入编辑器
                const blobUrl = await props.previewFn(fileId);
                blobUrlMap.set(blobUrl, fileId);
                fileIdToBlobUrl.set(fileId, blobUrl);
                insertFn(blobUrl, '', '');
              } else {
                // 兼容旧流程：直接用 fileUrl
                insertFn(fileInfo.fileUrl, '', '');
              }

              ElMessage.success('图片上传成功');
            } else {
              ElMessage.error(result.msg || '图片上传失败');
              throw new Error(result.msg || '上传失败');
            }
          } catch (error: any) {
            ElMessage.error(`图片上传失败: ${error.message || '未知错误'}`);
            throw error;
          } finally {
            // 关闭进度提示
            decUpload();
          }
        },
        // 文件大小限制：20MB
        maxFileSize: 20 * 1024 * 1024,
        // 最多可上传10张图片
        maxNumberOfFiles: 10,
        // 允许的文件类型
        allowedFileTypes: [
          'image/jpeg',
          'image/png',
          'image/gif',
          'image/webp',
        ],
        // 小于 100KB 的图片转换为 base64
        base64LimitSize: 100 * 1024,
      } as any,
      // 视频上传配置
      uploadVideo: {
        customUpload: async (file: File, insertFn: (url: string) => void) => {
          try {
            // 显示上传进度
            incUpload('正在上传视频...');

            // 构建表单数据
            const formData = new FormData();
            formData.append('file', file);
            formData.append('source', 'minio');

            // 发送上传请求
            const finalUploadUrl = props.uploadUrl || '/api/common/upload/file';
            const response = await fetch(finalUploadUrl, {
              method: 'POST',
              body: formData,
              headers: {
                ...(props.accessToken ? { Satoken: props.accessToken } : {}),
              },
            });

            if (!response.ok) {
              throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();

            if (result.code === 0 && result.data?.fileUrl) {
              const fileInfo = result.data;
              const fileId = fileInfo.id;

              if (props.previewFn && fileId) {
                // 新流程：fetch blob URL 插入编辑器
                const blobUrl = await props.previewFn(fileId);
                blobUrlMap.set(blobUrl, fileId);
                fileIdToBlobUrl.set(fileId, blobUrl);
                insertFn(blobUrl);
              } else {
                // 兼容旧流程：直接用 fileUrl
                insertFn(fileInfo.fileUrl);
              }

              ElMessage.success('视频上传成功');
            } else {
              ElMessage.error(result.msg || '视频上传失败');
              throw new Error(result.msg || '上传失败');
            }
          } catch (error: any) {
            ElMessage.error(`视频上传失败: ${error.message || '未知错误'}`);
            throw error;
          } finally {
            // 关闭进度提示
            decUpload();
          }
        },
        // 文件大小限制：500MB
        maxFileSize: 500 * 1024 * 1024,
        // 最多可上传2个视频
        maxNumberOfFiles: 2,
        // 允许的文件类型
        allowedFileTypes: ['video/mp4', 'video/webm', 'video/ogg'],
      } as any,
      // 链接校验
      insertLink: {
        checkLink: customCheckLinkFn, // 也支持 async 函数
        parseLinkUrl: customParseLinkUrl, // 也支持 async 函数
      },
      editLink: {
        checkLink: customCheckLinkFn, // 也支持 async 函数
        parseLinkUrl: customParseLinkUrl, // 也支持 async 函数
      },
      // Word 导入配置 - 只有在模块可用时才添加
      ...(props.enableWordImport &&
        isWordModuleAvailable() && {
          importFromWord: {
            server: finalUploadUrl,
            timeout: 60 * 1000,
            fieldName: 'file',
            meta: {
              source: 'minio',
            },
            metaWithUrl: false,
            headers: {
              ...(props.accessToken ? { Satoken: props.accessToken } : {}),
            },
            maxFileSize: 50 * 1024 * 1024,
            maxNumberOfFiles: 1,
            // 自定义上传 - 使用与uploadImage相同的请求方式
            customUpload: async (file: File) => {
              try {
                incWordImport();

                const formData = new FormData();
                formData.append('file', file);
                formData.append('source', 'minio');

                const requestOptions: RequestInit = {
                  method: 'POST',
                  body: formData,
                  headers: {
                    ...(props.accessToken
                      ? { Satoken: props.accessToken }
                      : {}),
                  },
                };

                const response = await fetch(finalUploadUrl, requestOptions);

                if (!response.ok) {
                  throw new Error(`HTTP error! status: ${response.status}`);
                }

                const result = await response.json();

                if (result.code === 0 && result.data?.fileUrl) {
                  decWordImport();
                  return result.data.fileUrl;
                } else {
                  // 导入失败时立即关闭loading并显示错误
                  wordImportingCount.value = 0;
                  closeLoading();
                  ElMessage.error(
                    result.msg || 'Word文档导入失败：返回数据格式异常',
                  );
                  throw new Error(result.msg || 'Word文档导入失败');
                }
              } catch (error: any) {
                // 出错时立即关闭loading并显示错误
                wordImportingCount.value = 0;
                closeLoading();
                ElMessage.error(
                  `Word文档导入出错: ${error.message || '未知错误'}`,
                );
                throw error;
              }
            },
          },
        }),
    },
  };

  return config;
});

// 组件销毁时，销毁编辑器实例
onBeforeUnmount(() => {
  const editor = editorRef.value;
  if (editor) {
    editor.destroy();
  }
  // 组件卸载时确保关闭 Loading
  closeLoading();
  // 清理 blob URL 映射
  blobUrlMap.forEach((_, blobUrl) => URL.revokeObjectURL(blobUrl));
  blobUrlMap.clear();
  fileIdToBlobUrl.clear();
  // 清理Word导入定时器
  if (wordImportSuccessTimer) {
    clearTimeout(wordImportSuccessTimer);
    wordImportSuccessTimer = null;
  }
  // 清理错误防抖定时器
  if (errorDebounceTimer) {
    clearTimeout(errorDebounceTimer);
    errorDebounceTimer = null;
  }
});

// 编辑器创建完成时的回调
const handleCreated = (editor: IDomEditor) => {
  editorRef.value = editor;
  emit('created', editor);

  // 如果是只读模式，禁用编辑器
  if (props.readOnly) {
    nextTick(() => {
      editor.disable();
    });
  }

  // 添加错误监听 - 直接在这里监听所有未捕获的错误
  const handleError = (event: any) => {
    console.error('全局错误捕获:', event.error || event.reason);
    if (
      event.error?.message?.includes('Not implemented') ||
      event.reason?.message?.includes('Not implemented')
    ) {
      ElMessage.error('Word文档导入功能出现错误');
    }
  };

  /**
   * 判断错误是否来自 Word 导入插件
   */
  const isFromWordPlugin = (event: PromiseRejectionEvent) => {
    const currentStack = new Error().stack || '';
    const reasonStr = String(event.reason);
    return currentStack.includes('wang-editor-next-plugin-import-from-word') ||
      reasonStr.includes('wang-editor-next-plugin-import-from-word') ||
      event.reason?.stack?.includes('wang-editor-next-plugin-import-from-word');
  };

  /**
   * 防抖显示 Word 导入错误消息
   */
  const handleWordImportError = (errorId: string) => {
    if (lastErrorMessage === errorId) return;
    lastErrorMessage = errorId;

    if (errorDebounceTimer) clearTimeout(errorDebounceTimer);
    errorDebounceTimer = setTimeout(() => { lastErrorMessage = ''; }, 1000);

    if (wordImportingCount.value > 0) {
      wordImportingCount.value = 0;
      closeLoading();
    }
    ElMessage.error('Word文档导入功能出现错误，请检查文档格式或文件大小');
  };

  const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
    const fromWord = isFromWordPlugin(event);
    const errorId = `${event.reason?.message || 'undefined'}_${fromWord}`;

    if (event.reason) {
      const isNotImplemented = event.reason?.message?.includes('Not implemented') ||
        String(event.reason).includes('Not implemented');
      const hasWordStack = event.reason?.stack?.includes('wang-editor-next-plugin-import-from-word') ||
        String(event.reason).includes('wang-editor-next-plugin-import-from-word');

      if (isNotImplemented || hasWordStack || fromWord) {
        handleWordImportError(errorId);
      }
    } else if (fromWord) {
      handleWordImportError(errorId);
    }
  };

  // 添加多种错误监听
  window.addEventListener('error', handleError);
  window.addEventListener('unhandledrejection', handleUnhandledRejection);

  // 在编辑器销毁时移除监听器
  const originalDestroy = editor.destroy.bind(editor);
  editor.destroy = () => {
    window.removeEventListener('error', handleError);
    window.removeEventListener('unhandledrejection', handleUnhandledRejection);
    originalDestroy();
  };
};

// 暴露方法给父组件
defineExpose<RichEditorMethods>({
  getContent: () => valueHtml.value,
  setContent: (html: string) => {
    valueHtml.value = html;
  },
  disable: () => {
    if (editorRef.value) {
      editorRef.value.disable();
    }
  },
  enable: () => {
    if (editorRef.value) {
      editorRef.value.enable();
    }
  },
  getEditor: () => editorRef.value,
  /** 获取"干净"的 HTML 内容（blob URL → ID 引用），用于保存 */
  getContentForSave: () => {
    let html = valueHtml.value;
    blobUrlMap.forEach((fileId, blobUrl) => {
      html = html.replaceAll(blobUrl, `/api/common/preview/file?id=${fileId}`);
    });
    return html;
  },
  /** 设置内容并处理编辑回显（ID 引用 → blob URL） */
  setPreviewContent: async (html: string) => {
    if (!props.previewFn || !html) {
      valueHtml.value = html;
      return;
    }

    // 解析 HTML，找出所有需要转换的 id
    const idPattern = /\/api\/common\/preview\/file\?id=([^"'\s]+)/g;
    const matches = [...html.matchAll(idPattern)];
    const uniqueIds = [...new Set(matches.map(m => m[1]))];

    if (uniqueIds.length === 0) {
      valueHtml.value = html;
      return;
    }

    // 批量 fetch blob URL
    const blobResults = await Promise.allSettled(
      uniqueIds.map(async (id) => {
        if (fileIdToBlobUrl.has(id)) {
          return { id, blobUrl: fileIdToBlobUrl.get(id)! };
        }
        const blobUrl = await props.previewFn!(id);
        blobUrlMap.set(blobUrl, id);
        fileIdToBlobUrl.set(id, blobUrl);
        return { id, blobUrl };
      }),
    );

    // 替换 HTML 中的 ID URL 为 blob URL
    let processedHtml = html;
    blobResults.forEach((result) => {
      if (result.status === 'fulfilled') {
        const { id, blobUrl } = result.value;
        processedHtml = processedHtml.replaceAll(
          `/api/common/preview/file?id=${id}`,
          blobUrl,
        );
      }
    });

    // 设置到编辑器（跳过 watch emit）
    isInternalHtmlUpdate = true;
    valueHtml.value = processedHtml;
    await nextTick();
    isInternalHtmlUpdate = false;
  },
});

// 工具栏配置（支持 Word 导入）
const toolbarConfigWithWord = computed(() => {
  try {
    if (!props.enableWordImport || !isWordModuleAvailable()) {
      return props.toolbarConfig;
    }

    return {
      ...props.toolbarConfig,
      insertKeys: {
        index: 999, // 放到最后位置
        keys: ['importFromWord'],
        ...props.toolbarConfig?.insertKeys,
      },
    };
  } catch (error) {
    console.error('工具栏配置错误:', error);
    ElMessage.error('富文本编辑器配置出错');
    return props.toolbarConfig; // 回退到基础配置
  }
});

// 在组件挂载后，初始化编辑器
onMounted(() => {
  // 初始化配置已在computed中处理
});
</script>

<template>
  <div
    class="rich-editor-container"
    :style="{ width: props.width }"
    ref="containerRef"
  >
    <Toolbar
      v-if="showToolbar"
      class="rich-editor-toolbar"
      :editor="editorRef"
      :default-config="toolbarConfigWithWord"
      :mode="mode"
    />
    <Editor
      class="rich-editor-content"
      :style="{ height: props.height }"
      v-model="valueHtml"
      :default-config="editorConfigWithUpload"
      :mode="mode"
      @on-created="handleCreated"
    />
  </div>
</template>

<style scoped>
.rich-editor-container {
  position: relative;
  overflow: hidden;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
}

.rich-editor-toolbar {
  background-color: #f8f8f8;
  border-bottom: 1px solid #e0e0e0;
}

.rich-editor-content {
  overflow-y: auto;
}

/* 确保编辑器内容区域正确显示 */
:deep(.w-e-text-container) {
  z-index: 10 !important;
}

/* 确保工具栏正确显示 */
:deep(.w-e-toolbar) {
  z-index: 11 !important;
}

/* 确保下拉菜单正确显示 */
:deep(.w-e-menu-panel) {
  z-index: 12 !important;
}

/* 修复链接样式被全局CSS覆盖的问题 */
:deep(.w-e-text-container) a {
  color: #1890ff !important;
  text-decoration: underline !important;
}

:deep(.w-e-text-container) a:hover {
  color: #40a9ff !important;
  text-decoration: underline !important;
}

:deep(.w-e-text-container) a:visited {
  color: #722ed1 !important;
  text-decoration: underline !important;
}

/* 深色模式适配 */
:global(.dark .rich-editor-container) {
  border-color: #3a3a3a;
}

:global(.dark .rich-editor-toolbar) {
  background-color: #333;
  border-bottom-color: #3a3a3a;
}

/* 添加wangEditor深色模式变量 */
:global(html.dark) {
  /* 编辑器变量 - 参考wangEditor文档 */
  --w-e-textarea-bg-color: #1e1e1e;
  --w-e-textarea-color: #e0e0e0;
  --w-e-textarea-border-color: #3a3a3a;
  --w-e-textarea-slight-border-color: #333;
  --w-e-textarea-slight-color: #d4d4d4;
  --w-e-textarea-slight-bg-color: #2d2d2d;
  --w-e-textarea-selected-border-color: #678eff;
  --w-e-textarea-handler-bg-color: #2d2d2d;

  /* 工具栏变量 */
  --w-e-toolbar-color: #e0e0e0;
  --w-e-toolbar-bg-color: #333;
  --w-e-toolbar-active-color: #fff;
  --w-e-toolbar-active-bg-color: #444;
  --w-e-toolbar-disabled-color: #666;
  --w-e-toolbar-border-color: #3a3a3a;

  /* 下拉菜单变量 */
  --w-e-dropdown-item-hover-bg-color: #2d2d2d;
  --w-e-dropdown-item-hover-color: #fff;
  --w-e-panel-bg-color: #333;
  --w-e-panel-color: #e0e0e0;
  --w-e-panel-border-color: #3a3a3a;
  --w-e-modal-button-bg-color: #444;
  --w-e-modal-button-hover-bg-color: #555;
}
</style>
