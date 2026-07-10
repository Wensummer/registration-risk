# MessageBox 消息确认框

基于图片风格设计的现代化消息确认框组件，提供函数式调用API，支持多种类型和自定义配置。

## 特性

- 🎨 **现代化设计**: 基于提供的设计稿风格
- 🚀 **函数式调用**: 类似 ElMessageBox 的 API
- 🎯 **多种类型**: 支持 success、warning、error、info、delete 等类型
- 🔧 **高度可配置**: 支持自定义图标、按钮、文本等
- 📱 **响应式设计**: 适配不同屏幕尺寸
- 🌙 **深色主题**: 支持深色模式

## 基础用法

### 确认对话框

```javascript
import { MessageBox } from '@udp/ui';

// 基础确认
MessageBox.confirm('确定要执行此操作吗？')
  .then(() => {
    console.log('用户点击了确定');
  })
  .catch(() => {
    console.log('用户点击了取消');
  });

// 带配置的确认
MessageBox.confirm({
  title: '操作确认',
  message: '此操作将会影响系统设置，确定继续吗？',
  confirmButtonText: '继续',
  cancelButtonText: '取消',
});
```

### 删除确认

```javascript
// 删除确认（图片风格）
MessageBox.delete('是否确认删除该条模板？').then(() => {
  console.log('确认删除');
});

// 自定义删除确认
MessageBox.delete({
  title: '删除确认',
  message: '删除后数据将无法恢复，确定要删除吗？',
  subMessage: '此操作不可撤销',
  confirmButtonText: '确定删除',
});
```

### 其他类型

```javascript
// 警告
MessageBox.warning('系统将在5分钟后维护，请及时保存数据');

// 错误提示
MessageBox.error('操作失败，请稍后重试');

// 成功提示
MessageBox.success('操作完成！');

// 信息提示
MessageBox.info('请仔细阅读用户协议');
```

## 高级用法

### 自定义图标

```javascript
MessageBox.confirm({
  title: '自定义提示',
  message: '这是一个自定义图标的对话框',
  customIcon: 'ep:star-filled',
  customHeaderIcon: 'ep:setting',
});
```

### 异步操作

```javascript
MessageBox.confirm({
  title: '保存确认',
  message: '确定要保存当前设置吗？',
  confirmLoading: true,
  beforeClose: async (action) => {
    if (action === 'confirm') {
      // 执行异步操作
      try {
        await saveSettings();
        return true; // 允许关闭
      } catch (error) {
        console.error('保存失败', error);
        return false; // 阻止关闭
      }
    }
    return true;
  },
});
```

### HTML 内容

```javascript
MessageBox.confirm({
  title: 'HTML 内容',
  message:
    '<strong>重要提示</strong><br/>请确认以下信息无误：<br/>• 用户名：admin<br/>• 权限：超级管理员',
  dangerouslyUseHTMLString: true,
});
```

## API

### MessageBox 方法

| 方法名 | 说明 | 参数 | 返回值 |
| --- | --- | --- | --- |
| confirm | 确认对话框 | `options \| string` | `Promise<'confirm' \| 'cancel'>` |
| delete | 删除确认对话框 | `options \| string` | `Promise<'confirm' \| 'cancel'>` |
| warning | 警告对话框 | `options \| string` | `Promise<'confirm' \| 'cancel'>` |
| error | 错误对话框 | `options \| string` | `Promise<'confirm' \| 'cancel'>` |
| success | 成功对话框 | `options \| string` | `Promise<'confirm' \| 'cancel'>` |
| info | 信息对话框 | `options \| string` | `Promise<'confirm' \| 'cancel'>` |

### MessageBoxOptions

| 参数 | 说明 | 类型 | 可选值 | 默认值 |
| --- | --- | --- | --- | --- |
| type | 消息类型 | `string` | success/warning/error/info/delete | info |
| title | 标题 | `string` | — | 操作提示 |
| message | 消息内容 | `string` | — | — |
| subMessage | 副消息内容 | `string` | — | — |
| showCancelButton | 是否显示取消按钮 | `boolean` | — | true |
| showConfirmButton | 是否显示确认按钮 | `boolean` | — | true |
| cancelButtonText | 取消按钮文字 | `string` | — | 取消 |
| confirmButtonText | 确认按钮文字 | `string` | — | 确定 |
| confirmButtonType | 确认按钮类型 | `string` | primary/success/warning/danger/info | primary |
| buttonSize | 按钮尺寸 | `string` | large/default/small | default |
| confirmLoading | 确认按钮加载状态 | `boolean` | — | false |
| customIcon | 自定义内容图标 | `string` | — | — |
| customHeaderIcon | 自定义头部图标 | `string` | — | ep:info-filled |
| dangerouslyUseHTMLString | 是否使用HTML | `boolean` | — | false |
| beforeClose | 关闭前回调 | `function` | — | — |

## 样式定制

组件使用 Tailwind CSS 类名，可以通过覆盖 CSS 变量进行定制：

```css
.custom-message-box {
  /* 自定义样式 */
}
```

## 在 Vue 组件中使用

```vue
<template>
  <div>
    <el-button @click="handleDelete">删除</el-button>
    <el-button @click="handleConfirm">确认</el-button>
  </div>
</template>

<script setup>
import { MessageBox } from '@udp/ui';

const handleDelete = async () => {
  try {
    await MessageBox.delete('是否确认删除该条模板？');
    console.log('删除成功');
  } catch {
    console.log('取消删除');
  }
};

const handleConfirm = () => {
  MessageBox.confirm({
    title: '操作确认',
    message: '确定要执行此操作吗？',
    subMessage: '此操作可能需要一些时间',
    beforeClose: async (action) => {
      if (action === 'confirm') {
        // 执行异步操作
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
      return true;
    },
  });
};
</script>
```
