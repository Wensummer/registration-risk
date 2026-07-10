<script setup lang="ts">
import { ElMessage } from 'element-plus';

// 打开不同类型的消息
const open1 = () => {
  ElMessage.success('这是一条成功提示');
};

const open2 = () => {
  ElMessage('这是一条消息提示');
};

const open3 = () => {
  ElMessage.warning('这是一条警告提示');
};

const open4 = () => {
  ElMessage.error('这是一条错误提示');
};

// 可关闭的消息
const open5 = () => {
  ElMessage({
    showClose: true,
    message: '这是一条可关闭的消息',
    type: 'success',
  });
};

// 带有辅助性文字介绍
const open6 = () => {
  ElMessage({
    showClose: true,
    message: '恭喜你，这是一条成功消息',
    type: 'success',
  });
};

// 使用 HTML 片段
const open7 = () => {
  ElMessage({
    dangerouslyUseHTMLString: true,
    message: '<strong>这是 <i>HTML</i> 片段</strong>',
  });
};

// 单独引入引用方式
const open8 = () => {
  ElMessage.success({
    message: '恭喜你，这是一条成功消息',
    type: 'success',
  });
};

// 不同状态
const open9 = () => {
  ElMessage({
    message: '恭喜你，这是一条成功消息',
    type: 'success',
  });
};

const open10 = () => {
  ElMessage({
    message: '恭喜你，这是一条成功消息',
    type: 'warning',
  });
};

const open11 = () => {
  ElMessage({
    message: '恭喜你，这是一条成功消息',
    type: 'error',
  });
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Message 消息提示 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        常用于主动操作后的反馈提示。与 Notification 的区别是后者更多用于系统级通知的被动提醒
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">从顶部出现，3 秒后自动消失。</p>
      <div class="flex gap-3 flex-wrap">
        <UdpButton @click="open1">成功</UdpButton>
        <UdpButton @click="open2">消息</UdpButton>
        <UdpButton @click="open3">警告</UdpButton>
        <UdpButton @click="open4">错误</UdpButton>
      </div>
    </div>

    <!-- 区域2：可关闭 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        可关闭
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以添加关闭按钮。</p>
      <div class="flex gap-3 flex-wrap">
        <UdpButton :icon="Check" @click="open5">可关闭</UdpButton>
        <UdpButton @click="open6">带有辅助性文字介绍</UdpButton>
      </div>
    </div>

    <!-- 区域3：使用 HTML 片段 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        使用 HTML 片段
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">message 属性支持 HTML 片段。</p>
      <div class="mb-4">
        <UdpButton @click="open7">使用 HTML 片段</UdpButton>
      </div>
      <UdpAlert type="warning" :closable="false">
        message 属性虽然支持传入 HTML 片段，但是在网站上动态渲染 HTML 是非常危险的，因为容易导致 XSS 攻击。因此在 dangerouslyUseHTMLString 打开的情况下，请确保 message 的内容是可信的，永远不要将用户提交或不可信的内容赋值给 message 属性。
      </UdpAlert>
    </div>

    <!-- 区域4：单独引入引用方式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        单独引入引用方式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">单独引入时，使用 ElMessage 进行调用。</p>
      <div class="mb-4">
        <UdpButton @click="open8">打开消息提示</UdpButton>
      </div>
      <div class="bg-[hsl(var(--muted))] p-3 rounded text-sm">
        <code>import { ElMessage } from 'element-plus'</code>
      </div>
    </div>

    <!-- 区域5：不同状态 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同状态
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">用来显示「成功、警告、消息、错误」类的操作反馈。</p>
      <div class="flex gap-3 flex-wrap">
        <UdpButton :icon="Check" @click="open9">成功</UdpButton>
        <UdpButton @click="open10">警告</UdpButton>
        <UdpButton @click="open11">错误</UdpButton>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { Check } from '@element-plus/icons-vue';

export default {
  components: { Check }
};
</script>
