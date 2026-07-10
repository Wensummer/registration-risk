# CodeEditor 代码编辑器组件

基于 CodeMirror 6 的强大代码编辑器组件，支持多种编程语言和丰富的编辑功能。

## 特性

- 🚀 **基于 CodeMirror 6** - 现代化、高性能的代码编辑器
- 🌐 **多语言支持** - JavaScript、TypeScript、SQL、JSON、Java、XML、Vue、HTML、CSS、YAML、Markdown 等
- ✨ **语法高亮** - 内置多种语言的语法高亮支持
- 🔍 **智能搜索** - 支持正则表达式搜索和替换
- 📝 **代码补全** - 智能代码自动补全
- 📐 **代码折叠** - 支持代码块的折叠/展开
- 🎨 **主题支持** - 现代化的编辑器主题
- ⚡ **轻量级** - 优化的构建大小和性能

## 安装依赖

在使用此组件前，请确保安装必要的 CodeMirror 依赖：

```bash
# 核心依赖
pnpm add @codemirror/state @codemirror/view @codemirror/language

# 语言支持
pnpm add @codemirror/lang-javascript @codemirror/lang-sql @codemirror/lang-json @codemirror/lang-java @codemirror/lang-xml

# 功能扩展
pnpm add @codemirror/commands @codemirror/search @codemirror/autocomplete @codemirror/lint
```

## 基础使用

### 1. 导入组件

```typescript
import { CodeEditor } from '@udp/component-ui';
```

### 2. 基础示例

```vue
<template>
  <CodeEditor
    v-model="code"
    language="javascript"
    height="400px"
    width="100%"
    :readOnly="false"
    @change="handleCodeChange"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const code = ref(`function hello() {
  console.log('Hello, World!');
}`);

const handleCodeChange = (value: string) => {
  console.log('代码变更:', value);
};
</script>
```

## 支持的语言

| 语言 | 类型标识 | 说明 |
|------|----------|------|
| JavaScript | `javascript` | JavaScript 语法支持 |
| TypeScript | `typescript` | TypeScript 语法支持 |
| SQL | `sql` | SQL 查询语言支持 |
| JSON | `json` | JSON 数据格式支持 |
| Java | `java` | Java 编程语言支持 |
| XML | `xml` | XML 标记语言支持 |
| Vue | `vue` | Vue 组件文件支持 |
| HTML | `html` | HTML 标记语言支持 |
| CSS | `css` | CSS 样式表支持 |
| YAML | `yaml` | YAML 配置文件支持 |
| Properties | `properties` | Properties 配置文件支持 |
| Markdown | `markdown` | Markdown 文档支持 |
| Plain Text | `text` | 纯文本支持 |

## API 参考

### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `modelValue` | `string \| undefined` | `undefined` | 编辑器内容，支持 v-model 双向绑定 |
| `language` | `CodeLanguage` | `'javascript'` | 编程语言类型 |
| `height` | `string` | `'100%'` | 编辑器高度 |
| `width` | `string` | `'100%'` | 编辑器宽度 |
| `readOnly` | `boolean` | `false` | 是否为只读模式 |

### 事件

| 事件名 | 参数 | 说明 |
|--------|------|------|
| `update:modelValue` | `value: string` | 内容变更时触发，用于 v-model |
| `change` | `value: string` | 代码变更时触发 |

### 方法

通过 `ref` 调用组件暴露的方法：

```vue
<template>
  <CodeEditor
    ref="editorRef"
    v-model="code"
    language="typescript"
  />
  <button @click="focusEditor">聚焦编辑器</button>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { CodeEditorMethods } from '@udp/component-ui';

const editorRef = ref<CodeEditorMethods>();
const code = ref('');

const focusEditor = () => {
  editorRef.value?.focus();
};
</script>
```

## 使用示例

### 1. JSON 编辑器

```vue
<template>
  <div class="json-editor">
    <h3>JSON 数据编辑器</h3>
    <CodeEditor
      v-model="jsonData"
      language="json"
      height="300px"
      @change="validateJson"
    />
    <div v-if="jsonError" class="error">{{ jsonError }}</div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const jsonData = ref(`{
  "name": "示例应用",
  "version": "1.0.0",
  "description": "这是一个示例配置"
}`);

const jsonError = ref('');

const validateJson = (value: string) => {
  try {
    JSON.parse(value);
    jsonError.value = '';
  } catch (error) {
    jsonError.value = 'JSON 格式错误';
  }
};
</script>
```

### 2. SQL 查询编辑器

```vue
<template>
  <div class="sql-editor">
    <h3>SQL 查询编辑器</h3>
    <CodeEditor
      v-model="sqlQuery"
      language="sql"
      height="400px"
    />
    <button @click="executeQuery">执行查询</button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const sqlQuery = ref(`SELECT 
  u.id,
  u.name,
  u.email,
  COUNT(o.id) as order_count
