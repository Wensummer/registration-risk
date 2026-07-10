# UDP UI 快速开始

## 安装

```bash
pnpm add @udp/ui
```

## 完整引入

在 `main.ts` 中完整引入组件库：

```typescript
import { createApp } from 'vue';
import UDPUI from '@udp/ui';
// 样式会自动导入，无需手动引入

import App from './App.vue';

const app = createApp(App);
app.use(UDPUI);
app.mount('#app');
```

完整引入后，可以直接在组件中使用：

```vue
<template>
  <UdpButton type="primary">主要按钮</UdpButton>
  <UdpInput v-model="value" placeholder="请输入内容" />
  <UdpSelect v-model="select" :options="options" />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value = ref('');
const select = ref('');
const options = [
  { value: '1', label: '选项1' },
  { value: '2', label: '选项2' },
];
</script>
```

## 按需引入

使用 unplugin-vue-components 和 unplugin-auto-import 实现按需引入：

### 1. 配置 Vite

在 `vite.config.ts` 中配置：

```typescript
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import Components from 'unplugin-vue-components/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';

export default defineConfig({
  plugins: [
    vue(),
    Components({
      resolvers: [
        // Element Plus 组件自动引入
        ElementPlusResolver(),
        // UDP UI 组件自动引入
        (componentName) => {
          if (componentName.startsWith('Udp')) {
            return {
              name: componentName,
              from: '@udp/ui',
            };
          }
        },
      ],
    }),
  ],
});
```

### 2. 配置 TypeScript

在 `tsconfig.json` 中添加：

```json
{
  "compilerOptions": {
    "types": [
      "unplugin-vue-components/resolvers"
    ]
  }
}
```

### 3. 使用组件

配置完成后，直接使用组件即可，无需手动引入：

```vue
<template>
  <UdpButton type="primary">主要按钮</UdpButton>
  <UdpInput v-model="value" placeholder="请输入内容" />
  <UdpSelect v-model="select" :options="options" />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value = ref('');
const select = ref('');
const options = [
  { value: '1', label: '选项1' },
  { value: '2', label: '选项2' },
];
</script>
```

## 手动按需引入

如果不使用自动导入插件，可以手动按需引入：

```vue
<template>
  <UdpButton type="primary">主要按钮</UdpButton>
</template>

<script setup lang="ts">
import { UdpButton } from '@udp/ui';
</script>
```

## 主题配置

UDP UI 会自动适配 UDP 主题系统，无需额外配置。

### 切换主题

主题切换会自动应用到所有组件：

```typescript
import { usePreferences } from '@udp/preferences';

const { setTheme } = usePreferences();

// 切换到亮色主题
setTheme('light');

// 切换到暗色主题
setTheme('dark');

// 切换主题预设
setTheme('violet');
```

### 自定义主题变量

通过修改 CSS 变量自定义主题：

```css
:root {
  --primary: 217 86% 54%;
  --success: 156 84% 42%;
  --warning: 21 96% 64%;
  --destructive: 9 100% 65%;
  --radius: 8px;
}
```

## 使用 Composables

### useElementTheme

手动更新 Element Plus 主题变量：

```vue
<script setup lang="ts">
import { onMounted } from 'vue';
import { useElementTheme } from '@udp/ui';

const { updateThemeVariables } = useElementTheme();

onMounted(() => {
  // 手动触发主题更新
  updateThemeVariables();
});
</script>
```

### useDarkMode

控制暗色模式：

```vue
<script setup lang="ts">
import { useDarkMode } from '@udp/ui';

const { isDark, updateElementDarkMode } = useDarkMode();

// 切换暗色模式
const toggleDark = () => {
  updateElementDarkMode(!isDark.value);
};
</script>
```

## 常用组件示例

### 表单

```vue
<template>
  <UdpForm ref="formRef" :model="form" :rules="rules" @submit="handleSubmit">
    <UdpFormItem label="用户名" prop="username">
      <UdpInput v-model="form.username" placeholder="请输入用户名" />
    </UdpFormItem>
    <UdpFormItem label="密码" prop="password">
      <UdpInput v-model="form.password" type="password" show-password placeholder="请输入密码" />
    </UdpFormItem>
    <UdpFormItem label="角色" prop="role">
      <UdpSelect v-model="form.role" :options="roleOptions" placeholder="请选择角色" />
    </UdpFormItem>
    <UdpFormItem>
      <UdpButton type="primary" native-type="submit">提交</UdpButton>
      <UdpButton @click="handleReset">重置</UdpButton>
    </UdpFormItem>
  </UdpForm>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { UdpForm, UdpFormItem, UdpInput, UdpSelect, UdpButton } from '@udp/ui';
import type { FormRules } from 'element-plus';

const formRef = ref();
const form = reactive({
  username: '',
  password: '',
  role: '',
});

const rules = reactive<FormRules>({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '长度在 3 到 20 个字符', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于 6 个字符', trigger: 'blur' },
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' },
  ],
});

const roleOptions = [
  { value: 'admin', label: '管理员' },
  { value: 'user', label: '普通用户' },
  { value: 'guest', label: '访客' },
];

const handleSubmit = async () => {
  await formRef.value?.validate();
  console.log('表单提交：', form);
};

const handleReset = () => {
  formRef.value?.resetFields();
};
</script>
```

