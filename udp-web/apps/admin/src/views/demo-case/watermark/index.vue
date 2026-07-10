<script setup lang="ts">
import { ref } from 'vue';

const source = ref({
  url: 'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
});

const imageSource = [
  'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
];

const content = ref('Element Plus');

const multilineContent = ref(['Element Plus', 'Watermark']);
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Watermark 水印
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        用于给页面添加水印，以防信息盗用
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">最基础的用法，在文字内容中展示水印。</p>
      <div class="relative">
        <ElWatermark :content="content">
          <div style="height: 200px; border: 1px solid #e4e7ed; border-radius: 4px" />
        </ElWatermark>
      </div>
    </div>

    <!-- 区域2：图片水印 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        图片水印
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以通过 image 属性设置图片水印。</p>
      <div class="relative">
        <ElWatermark :image="source.url" :width="130" :height="30">
          <div style="height: 200px; border: 1px solid #e4e7ed; border-radius: 4px" />
        </ElWatermark>
      </div>
    </div>

    <!-- 区域3：多行文字水印 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        多行文字水印
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以设置多行文字水印。</p>
      <div class="relative">
        <ElWatermark :content="multilineContent">
          <div style="height: 200px; border: 1px solid #e4e7ed; border-radius: 4px" />
        </ElWatermark>
      </div>
    </div>

    <!-- 区域4：自定义水印的属性 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义水印的属性
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以通过设置不同的属性来自定义水印的样式。</p>
      <div class="flex gap-4">
        <div class="relative flex-1">
          <ElWatermark
            content="Element Plus"
            :width="120"
            :height="60"
            :rotate="-22"
            :z-index="1"
            :gap="[100, 100]"
            :offset="[10, 10]"
          >
            <div style="height: 200px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px" />
          </ElWatermark>
        </div>
        <div class="relative flex-1">
          <ElWatermark
            content="Element Plus"
            :width="120"
            :height="60"
            :rotate="22"
            :z-index="1"
            :gap="[100, 100]"
            :offset="[20, 20]"
          >
            <div style="height: 200px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px" />
          </ElWatermark>
        </div>
      </div>
    </div>

    <!-- 区域5：不同的旋转角度 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同的旋转角度
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以通过 rotate 属性设置水印的旋转角度。</p>
      <div class="flex gap-4">
        <div class="relative flex-1">
          <ElWatermark content="Element Plus" :rotate="0">
            <div style="height: 150px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px" />
          </ElWatermark>
        </div>
        <div class="relative flex-1">
          <ElWatermark content="Element Plus" :rotate="-22">
            <div style="height: 150px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px" />
          </ElWatermark>
        </div>
        <div class="relative flex-1">
          <ElWatermark content="Element Plus" :rotate="22">
            <div style="height: 150px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px" />
          </ElWatermark>
        </div>
      </div>
    </div>

    <!-- 区域6：不同的间距 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同的间距
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以通过 gap 属性设置水印之间的间距。</p>
      <div class="flex gap-4">
        <div class="relative flex-1">
          <ElWatermark content="Element Plus" :gap="[50, 50]">
            <div style="height: 150px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px" />
          </ElWatermark>
        </div>
        <div class="relative flex-1">
          <ElWatermark content="Element Plus" :gap="[100, 100]">
            <div style="height: 150px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px" />
          </ElWatermark>
        </div>
        <div class="relative flex-1">
          <ElWatermark content="Element Plus" :gap="[150, 150]">
            <div style="height: 150px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px" />
          </ElWatermark>
        </div>
      </div>
    </div>

    <!-- 区域7：不同的字体样式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同的字体样式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以通过 font 相关属性设置水印的字体样式。</p>
      <div class="flex gap-4">
        <div class="relative flex-1">
          <ElWatermark content="Element Plus" font-size="16" font-color="#000000">
            <div style="height: 150px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px" />
          </ElWatermark>
        </div>
        <div class="relative flex-1">
          <ElWatermark content="Element Plus" font-size="20" font-color="#409eff" font-weight="bold">
            <div style="height: 150px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px" />
          </ElWatermark>
        </div>
        <div class="relative flex-1">
          <ElWatermark content="Element Plus" font-size="24" font-color="#f56c6c" font-weight="bold">
            <div style="height: 150px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px" />
          </ElWatermark>
        </div>
      </div>
    </div>

    <!-- 区域8：在不同的容器中添加水印 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        在不同的容器中添加水印
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以在任何容器中添加水印。</p>
      <div class="grid grid-cols-2 gap-4">
        <div class="relative">
          <ElWatermark content="Element Plus">
            <div style="height: 150px; padding: 20px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px">
              <p>这是一个带水印的容器</p>
              <p>你可以在里面放置任何内容</p>
            </div>
          </ElWatermark>
        </div>
        <div class="relative">
          <ElWatermark content="Element Plus" :image="source.url">
            <div style="height: 150px; padding: 20px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px">
              <p>这是另一个带水印的容器</p>
              <p>使用图片水印</p>
            </div>
          </ElWatermark>
        </div>
      </div>
    </div>

    <!-- 区域9：自定义文字颜色和透明度 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义文字颜色和透明度
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以通过 font-color 和 font-alpha 属性设置水印的颜色和透明度。</p>
      <div class="flex gap-4">
        <div class="relative flex-1">
          <ElWatermark content="Element Plus" font-color="#000000" :font-alpha="1">
            <div style="height: 150px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px" />
          </ElWatermark>
        </div>
        <div class="relative flex-1">
          <ElWatermark content="Element Plus" font-color="#000000" :font-alpha="0.5">
            <div style="height: 150px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px" />
          </ElWatermark>
        </div>
        <div class="relative flex-1">
          <ElWatermark content="Element Plus" font-color="#000000" :font-alpha="0.2">
            <div style="height: 150px; background-color: #f5f7fa; border: 1px solid #e4e7ed; border-radius: 4px" />
          </ElWatermark>
        </div>
      </div>
    </div>

    <!-- 区域10：动态修改水印 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        动态修改水印
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">可以通过修改绑定的数据来动态改变水印内容。</p>
      <div class="mb-4 flex gap-2">
        <ElButton @click="content = 'Element Plus'">Element Plus</ElButton>
        <ElButton @click="content = 'Vue 3'">Vue 3</ElButton>
        <ElButton @click="content = 'TypeScript'">TypeScript</ElButton>
      </div>
      <div class="relative">
        <ElWatermark :content="content">
          <div style="height: 150px; background-color: #f5f7fa" />
        </ElWatermark>
      </div>
    </div>
  </div>
</template>
