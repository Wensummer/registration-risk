<script setup lang="ts">
import { ref } from 'vue';

const disabled = ref(false);
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Tooltip 文字提示
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        常用于展示鼠标 hover 时的提示信息
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">在这里我们提供 9 种不同方向的展示方式，您可以结合本站的不同设计需求任意使用。</p>
      <div class="flex flex-col gap-6 items-center">
        <div class="flex gap-3">
          <ElTooltip content="Top 左" placement="top-start">
            <ElButton>上左</ElButton>
          </ElTooltip>
          <ElTooltip content="Top 居中" placement="top">
            <ElButton>上边</ElButton>
          </ElTooltip>
          <ElTooltip content="Top 右" placement="top-end">
            <ElButton>上右</ElButton>
          </ElTooltip>
        </div>
        <div class="flex gap-3">
          <ElTooltip content="Left Top" placement="left-start">
            <ElButton class="ml-8">左上</ElButton>
          </ElTooltip>
          <ElTooltip content="Right Top" placement="right-start">
            <ElButton>右上</ElButton>
          </ElTooltip>
        </div>
        <div class="flex gap-3">
          <ElTooltip content="Left Center" placement="left">
            <ElButton class="ml-8">左边</ElButton>
          </ElTooltip>
          <ElTooltip content="Right Center" placement="right">
            <ElButton>右边</ElButton>
          </ElTooltip>
        </div>
        <div class="flex gap-3">
          <ElTooltip content="Left Bottom" placement="left-end">
            <ElButton class="ml-8">左下</ElButton>
          </ElTooltip>
          <ElTooltip content="Right Bottom" placement="right-end">
            <ElButton>右下</ElButton>
          </ElTooltip>
        </div>
        <div class="flex gap-3">
          <ElTooltip content="Bottom 左" placement="bottom-start">
            <ElButton>下左</ElButton>
          </ElTooltip>
          <ElTooltip content="Bottom 居中" placement="bottom">
            <ElButton>下边</ElButton>
          </ElTooltip>
          <ElTooltip content="Bottom 右" placement="bottom-end">
            <ElButton>下右</ElButton>
          </ElTooltip>
        </div>
      </div>
    </div>

    <!-- 区域2：主题 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        主题
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">Tooltip 组件提供了两种不同的主题：dark 和 light。</p>
      <div class="flex gap-3 flex-wrap items-center">
        <ElTooltip content="这是提示内容" placement="top">
          <ElButton>Dark</ElButton>
        </ElTooltip>
        <ElTooltip content="这是提示内容" placement="top" effect="light">
          <ElButton>Light</ElButton>
        </ElTooltip>
      </div>
    </div>

    <!-- 区域3：更多内容的 Demo -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        更多内容的 Demo
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以使用具名插槽来为 Tooltip 添加更多的内容。</p>
      <div class="flex gap-3 flex-wrap items-center">
        <ElTooltip placement="top">
          <template #content>
            <span>多行信息<br/>第二行信息</span>
          </template>
          <ElButton>多行提示</ElButton>
        </ElTooltip>

        <ElTooltip placement="top">
          <template #content>
            <span>多行信息<br/>第二行信息<br/>第三行信息</span>
          </template>
          <ElButton>多行提示</ElButton>
        </ElTooltip>

        <ElTooltip placement="top">
          <template #content>
            <span>多行信息<br/>第二行信息<br/>第三行信息</span>
          </template>
          <ElButton>多行提示</ElButton>
        </ElTooltip>
      </div>
    </div>

    <!-- 区域4：高级扩展 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        高级扩展
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">除了这些基本用法外，还有一些常见的场景。</p>
      <div class="flex gap-3 flex-wrap items-center">
        <ElTooltip :disabled="disabled" content="点击关闭提示功能" placement="top">
          <ElButton @click="disabled = !disabled">
            点击{{ disabled ? '开启' : '关闭' }}提示功能
          </ElButton>
        </ElTooltip>

        <ElTooltip content="延迟显示" placement="top" :show-after="1000">
          <ElButton>延迟显示</ElButton>
        </ElTooltip>

        <ElTooltip content="延迟隐藏" placement="top" :hide-after="1000">
          <ElButton>延迟隐藏</ElButton>
        </ElTooltip>
      </div>
    </div>

    <!-- 区域5：HTML 片段 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        HTML 片段
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">content 属性支持传入 HTML 片段。</p>
      <div class="mb-4">
        <ElTooltip
          content="<strong>这是 <i>HTML</i> 片段</strong>"
          raw-content
          placement="top"
        >
          <ElButton>HTML 片段</ElButton>
        </ElTooltip>
      </div>
      <ElAlert type="warning" :closable="false">
        content 属性虽然支持传入 HTML 片段，但是在网站上动态渲染 HTML 是非常危险的，因为容易导致 XSS 攻击。因此在 raw-content 打开的情况下，请确保 content 的内容是可信的，永远不要将用户提交或不可信的内容赋值给 content 属性。
      </ElAlert>
    </div>

    <!-- 区域6：不同触发方式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同触发方式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以设置不同的触发方式，例如点击、悬停等。</p>
      <div class="flex gap-3 flex-wrap items-center">
        <ElTooltip content="点击触发" placement="top" trigger="click">
          <ElButton>点击触发</ElButton>
        </ElTooltip>

        <ElTooltip content="悬停触发" placement="top" trigger="hover">
          <ElButton>悬停触发</ElButton>
        </ElTooltip>

        <ElTooltip content="聚焦触发" placement="top" trigger="focus">
          <ElButton>聚焦触发</ElButton>
        </ElTooltip>

        <ElTooltip content="右键触发" placement="top" trigger="contextmenu">
          <ElButton>右键触发</ElButton>
        </ElTooltip>
      </div>
    </div>

    <!-- 区域7：受控模式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        受控模式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以使用 visible 属性来控制 Tooltip 的显示和隐藏。</p>
      <div class="flex gap-3 flex-wrap items-center">
        <ElTooltip
          content="这是提示内容"
          placement="top"
          :visible="true"
        >
          <ElButton>始终显示</ElButton>
        </ElTooltip>
      </div>
    </div>

    <!-- 区域8：禁用状态 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        禁用状态
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以使用 disabled 属性来禁用 Tooltip。</p>
      <div class="flex gap-3 flex-wrap items-center">
        <ElTooltip
          content="这是提示内容"
          placement="top"
          :disabled="true"
        >
          <ElButton>禁用 Tooltip</ElButton>
        </ElTooltip>

        <ElTooltip
          content="这是提示内容"
          placement="top"
          :disabled="true"
        >
          <ElButton disabled>禁用按钮</ElButton>
        </ElTooltip>
      </div>
    </div>

    <!-- 区域9：虚拟触发 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        虚拟触发
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以使用 virtual-triggering 和 virtual-ref 来实现虚拟触发。</p>
      <div class="flex gap-3 flex-wrap items-center">
        <ElTooltip
          content="这是提示内容"
          placement="top"
          virtual-triggering
        >
          <ElButton>虚拟触发</ElButton>
        </ElTooltip>
      </div>
    </div>

    <!-- 区域10：效果演示 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        效果演示
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">在实际应用中的常见效果。</p>
      <div class="flex gap-3 flex-wrap items-center">
        <ElTooltip content="这是一个图标" placement="top">
          <ElButton circle>
            <template #icon>
              <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                <path fill="currentColor" d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z"></path>
                <path fill="currentColor" d="M464 336a48 48 0 1 0 96 0 48 48 0 1 0-96 0zm72 112h-48c-4.4 0-8 3.6-8 8v272c0 4.4 3.6 8 8 8h48c4.4 0 8-3.6 8-8V456c0-4.4-3.6-8-8-8z"></path>
              </svg>
            </template>
          </ElButton>
        </ElTooltip>

        <ElTooltip content="这是一段很长的文字提示内容，当内容过长时会自动换行显示" placement="top">
          <ElButton>长文字提示</ElButton>
        </ElTooltip>

        <ElTooltip content="带有图标的提示" placement="top">
          <ElButton>
            <template #icon>
              <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg" width="16" height="16">
                <path fill="currentColor" d="M512 64C264.6 64 64 264.6 64 512s200.6 448 448 448 448-200.6 448-448S759.4 64 512 64zm0 820c-205.4 0-372-166.6-372-372s166.6-372 372-372 372 166.6 372 372-166.6 372-372 372z"></path>
                <path fill="currentColor" d="M464 336a48 48 0 1 0 96 0 48 48 0 1 0-96 0zm72 112h-48c-4.4 0-8 3.6-8 8v272c0 4.4 3.6 8 8 8h48c4.4 0 8-3.6 8-8V456c0-4.4-3.6-8-8-8z"></path>
              </svg>
            </template>
            图标按钮
          </ElButton>
        </ElTooltip>
      </div>
    </div>
  </div>
</template>
