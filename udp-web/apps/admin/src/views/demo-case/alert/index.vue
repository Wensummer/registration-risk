<script setup lang="ts">
import { ref } from 'vue';

// Alert可见性控制
const alert1 = ref(true);
const alert2 = ref(true);
const alert3 = ref(true);
const alert4 = ref(true);

const handleClose = (refName: string) => {
  if (refName === 'alert1') alert1.value = false;
  if (refName === 'alert2') alert2.value = false;
  if (refName === 'alert3') alert3.value = false;
  if (refName === 'alert4') alert4.value = false;
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Alert 提示 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        基于 Element Plus 封装的 UDP UI 提示组件，用于页面中展示重要的提示信息
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">页面中的非浮层元素，不会自动消失。</p>
      <div class="flex flex-col gap-3">
        <UdpAlert title="成功提示的文案" type="success" show-icon />
        <UdpAlert title="消息提示的文案" type="info" show-icon />
        <UdpAlert title="警告提示的文案" type="warning" show-icon />
        <UdpAlert title="错误提示的文案" type="error" show-icon />
      </div>
    </div>

    <!-- 区域2：主题 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        主题
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">Alert 组件提供了两个不同的主题：light 和 dark。</p>
      <div class="flex flex-col gap-3">
        <UdpAlert title="success theme" type="success" effect="dark" />
        <UdpAlert title="info theme" type="info" effect="dark" />
        <UdpAlert title="warning theme" type="warning" effect="dark" />
        <UdpAlert title="error theme" type="error" effect="dark" />
      </div>
    </div>

    <!-- 区域3：自定义关闭按钮 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义关闭按钮
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">自定义关闭按钮，文字、图标或关闭按钮均可自定义。</p>
      <div class="flex flex-col gap-3">
        <UdpAlert v-if="alert1" title="不可关闭的 alert" type="success" :closable="false" />
        <UdpAlert v-if="alert2" title="自定义 close-text" type="info" close-text="知道了" @close="handleClose('alert2')" />
        <UdpAlert v-if="alert3" title="设置了回调的 alert" type="warning" @close="handleClose('alert3')" />
        <UdpAlert v-if="alert4" title="不可关闭的 alert" type="error" :closable="false" />
      </div>
      <div class="mt-4">
        <UdpButton v-if="!alert1 || !alert2 || !alert3 || !alert4" type="primary" @click="() => { alert1 = true; alert2 = true; alert3 = true; alert4 = true; }">
          重置
        </UdpButton>
      </div>
    </div>

    <!-- 区域4：带有辅助性文字介绍 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带有辅助性文字介绍
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">包含标题和内容，解决更复杂的场景。</p>
      <div class="flex flex-col gap-3">
        <UdpAlert
          title="带辅助性文字介绍"
          type="success"
          description="这是一句绕口令：黑灰化肥会挥发发灰黑化肥挥发；灰黑化肥会挥发发黑灰化肥发挥。 黑灰化肥会挥发发灰黑化肥黑灰化肥发挥。"
          show-icon
        />
        <UdpAlert
          title="带辅助性文字介绍"
          type="info"
          description="这是一句绕口令：黑灰化肥会挥发发灰黑化肥挥发；灰黑化肥会挥发发黑灰化肥发挥。 黑灰化肥会挥发发灰黑化肥黑灰化肥发挥。"
          show-icon
        />
        <UdpAlert
          title="带辅助性文字介绍"
          type="warning"
          description="这是一句绕口令：黑灰化肥会挥发发灰黑化肥挥发；灰黑化肥会挥发发黑灰化肥发挥。 黑灰化肥会挥发发灰黑化肥黑灰化肥发挥。"
          show-icon
        />
        <UdpAlert
          title="带辅助性文字介绍"
          type="error"
          description="这是一句绕口令：黑灰化肥会挥发发灰黑化肥挥发；灰黑化肥会挥发发黑灰化肥发挥。 黑灰化肥会挥发发灰黑化肥黑灰化肥发挥。"
          show-icon
        />
      </div>
    </div>

    <!-- 区域5：带有图标 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带有 icon
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">通过设置 show-icon 属性来显示 Alert 的 icon，这能更有效地向用户传达你的设计意图。</p>
      <div class="flex flex-col gap-3">
        <UdpAlert title="成功提示的文案" type="success" show-icon />
        <UdpAlert title="消息提示的文案" type="info" show-icon />
        <UdpAlert title="警告提示的文案" type="warning" show-icon />
        <UdpAlert title="错误提示的文案" type="error" show-icon />
      </div>
    </div>

    <!-- 区域6：文字居中 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        文字居中
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">使用 center 属性让文字水平居中。</p>
      <div class="flex flex-col gap-3">
        <UdpAlert title="成功提示的文案" type="success" center show-icon />
        <UdpAlert title="消息提示的文案" type="info" center show-icon />
        <UdpAlert title="警告提示的文案" type="warning" center show-icon />
        <UdpAlert title="错误提示的文案" type="error" center show-icon />
      </div>
    </div>
  </div>
</template>
