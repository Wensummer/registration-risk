<script setup lang="ts">
import { ref } from 'vue';

// 空状态尺寸
const sizeOptions = ['', 'small', 'large'] as const;
const currentSize = ref<typeof sizeOptions[number]>('');
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Empty 空状态
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        空状态时的占位提示
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        基础的空状态展示
      </p>
      <div class="space-y-6">
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">默认</h4>
          <ElEmpty description="暂无数据" />
        </div>
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">自定义描述</h4>
          <ElEmpty description="还没有任何内容，快去添加吧！" />
        </div>
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">无图片</h4>
          <ElEmpty :image-size="0" description="暂无数据" />
        </div>
      </div>
    </div>

    <!-- 区域2：自定义图片 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义图片
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用自定义图片作为空状态插图
      </p>
      <div class="space-y-6">
        <ElEmpty
          image="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
          description="自定义图片"
        />
      </div>
    </div>

    <!-- 区域3：不同尺寸 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同尺寸
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 image-size 属性设置图片大小
      </p>
      <div class="space-y-6">
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">小尺寸</h4>
          <ElEmpty :image-size="100" description="暂无数据" />
        </div>
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">默认尺寸</h4>
          <ElEmpty description="暂无数据" />
        </div>
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">大尺寸</h4>
          <ElEmpty :image-size="300" description="暂无数据" />
        </div>
      </div>
    </div>

    <!-- 区域4：带操作按钮 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带操作按钮
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        在空状态中添加操作按钮
      </p>
      <div class="space-y-6">
        <ElEmpty description="暂无数据">
          <ElButton type="primary">创建</ElButton>
        </ElEmpty>

        <ElEmpty description="购物车还是空的">
          <ElButton type="primary">去逛逛</ElButton>
        </ElEmpty>

        <ElEmpty description="暂无消息">
          <ElButton type="primary">查看消息</ElButton>
        </ElEmpty>
      </div>
    </div>

    <!-- 区域5：不同场景 -->
    <div class="bg-white rounded-[var(--radius)] p-6">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同场景
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        各种业务场景下的空状态
      </p>
      <div class="grid grid-cols-2 gap-6">
        <!-- 无数据 -->
        <div class="border rounded-lg p-4">
          <h4 class="m-0 mb-3 text-sm font-medium text-[hsl(var(--foreground))]">无数据</h4>
          <ElEmpty description="暂无数据" :image-size="120" />
        </div>

        <!-- 无权限 -->
        <div class="border rounded-lg p-4">
          <h4 class="m-0 mb-3 text-sm font-medium text-[hsl(var(--foreground))]">无权限</h4>
          <ElEmpty description="您没有权限访问该页面" :image-size="120">
            <ElButton type="primary">返回首页</ElButton>
          </ElEmpty>
        </div>

        <!-- 搜索无结果 -->
        <div class="border rounded-lg p-4">
          <h4 class="m-0 mb-3 text-sm font-medium text-[hsl(var(--foreground))]">搜索无结果</h4>
          <ElEmpty description="没有找到相关内容" :image-size="120">
            <ElButton type="primary">重新搜索</ElButton>
          </ElEmpty>
        </div>

        <!-- 网络错误 -->
        <div class="border rounded-lg p-4">
          <h4 class="m-0 mb-3 text-sm font-medium text-[hsl(var(--foreground))]">网络错误</h4>
          <ElEmpty description="网络连接失败，请稍后重试" :image-size="120">
            <ElButton type="primary">重新加载</ElButton>
          </ElEmpty>
        </div>

        <!-- 404 -->
        <div class="border rounded-lg p-4">
          <h4 class="m-0 mb-3 text-sm font-medium text-[hsl(var(--foreground))]">404</h4>
          <ElEmpty description="抱歉，您访问的页面不存在" :image-size="120">
            <ElButton type="primary">返回首页</ElButton>
          </ElEmpty>
        </div>

        <!-- 服务器错误 -->
        <div class="border rounded-lg p-4">
          <h4 class="m-0 mb-3 text-sm font-medium text-[hsl(var(--foreground))]">服务器错误</h4>
          <ElEmpty description="服务器开小差了，请稍后再试" :image-size="120">
            <ElButton type="primary">刷新页面</ElButton>
          </ElEmpty>
        </div>
      </div>
    </div>
  </div>
</template>
