<script setup lang="ts">
import { ElMessageBox, ElMessage } from 'element-plus';
import type { Action } from 'element-plus';

// 基础用法
const open1 = () => {
  ElMessageBox.alert('这是一段内容', '标题', {
    confirmButtonText: '确定',
    callback: (action: Action) => {
      ElMessage({
        type: 'info',
        message: `action: ${action}`,
      });
    },
  });
};

// 确认消息
const open2 = () => {
  ElMessageBox.confirm('此操作将永久删除该文件, 是否继续?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      ElMessage({
        type: 'success',
        message: '删除成功!',
      });
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '已取消删除',
      });
    });
};

// 提交内容
const open3 = () => {
  ElMessageBox.prompt('请输入邮箱', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputPattern: /[\w!#$%&'*+/=?^`{|}~-]+(?:\.[\w!#$%&'*+/=?^`{|}~-]+)*@(?:\w(?:[\w-]*\w)?\.)+\w(?:[\w-]*\w)?/, // NOSONAR: standard email regex
    inputErrorMessage: '邮箱格式不正确',
  })
    .then(({ value }) => {
      ElMessage({
        type: 'success',
        message: `你的邮箱是: ${value}`,
      });
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: '取消输入',
      });
    });
};

// 区分取消与关闭
const open4 = () => {
  ElMessageBox.confirm('检测到未保存的内容，是否在离开页面前保存修改？', '确认信息', {
    distinguishCancelAndClose: true,
    confirmButtonText: '保存',
    cancelButtonText: '放弃修改',
  })
    .then(() => {
      ElMessage({
        type: 'success',
        message: '保存成功',
      });
    })
    .catch((action: Action) => {
      ElMessage({
        type: 'info',
        message: action === 'cancel' ? '放弃保存并离开页面' : '停留在当前页面',
      });
    });
};

// 自定义内容
const open5 = () => {
  ElMessageBox({
    title: '消息',
    message: '这是一段内容，这是一段内容，这是一段内容，这是一段内容。',
    confirmButtonText: '确定',
    cancelButtonText: '取消',
  });
};

// 使用 HTML 片段
const open6 = () => {
  ElMessageBox({
    title: 'HTML 片段',
    dangerouslyUseHTMLString: true,
    message: '<strong>这是 <i>HTML</i> 片段</strong>',
  });
};

// 合并至 full screen
const open7 = () => {
  ElMessageBox.alert('这是一段内容，这是一段内容，这是一段内容，这是一段内容。', '标题', {
    confirmButtonText: '确定',
    customClass: 'full-screen-message-box',
  });
};

// 居中布局
const open8 = () => {
  ElMessageBox({
    title: '消息',
    message: '这是一段内容，这是一段内容，这是一段内容，这是一段内容。',
    center: true,
    confirmButtonText: '确定',
    cancelButtonText: '取消',
  });
};

// 不同类型的消息框
const open9 = () => {
  ElMessageBox.alert('这是一段内容', '标题', {
    confirmButtonText: '确定',
    type: 'success',
  });
};

const open10 = () => {
  ElMessageBox.alert('这是一段内容', '标题', {
    confirmButtonText: '确定',
    type: 'info',
  });
};

const open11 = () => {
  ElMessageBox.alert('这是一段内容', '标题', {
    confirmButtonText: '确定',
    type: 'warning',
  });
};

const open12 = () => {
  ElMessageBox.alert('这是一段内容', '标题', {
    confirmButtonText: '确定',
    type: 'error',
  });
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        MessageBox 消息弹框
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        模拟系统的消息提示框而实现的一套模态对话框组件，用于消息提示、成功提示、错误提示、询问信息
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">基础用法，只能通过 JavaScript 调用。</p>
      <ElButton @click="open1">点击打开 Message Box</ElButton>
    </div>

    <!-- 区域2：确认消息 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        确认消息
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">提示用户确认操作，如果点击取消，则不执行任何操作。</p>
      <ElButton @click="open2">点击打开 Message Box</ElButton>
    </div>

    <!-- 区域3：提交内容 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        提交内容
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">当用户需要输入一些信息时，可以使用 Prompt。</p>
      <ElButton @click="open3">点击打开 Message Box</ElButton>
    </div>

    <!-- 区域4：区分取消与关闭 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        区分取消与关闭
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">有时我们需要区分取消（点击取消按钮）与关闭（点击关闭按钮或遮罩层）两种操作。</p>
      <ElButton @click="open4">点击打开 Message Box</ElButton>
    </div>

    <!-- 区域5：自定义内容 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义内容
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">除了使用默认的 alert、confirm 和 prompt，你还可以通过自定义内容来实现更复杂的弹窗。</p>
      <ElButton @click="open5">点击打开 Message Box</ElButton>
    </div>

    <!-- 区域6：使用 HTML 片段 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        使用 HTML 片段
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">message 属性支持传入 HTML 片段。</p>
      <div class="mb-4">
        <ElButton @click="open6">点击打开 Message Box</ElButton>
      </div>
      <ElAlert type="warning" :closable="false">
        message 属性虽然支持传入 HTML 片段，但是在网站上动态渲染 HTML 是非常危险的，因为容易导致 XSS 攻击。因此在 dangerouslyUseHTMLString 打开的情况下，请确保 message 的内容是可信的，永远不要将用户提交或不可信的内容赋值给 message 属性。
      </ElAlert>
    </div>

    <!-- 区域7：合并至 full screen -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        合并至 full screen
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">如果需要展示复杂的样式，你可以通过 custom-class 来设置。</p>
      <ElButton @click="open7">点击打开 Message Box</ElButton>
    </div>

    <!-- 区域8：居中布局 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        居中布局
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">支持将消息框的内容居中显示。</p>
      <ElButton @click="open8">点击打开 Message Box</ElButton>
    </div>

    <!-- 区域9：不同类型的消息框 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同类型的消息框
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">用于显示不同类型的消息。</p>
      <div class="flex gap-3 flex-wrap">
        <ElButton @click="open9">成功</ElButton>
        <ElButton @click="open10">消息</ElButton>
        <ElButton @click="open11">警告</ElButton>
        <ElButton @click="open12">错误</ElButton>
      </div>
    </div>
  </div>
</template>

<style>
:deep(.full-screen-message-box) {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}
</style>
