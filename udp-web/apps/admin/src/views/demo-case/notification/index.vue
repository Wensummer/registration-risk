<script setup lang="ts">
import { ElNotification } from 'element-plus';

// 基础用法
const open1 = () => {
  ElNotification({
    title: '标题',
    message: '这是一条消息',
  });
};

// 不同的通知类型
const open2 = () => {
  ElNotification({
    title: '成功',
    message: '这是一条成功的消息',
    type: 'success',
  });
};

const open3 = () => {
  ElNotification({
    title: '消息',
    message: '这是一条消息',
    type: 'info',
  });
};

const open4 = () => {
  ElNotification({
    title: '警告',
    message: '这是一条警告的消息',
    type: 'warning',
  });
};

const open5 = () => {
  ElNotification({
    title: '错误',
    message: '这是一条错误的消息',
    type: 'error',
  });
};

// 自定义弹出位置
const open6 = () => {
  ElNotification({
    title: '自定义位置',
    message: '我可以出现在右上角',
    position: 'top-right',
  });
};

const open7 = () => {
  ElNotification({
    title: '自定义位置',
    message: '我可以出现在右下角',
    position: 'bottom-right',
  });
};

const open8 = () => {
  ElNotification({
    title: '自定义位置',
    message: '我可以出现在左下角',
    position: 'bottom-left',
  });
};

const open9 = () => {
  ElNotification({
    title: '自定义位置',
    message: '我可以出现在左上角',
    position: 'top-left',
  });
};

// 带有偏移
const open10 = () => {
  ElNotification({
    title: '带有偏移',
    message: '我是带有偏移的消息',
    offset: 100,
  });
};

// 使用 HTML 片段
const open11 = () => {
  ElNotification({
    title: 'HTML 片段',
    dangerouslyUseHTMLString: true,
    message: '<strong>这是 <i>HTML</i> 片段</strong>',
  });
};

// 隐藏关闭按钮
const open12 = () => {
  ElNotification({
    title: 'Info',
    message: '这是一条没有关闭按钮的消息',
    duration: 0,
    showClose: false,
  });
};

// 全局方法调用
const open13 = () => {
  ElNotification.success('这是一条成功的消息');
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Notification 通知 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        悬浮出现在页面角落，显示全局的通知提醒消息
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">适用广泛的基础用法。</p>
      <div class="mb-4">
        <UdpButton @click="open1">可自动关闭</UdpButton>
      </div>
      <p class="text-sm text-[hsl(var(--foreground-secondary))]">你可以设置 <code>duration</code> 来控制显示时间，如果设置为 0 则不会自动关闭。</p>
    </div>

    <!-- 区域2：带有状态图标 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带有状态图标
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">用于显示不同类型的消息。</p>
      <div class="flex gap-3 flex-wrap">
        <UdpButton @click="open2">成功</UdpButton>
        <UdpButton @click="open3">消息</UdpButton>
        <UdpButton @click="open4">警告</UdpButton>
        <UdpButton @click="open5">错误</UdpButton>
      </div>
    </div>

    <!-- 区域3：自定义弹出位置 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义弹出位置
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以让 Notification 从屏幕四个角弹出。</p>
      <div class="flex gap-3 flex-wrap">
        <UdpButton @click="open6">右上角</UdpButton>
        <UdpButton @click="open7">右下角</UdpButton>
        <UdpButton @click="open8">左下角</UdpButton>
        <UdpButton @click="open9">左上角</UdpButton>
      </div>
    </div>

    <!-- 区域4：带有偏移 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带有偏移
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">设置 Notification 的偏移量，可以让你更灵活地控制 Notification 的位置。</p>
      <UdpButton @click="open10">带有偏移</UdpButton>
    </div>

    <!-- 区域5：使用 HTML 片段 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        使用 HTML 片段
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">message 属性支持传入 HTML 片段。</p>
      <div class="mb-4">
        <UdpButton @click="open11">使用 HTML 片段</UdpButton>
      </div>
      <UdpAlert type="warning" :closable="false">
        message 属性虽然支持传入 HTML 片段，但是在网站上动态渲染 HTML 是非常危险的，因为容易导致 XSS 攻击。因此在 dangerouslyUseHTMLString 打开的情况下，请确保 message 的内容是可信的，永远不要将用户提交或不可信的内容赋值给 message 属性。
      </UdpAlert>
    </div>

    <!-- 区域6：隐藏关闭按钮 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        隐藏关闭按钮
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">通过设置 showClose 为 false 可以隐藏关闭按钮。</p>
      <UdpButton @click="open12">隐藏关闭按钮</UdpButton>
    </div>

    <!-- 区域7：全局方法调用 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        全局方法调用
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">Element Plus 提供了全局方法调用 Notification，你可以使用以下方法：</p>
      <div class="flex gap-3 flex-wrap">
        <UdpButton @click="open13">成功</UdpButton>
      </div>
      <div class="mt-4 bg-[hsl(var(--muted))] p-3 rounded text-sm">
        <code>ElNotification.success(options)</code>
      </div>
    </div>
  </div>
</template>