### 表格

```vue
<template>
  <UdpTable
    :data="tableData"
    :columns="columns"
    :border="true"
    :stripe="true"
    @selection-change="handleSelectionChange"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { UdpTable } from '@udp/ui';

const tableData = ref([
  { id: 1, name: '张三', age: 25, email: 'zhangsan@example.com' },
  { id: 2, name: '李四', age: 30, email: 'lisi@example.com' },
  { id: 3, name: '王五', age: 28, email: 'wangwu@example.com' },
]);

const columns = [
  { type: 'selection', width: 55 },
  { prop: 'name', label: '姓名', width: 120 },
  { prop: 'age', label: '年龄', width: 80 },
  { prop: 'email', label: '邮箱' },
  { prop: 'action', label: '操作', width: 150, slot: 'action' },
];

const handleSelectionChange = (selection: any[]) => {
  console.log('选中项：', selection);
};
</script>
```

### 文字组件

```vue
<template>
  <div>
    <UdpText size="xxxl">一级标题 24px</UdpText>
    <UdpText size="xxl">二级标题 20px</UdpText>
    <UdpText size="xl">三级标题 18px</UdpText>
    <UdpText size="lg">大号文字 16px</UdpText>
    <UdpText>基础文字 14px</UdpText>
    <UdpText size="sm">小号文字 13px</UdpText>
    <UdpText size="xs">超小文字 12px</UdpText>
  </div>
</template>

<script setup lang="ts">
import { UdpText } from '@udp/ui';
</script>
```

### 图标组件

```vue
<template>
  <div>
    <UdpIcon :icon="Search" />
    <UdpIcon :icon="User" size="lg" />
    <UdpIcon :icon="Setting" color="#2270EF" />
    <UdpIcon :icon="Loading" :spin="true" />
  </div>
</template>

<script setup lang="ts">
import { UdpIcon } from '@udp/ui';
import { Search, User, Setting, Loading } from '@element-plus/icons-vue';
</script>
```

### 链接组件

```vue
<template>
  <div>
    <UdpLink href="https://example.com">默认链接</UdpLink>
    <UdpLink type="primary" href="#" underline>主要链接</UdpLink>
    <UdpLink href="#" :icon="ArrowRight" :icon-position="'right'">
      查看详情
    </UdpLink>
  </div>
</template>

<script setup lang="ts">
import { UdpLink } from '@udp/ui';
import { ArrowRight } from '@element-plus/icons-vue';
</script>
```

### 对话框

```vue
<template>
  <div>
    <UdpButton type="primary" @click="dialogVisible = true">打开对话框</UdpButton>

    <UdpDialog v-model="dialogVisible" title="提示" width="500px">
      <p>这是一段内容</p>
      <template #footer>
        <UdpButton @click="dialogVisible = false">取消</UdpButton>
        <UdpButton type="primary" @click="dialogVisible = false">确定</UdpButton>
      </template>
    </UdpDialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { UdpButton, UdpDialog } from '@udp/ui';

const dialogVisible = ref(false);
</script>
```

### 消息提示

```vue
<template>
  <UdpButton @click="showMessage">显示消息</UdpButton>
</template>

<script setup lang="ts">
import { UdpButton } from '@udp/ui';
import { UdpMessage } from '@udp/ui';

const showMessage = () => {
  UdpMessage.success('操作成功！');
};
</script>
```

### 通知

```vue
<template>
  <UdpButton @click="showNotification">显示通知</UdpButton>
</template>

<script setup lang="ts">
import { UdpButton } from '@udp/ui';
import { UdpNotification } from '@udp/ui';

const showNotification = () => {
  UdpNotification.success({
    title: '成功',
    message: '这是一条成功的通知消息',
  });
};
</script>
```

## 下一步

- 查看 [组件文档](./README.md) 了解所有可用组件
- 查看 [示例代码](https://github.com/your-org/udp-foundation) 了解更多用法
- 查看 [主题定制](./THEME.md) 了解如何自定义主题
