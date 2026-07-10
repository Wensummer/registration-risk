<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Icon } from '@udp/component-ui';

// 基础数值
const value = ref(12);
const max = ref(99);

// 动态数值
const dynamicValue = ref(5);

const increaseValue = () => {
  dynamicValue.value++;
};

const decreaseValue = () => {
  if (dynamicValue.value > 0) {
    dynamicValue.value--;
  }
};

// 点位状态
const dotActive = ref(true);

const toggleDot = () => {
  dotActive.value = !dotActive.value;
  ElMessage.info(dotActive.value ? '显示红点' : '隐藏红点');
};

// 自定义内容
const customContent = ref('new');

// 点击事件
const handleClick = () => {
  ElMessage.success('点击了 Badge');
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Badge 标记 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-regular))]">
        用于展示新消息数量或状态的标记组件
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        显示数字标记，可以设置最大值
      </p>
      <div class="flex gap-6 flex-wrap items-center">
        <UdpBadge :value="12" class="item">
          <UdpButton>评论</UdpButton>
        </UdpBadge>
        <UdpBadge :value="3" class="item">
          <UdpButton>回复</UdpButton>
        </UdpBadge>
        <UdpBadge :value="1" class="item" type="primary">
          <UdpButton>消息</UdpButton>
        </UdpBadge>
        <UdpBadge :value="2" class="item" type="warning">
          <UdpButton>通知</UdpButton>
        </UdpBadge>
      </div>
    </div>

    <!-- 区域2：最大值 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        最大值
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        使用 max 属性设置最大值，超过时显示 max+ 而不是具体的数字
      </p>
      <div class="flex gap-6 flex-wrap items-center">
        <UdpBadge :value="200" :max="99" class="item">
          <UdpButton>评论</UdpButton>
        </UdpBadge>
        <UdpBadge :value="100" :max="10" class="item">
          <UdpButton>回复</UdpButton>
        </UdpBadge>
        <UdpBadge :value="1000" :max="999" class="item">
          <UdpButton>消息</UdpButton>
        </UdpBadge>
      </div>
    </div>

    <!-- 区域3：自定义内容 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义内容
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        可以显示自定义的文字或图标
      </p>
      <div class="flex gap-6 flex-wrap items-center">
        <UdpBadge value="new" class="item">
          <UdpButton>消息</UdpButton>
        </UdpBadge>
        <UdpBadge value="hot" class="item">
          <UdpButton>热门</UdpButton>
        </UdpBadge>
        <UdpBadge :value="customContent" class="item">
          <ElButton>动态</ElButton>
        </UdpBadge>
        <UdpBadge is-dot class="item">
          <ElButton>查询</ElButton>
        </UdpBadge>
        <UdpBadge is-dot class="item">
          <ElButton circle>
            <Icon name="mdi:bell" />
          </ElButton>
        </UdpBadge>
      </div>
    </div>

    <!-- 区域4：红点 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        红点
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 is-dot 属性显示红点标记
      </p>
      <div class="flex gap-6 flex-wrap items-center">
        <UdpBadge is-dot class="item">数据查询</UdpBadge>
        <UdpBadge is-dot class="item">
          <ElButton type="primary" plain>数据同步</ElButton>
        </UdpBadge>
        <UdpBadge is-dot class="item">
          <ElButton type="success" plain>
            <Icon name="mdi:check" />
          </ElButton>
        </UdpBadge>
        <UdpBadge is-dot class="item">
          <UdpAvatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
        </UdpBadge>
      </div>
    </div>

    <!-- 区域5：不同类型 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同类型
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 type 属性设置 Badge 类型
      </p>
      <div class="flex gap-6 flex-wrap items-center">
        <UdpBadge :value="12" type="primary" class="item">
          <ElButton>primary</ElButton>
        </UdpBadge>
        <UdpBadge :value="3" type="success" class="item">
          <ElButton>success</ElButton>
        </UdpBadge>
        <UdpBadge :value="5" type="warning" class="item">
          <ElButton>warning</ElButton>
        </UdpBadge>
        <UdpBadge :value="8" type="danger" class="item">
          <ElButton>danger</ElButton>
        </UdpBadge>
        <UdpBadge :value="10" type="info" class="item">
          <ElButton>info</ElButton>
        </UdpBadge>
      </div>
    </div>

    <!-- 区域6：动态数值 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        动态数值
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        动态改变 Badge 的数值
      </p>
      <div class="space-y-4">
        <div class="flex items-center gap-4">
          <UdpBadge :value="dynamicValue" :max="15" class="item">
            <UdpButton>消息</UdpButton>
          </UdpBadge>
          <ElButton type="primary" @click="increaseValue">增加</ElButton>
          <ElButton @click="decreaseValue">减少</ElButton>
        </div>
        <div class="flex items-center gap-4">
          <UdpBadge :value="dynamicValue" class="item">
            <UdpAvatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
          </UdpBadge>
          <span class="text-sm text-[hsl(var(--foreground-secondary))]">当前数值：{{ dynamicValue }}</span>
        </div>
      </div>
    </div>

    <!-- 区域7：状态切换 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        状态切换
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        点击按钮切换红点显示状态
      </p>
      <div class="flex items-center gap-4">
        <UdpBadge :is-dot="dotActive" class="item">
          <ElButton>待办事项</ElButton>
        </UdpBadge>
        <UdpBadge :is-dot="dotActive" class="item">
          <UdpAvatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
        </UdpBadge>
        <ElButton @click="toggleDot">
          {{ dotActive ? '隐藏' : '显示' }}红点
        </ElButton>
      </div>
    </div>

    <!-- 区域8：单独显示 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        单独显示
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        Badge 可以单独使用，不包裹其他元素
      </p>
      <div class="flex gap-6 flex-wrap items-center">
        <UdpBadge :value="12" />
        <UdpBadge :value="3" type="primary" />
        <UdpBadge :value="100" :max="99" type="success" />
        <UdpBadge is-dot />
      </div>
    </div>

    <!-- 区域9：不同元素包裹 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同元素包裹
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        Badge 可以包裹各种元素
      </p>
      <div class="flex gap-6 flex-wrap items-center">
        <!-- 按钮 -->
        <UdpBadge :value="5" class="item">
          <ElButton type="primary">按钮</ElButton>
        </UdpBadge>

        <!-- 圆形按钮 -->
        <UdpBadge :value="3" class="item">
          <ElButton circle>
            <Icon name="mdi:bell" />
          </ElButton>
        </UdpBadge>

        <!-- 链接 -->
        <UdpBadge :value="8" class="item">
          <ElButton link type="primary">链接</ElButton>
        </UdpBadge>

        <!-- 头像 -->
        <UdpBadge :value="10" class="item">
          <ElAvatar :size="50" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
        </UdpBadge>

        <!-- 卡片 -->
        <UdpBadge :value="2" class="item">
          <div class="w-32 h-16 bg-gray-100 rounded flex items-center justify-center">
            卡片内容
          </div>
        </UdpBadge>
      </div>
    </div>

    <!-- 区域10：自定义样式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义样式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        通过自定义样式调整 Badge 的外观
      </p>
      <div class="flex gap-6 flex-wrap items-center">
        <UdpBadge :value="12" class="item">
          <ElButton>默认</ElButton>
        </UdpBadge>
        <UdpBadge :value="hot" class="item">
          <ElButton>文字</ElButton>
        </UdpBadge>
        <UdpBadge :value="12" type="primary" class="item">
          <ElButton>主色</ElButton>
        </UdpBadge>
        <UdpBadge :value="12" type="success" class="item">
          <ElButton>成功</ElButton>
        </UdpBadge>
      </div>
    </div>

    <!-- 区域11：实际应用场景 -->
    <div class="bg-white rounded-[var(--radius)] p-6">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        实际应用场景
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        在实际业务中的应用示例
      </p>

      <!-- 消息中心 -->
      <div class="mb-6">
        <h4 class="m-0 mb-3 text-sm font-medium text-[hsl(var(--foreground))]">消息中心</h4>
        <div class="flex gap-4">
          <UdpBadge :value="12" class="item">
            <ElButton type="primary" plain>
              <Icon name="mdi:email-outline" class="mr-1" />
              邮件
            </ElButton>
          </UdpBadge>
          <UdpBadge :value="5" type="warning" class="item">
            <ElButton type="warning" plain>
              <Icon name="mdi:bell-outline" class="mr-1" />
              通知
            </ElButton>
          </UdpBadge>
          <UdpBadge :value="3" type="danger" class="item">
            <ElButton type="danger" plain>
              <Icon name="mdi:alert-circle-outline" class="mr-1" />
              警告
            </ElButton>
          </UdpBadge>
          <UdpBadge is-dot class="item">
            <ElButton type="success" plain>
              <Icon name="mdi:check-circle-outline" class="mr-1" />
              已完成
            </ElButton>
          </UdpBadge>
        </div>
      </div>

      <!-- 用户列表 -->
      <div class="mb-6">
        <h4 class="m-0 mb-3 text-sm font-medium text-[hsl(var(--foreground))]">用户在线状态</h4>
        <div class="flex gap-6 items-center">
          <div class="flex flex-col items-center gap-2">
            <UdpBadge is-dot type="success" class="item">
              <ElAvatar :size="50" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
            </UdpBadge>
            <span class="text-sm">在线</span>
          </div>
          <div class="flex flex-col items-center gap-2">
            <UdpBadge is-dot type="warning" class="item">
              <ElAvatar :size="50" src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
            </UdpBadge>
            <span class="text-sm">忙碌</span>
          </div>
          <div class="flex flex-col items-center gap-2">
            <UdpBadge is-dot type="info" class="item">
              <ElAvatar :size="50" src="https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png" />
            </UdpBadge>
            <span class="text-sm">离线</span>
          </div>
          <div class="flex flex-col items-center gap-2">
            <UdpBadge :value="3" class="item">
              <ElAvatar :size="50" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
            </UdpBadge>
            <span class="text-sm">新消息</span>
          </div>
        </div>
      </div>

      <!-- 导航菜单 -->
      <div>
        <h4 class="m-0 mb-3 text-sm font-medium text-[hsl(var(--foreground))]">导航菜单</h4>
        <div class="flex gap-4">
          <UdpBadge :value="8" class="item">
            <ElButton plain>待处理</ElButton>
          </UdpBadge>
          <UdpBadge :value="12" type="primary" class="item">
            <ElButton type="primary" plain>我的任务</ElButton>
          </UdpBadge>
          <UdpBadge is-dot class="item">
            <ElButton plain>系统设置</ElButton>
          </UdpBadge>
        </div>
      </div>
    </div>
  </div>
</template>
