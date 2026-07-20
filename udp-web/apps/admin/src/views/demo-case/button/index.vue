<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Icon } from '@udp/component-ui'
import { UdpButton, UdpButtonGroup } from '@udp/ui'
import { Check, Plus, WarnTriangleFilled, ArrowRight, ArrowLeft } from '@element-plus/icons-vue'

// 交互状态
const loading = ref(false);

// 按钮点击事件处理
const handleClick = (message: string) => {
  ElMessage.success(message);
};

const handleLoading = () => {
  loading.value = true;
  setTimeout(() => {
    loading.value = false;
  }, 2000);
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        按钮组件 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-regular))]">
        基于 Element Plus 封装的 UDP UI 按钮组件，展示各种类型、尺寸和状态
      </p>
    </div>

    <!-- 区域1：基础按钮类型 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础按钮类型
      </h3>
      <div class="flex gap-3 flex-wrap items-center">
        <UdpButton @click="handleClick('默认按钮')">默认按钮</UdpButton>
        <UdpButton type="primary" @click="handleClick('主要按钮')">
          主要按钮
        </UdpButton>
        <UdpButton type="success" @click="handleClick('成功按钮')">
          成功按钮
        </UdpButton>
        <UdpButton type="info" @click="handleClick('信息按钮')">信息按钮</UdpButton>
        <UdpButton type="warning" @click="handleClick('警告按钮')">
          警告按钮
        </UdpButton>
        <UdpButton type="danger" @click="handleClick('危险按钮')">
          危险按钮
        </UdpButton>
      </div>
    </div>

    <!-- 区域2：朴素按钮 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        朴素按钮（Plain）
      </h3>
      <div class="flex gap-3 flex-wrap items-center">
        <UdpButton plain @click="handleClick('朴素默认按钮')">
          朴素默认
        </UdpButton>
        <UdpButton type="primary" plain @click="handleClick('朴素主要按钮')">
          朴素主要
        </UdpButton>
        <UdpButton type="success" plain @click="handleClick('朴素成功按钮')">
          朴素成功
        </UdpButton>
        <UdpButton type="info" plain @click="handleClick('朴素信息按钮')">
          朴素信息
        </UdpButton>
        <UdpButton type="warning" plain @click="handleClick('朴素警告按钮')">
          朴素警告
        </UdpButton>
        <UdpButton type="danger" plain @click="handleClick('朴素危险按钮')">
          朴素危险
        </UdpButton>
      </div>
    </div>

    <!-- 区域3：按钮尺寸 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        按钮尺寸
      </h3>
      <div class="flex gap-3 flex-wrap items-center">
        <UdpButton type="primary" size="large" @click="handleClick('大号按钮')">
          大号按钮
        </UdpButton>
        <UdpButton type="primary" @click="handleClick('默认尺寸按钮')">
          默认尺寸
        </UdpButton>
        <UdpButton type="primary" size="small" @click="handleClick('小号按钮')">
          小号按钮
        </UdpButton>
      </div>
      <div class="flex gap-3 flex-wrap items-center mt-4">
        <UdpButton type="primary" :icon="Check" size="large" @click="handleClick('确认')">
          大号按钮
        </UdpButton>
        <UdpButton type="primary" :icon="Check" @click="handleClick('确认')">
          默认尺寸
        </UdpButton>
        <UdpButton type="primary" :icon="Check" size="small" @click="handleClick('确认')">
          小号按钮
        </UdpButton>
      </div>
    </div>

    <!-- 区域4：圆角按钮 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        圆角按钮
      </h3>
      <div class="flex gap-3 flex-wrap items-center">
        <UdpButton type="primary" round @click="handleClick('圆角主要按钮')">
          圆角主要
        </UdpButton>
        <UdpButton type="success" round @click="handleClick('圆角成功按钮')">
          圆角成功
        </UdpButton>
        <UdpButton type="warning" round @click="handleClick('圆角警告按钮')">
          圆角警告
        </UdpButton>
        <UdpButton type="danger" round @click="handleClick('圆角危险按钮')">
          圆角危险
        </UdpButton>
      </div>
    </div>

    <!-- 区域5：图标按钮 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        图标按钮
      </h3>
      <div class="flex gap-3 flex-wrap items-center">
        <UdpButton type="primary" @click="handleClick('搜索')">
          <template #icon>
            <Icon name="mdi:search" />
          </template>
          搜索
        </UdpButton>
        <UdpButton type="success" :icon="Check" @click="handleClick('确认')">
          确认
        </UdpButton>
        <UdpButton type="warning" :icon="WarnTriangleFilled" @click="handleClick('警告')">
          <template #icon>
            <Icon name="mdi:search" />
          </template>
          警告
        </UdpButton>
        <UdpButton type="danger" @click="handleClick('删除')">
          <Icon name="hx-line-built-in:delete-bin-6-line" class="mr-1" />
          删除
        </UdpButton>
        <UdpButton type="info" @click="handleClick('下载')">
          <Icon name="hx-line-built-in:download-2-line" class="mr-1" />
          下载
        </UdpButton>
        <UdpButton type="primary" :icon="Plus" @click="handleClick('添加')" />
        <UdpButton type="success" :icon="Check" @click="handleClick('确认')" />
        <UdpButton type="warning" circle @click="handleClick('警告')">
          <template #icon>
            <Icon name="mdi:search" />
          </template>
        </UdpButton>
        <UdpButton type="danger" circle @click="handleClick('关闭')">
          <template #icon>
            <Icon name="hx-line-built-in:close" />
          </template>
        </UdpButton>
      </div>
    </div>

    <!-- 区域6：按钮状态 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        按钮状态
      </h3>
      <div class="flex gap-3 flex-wrap items-center">
        <UdpButton type="primary" :loading="loading" @click="handleLoading">
          加载状态
        </UdpButton>
        <UdpButton type="success" :loading="loading" @click="handleLoading">
          加载中
        </UdpButton>
        <UdpButton disabled>禁用按钮</UdpButton>
        <UdpButton type="primary" disabled>禁用主要</UdpButton>
        <UdpButton type="success" disabled>禁用成功</UdpButton>
        <UdpButton type="warning" disabled>禁用警告</UdpButton>
        <UdpButton type="danger" disabled>禁用危险</UdpButton>
      </div>
    </div>

    <!-- 区域7：按钮组 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        按钮组
      </h3>
      <div class="flex gap-3 flex-wrap items-center">
        <UdpButtonGroup>
          <UdpButton type="primary" :icon="ArrowLeft">
            上一页
          </UdpButton>
          <UdpButton type="primary">
            当前页
          </UdpButton>
          <UdpButton type="primary">
            下一页
            <el-icon class="el-icon--right"><ArrowRight /></el-icon>
          </UdpButton>
        </UdpButtonGroup>

        <UdpButtonGroup>
          <UdpButton type="success">
            <template #icon>
              <Icon name="hx-line-built-in:file-copy-line" />
            </template>
          </UdpButton>
          <UdpButton type="success">
            <template #icon>
              <Icon name="hx-line-built-in:scissors-cut-line" />
            </template>
          </UdpButton>
          <UdpButton type="success">
            <template #icon>
              <Icon name="hx-line-built-in:passport-line" />
            </template>
          </UdpButton>
        </UdpButtonGroup>

        <UdpButtonGroup direction="vertical">
          <UdpButton type="warning">
            <template #icon>
              <Icon name="hx-line-built-in:edit-line" />
            </template>
          </UdpButton>
          <UdpButton type="warning">
            <template #icon>
              <Icon name="hx-line-built-in:eye-line" />
            </template>
          </UdpButton>
          <UdpButton type="warning">
            <template #icon>
              <Icon name="hx-line-built-in:passport-line" />
            </template>
          </UdpButton>
        </UdpButtonGroup>
      </div>
    </div>
  </div>
</template>
