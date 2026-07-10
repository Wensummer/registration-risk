<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue';
import { EditorState } from '@codemirror/state';
import {
  EditorView,
  lineNumbers,
  highlightActiveLineGutter,
  highlightSpecialChars,
  drawSelection,
  dropCursor,
  rectangularSelection,
  crosshairCursor,
  highlightActiveLine,
  keymap,
  tooltips,
} from '@codemirror/view';
import {
  foldGutter,
  indentOnInput,
  syntaxHighlighting,
  defaultHighlightStyle,
  bracketMatching,
  foldKeymap,
} from '@codemirror/language';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search';
import { autocompletion, completionKeymap } from '@codemirror/autocomplete';
import { lintKeymap } from '@codemirror/lint';
import { javascript } from '@codemirror/lang-javascript';
import { sql } from '@codemirror/lang-sql';
import { json } from '@codemirror/lang-json';
import { java } from '@codemirror/lang-java';
import { xml } from '@codemirror/lang-xml';
import type { CodeLanguage } from './types';

// 创建我们自己的基本设置
const basicSetupExtensions = [
  lineNumbers(),
  highlightActiveLineGutter(),
  highlightSpecialChars(),
  history(),
  drawSelection(),
  dropCursor(),
  EditorState.allowMultipleSelections.of(true),
  indentOnInput(),
  syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
  bracketMatching(),
  // Use default autocompletion but ensure the popup has a predictable class for z-index fixes
  autocompletion({
    tooltipClass: () => 'udp-cm-tooltip',
  }),
  rectangularSelection(),
  crosshairCursor(),
  highlightActiveLine(),
  highlightSelectionMatches(),
  keymap.of([
    ...defaultKeymap,
    ...historyKeymap,
    ...foldKeymap,
    ...searchKeymap,
    ...completionKeymap,
    ...lintKeymap,
  ]),
];

// 定义组件属性
const props = withDefaults(
  defineProps<{
    modelValue: string | undefined;
    language?: CodeLanguage;
    height?: string;
    width?: string;
    readOnly?: boolean;
  }>(),
  {
    language: 'javascript',
    height: '100%',
    width: '100%',
    readOnly: false,
  },
);

// 定义事件
const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'change', value: string): void;
}>();

// DOM引用
const editorRef = ref<HTMLElement | null>(null);
// 编辑器实例
let editorView: EditorView | null = null;

// 创建编辑器
const createEditor = () => {
  if (!editorRef.value) return;

  // 选择语言扩展
  let languageExtension;
  switch (props.language) {
    case 'javascript':
      languageExtension = javascript();
      break;
    case 'typescript':
      languageExtension = javascript({ typescript: true });
      break;
    case 'sql':
      languageExtension = sql();
      break;
    case 'json':
      languageExtension = json();
      break;
    case 'java':
      languageExtension = java();
      break;
    case 'xml':
    case 'html':
      languageExtension = xml();
      break;
    case 'vue':
      // Vue文件使用HTML模式，因为包含模板语法
      languageExtension = xml();
      break;
    case 'css':
    case 'yaml':
    case 'properties':
    case 'markdown':
    case 'text':
    default:
      // 对于暂不支持的语言，使用基本的文本模式
      languageExtension = null;
  }

  // 配置扩展 - 使用我们自定义的扩展数组
  const extensions = [
    ...basicSetupExtensions,
    // Ensure tooltips (including autocomplete) are not clipped inside transformed/scrollable containers
    ...(typeof document !== 'undefined'
      ? [
          tooltips({
            parent: document.body,
          }),
        ]
      : []),
    ...(languageExtension ? [languageExtension] : []),
    EditorView.updateListener.of((update) => {
      if (update.docChanged) {
        const value = update.state.doc.toString();
        emit('update:modelValue', value);
        emit('change', value);
      }
    }),
  ];

  // 添加主题样式
  extensions.push(
    EditorView.theme({
      '&': {
        height: props.height,
        width: props.width,
      },
    }),
  );

  // 添加只读模式
  if (props.readOnly) {
    extensions.push(EditorState.readOnly.of(true));
  }

  try {
    // 初始化编辑器状态
    const startState = EditorState.create({
      doc: props.modelValue || '',
      extensions,
    });

    // 创建编辑器视图
    editorView = new EditorView({
      state: startState,
      parent: editorRef.value,
    });
  } catch (error) {
    console.error('创建编辑器时出错:', error);
  }
};

// 更新编辑器内容
const updateContent = () => {
  if (!editorView) return;

  const currentContent = editorView.state.doc.toString();
  const modelValue = props.modelValue || '';
  if (currentContent !== modelValue) {
    editorView.dispatch({
      changes: {
        from: 0,
        to: currentContent.length,
        insert: modelValue,
      },
    });
  }
};

// 监听属性变化
watch(() => props.modelValue, updateContent);
watch(
  () => props.language,
  () => {
    // 当语言变更时，重新创建编辑器
    if (editorView) {
      editorView.destroy();
      editorView = null;
      nextTick(() => {
        createEditor();
      });
    }
  },
);

// 生命周期钩子
onMounted(() => {
  createEditor();
});

onBeforeUnmount(() => {
  if (editorView) {
    editorView.destroy();
    editorView = null;
  }
});

// 暴露方法给父组件
defineExpose({
  focus: () => editorView?.focus(),
  getEditor: () => editorView,
});
</script>

<template>
  <div
    class="code-editor-container"
    :style="{ height: props.height, width: props.width }"
  >
    <div ref="editorRef" class="code-editor"></div>
  </div>
</template>

<style scoped>
.code-editor-container {
  position: relative;
  overflow: hidden;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
}

.code-editor {
  width: 100%;
  height: 100%;
  overflow: auto;
}

:deep(.cm-editor) {
  height: 100%;
}

:deep(.cm-scroller) {
  overflow: auto;
  font-family: monospace;
}

:global(.cm-tooltip),
:global(.udp-cm-tooltip) {
  z-index: 3000 !important;
}
</style>
 