FROM users u
LEFT JOIN orders o ON u.id = o.user_id
GROUP BY u.id, u.name, u.email
ORDER BY order_count DESC;`);

const executeQuery = () => {
  console.log('执行 SQL:', sqlQuery.value);
  // 这里可以添加实际的数据库查询逻辑
};
</script>
```

### 3. Vue 组件编辑器

```vue
<template>
  <div class="vue-editor">
    <h3>Vue 组件编辑器</h3>
    <CodeEditor
      v-model="vueCode"
      language="vue"
      height="500px"
      :readOnly="false"
      @change="handleCodeChange"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const vueCode = ref(`<template>
  <div class="example">
    <h1>{{ title }}</h1>
    <button @click="handleClick">点击我</button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const title = ref('Vue 组件示例');

const handleClick = () => {
  console.log('按钮被点击了');
};
</script>

<style scoped>
.example {
  padding: 20px;
}

h1 {
  color: #42b983;
}
</style>`);

const handleCodeChange = (value: string) => {
  console.log('Vue 代码变更:', value);
};
</script>
```

### 4. 只读配置查看器

```vue
<template>
  <div class="config-viewer">
    <h3>配置文件查看器</h3>
    <CodeEditor
      v-model="configContent"
      language="yaml"
      height="400px"
      :readOnly="true"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const configContent = ref(`# 应用配置
app:
  name: "UDP 应用"
  version: "8.1.0"
  debug: false

database:
  host: "localhost"
  port: 5432
  name: "udp_db"

server:
  port: 3000
  cors: true`);
</script>
```

## 高级用法

### 1. 自定义主题样式

```vue
<template>
  <div class="custom-editor">
    <CodeEditor
      v-model="code"
      language="javascript"
      height="400px"
      class="dark-theme"
    />
  </div>
</template>

<style scoped>
.dark-theme :deep(.cm-editor) {
  background-color: #1e1e1e;
  color: #d4d4d4;
}

.dark-theme :deep(.cm-gutters) {
  background-color: #2d2d2d;
  color: #858585;
  border: none;
}

.dark-theme :deep(.cm-activeLineGutter) {
  background-color: #2d2d2d;
}

.dark-theme :deep(.cm-activeLine) {
  background-color: #2a2d2e;
}
</style>
```

### 2. 响应式编辑器

```vue
<template>
  <div class="responsive-editor">
    <CodeEditor
      v-model="code"
      language="typescript"
      :height="editorHeight"
      :width="editorWidth"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

const code = ref('');
const windowSize = ref({
  width: window.innerWidth,
  height: window.innerHeight,
});

const editorHeight = computed(() => {
  return `${Math.max(300, windowSize.value.height - 200)}px`;
});

const editorWidth = computed(() => {
  return windowSize.value.width > 768 ? '100%' : '100%';
});

// 监听窗口大小变化
window.addEventListener('resize', () => {
  windowSize.value = {
    width: window.innerWidth,
    height: window.innerHeight,
  };
});
</script>
```

## 最佳实践

### 1. 性能优化

- 对于大型文件，考虑使用虚拟滚动
- 避免频繁的语言切换
- 合理设置编辑器的高度和宽度

### 2. 用户体验

- 提供语法错误提示
- 添加代码格式化功能
- 支持快捷键操作

### 3. 错误处理

```vue
<script setup lang="ts">
import { ref } from 'vue';

const handleEditorError = (error: Error) => {
  console.error('编辑器错误:', error);
  // 可以显示用户友好的错误信息
};

// 在组件中使用
<CodeEditor
  v-model="code"
  @error="handleEditorError"
/>
</script>
```

## 常见问题

### Q: 如何添加自定义语言支持？

A: 目前组件支持的语言有限，如需支持其他语言，可以：

1. 安装对应的 `@codemirror/lang-*` 包
2. 在 `CodeEditor.vue` 的 `createEditor` 方法中添加语言扩展
3. 在 `types.ts` 中更新 `CodeLanguage` 类型

### Q: 如何禁用某些编辑器功能？

A: 可以通过修改 `basicSetupExtensions` 数组来禁用不需要的功能：

```typescript
// 移除代码补全
const basicSetupExtensions = [
  lineNumbers(),
  highlightActiveLineGutter(),
  // 移除 autocompletion()
  // ... 其他扩展
];
```

### Q: 如何实现代码格式化？

A: 可以集成 Prettier 或其他格式化工具：

```vue
<script setup lang="ts">
import prettier from 'prettier/standalone';
import parserBabel from 'prettier/parser-babel';

const formatCode = async () => {
  try {
    const formatted = await prettier.format(code.value, {
      parser: 'babel',
      plugins: [parserBabel],
      semi: true,
      singleQuote: true,
    });
    code.value = formatted;
  } catch (error) {
    console.error('代码格式化失败:', error);
  }
};
</script>
```

## 许可证

MIT License

## 更新日志

### v8.1.0

- 初始版本发布
- 支持多种编程语言
- 基于 CodeMirror 6 实现
- 提供完整的 TypeScript 类型支持