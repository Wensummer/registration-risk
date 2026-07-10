<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { Icon } from '@udp/component-ui';

// 头像列表
const avatarList = ref([
  'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
  'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png',
  'https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png',
  'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
  'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png',
  'https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png',
]);

// 适应方式
const fitOptions = ['fill', 'contain', 'cover', 'none', 'scale-down'];
const currentFit = ref('cover');

// 头像组折叠
const collapseAvatars = ref(false);

// 点击事件
const handleAvatarClick = (index: number) => {
  ElMessage.success(`点击了头像 ${index + 1}`);
};

// 加载失败
const handleError = () => {
  ElMessage.error('头像加载失败');
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Avatar 头像 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-regular))]">
        用于代表用户或事物，支持图片、图标或字符形式
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        基础的头像展示
      </p>
      <div class="flex gap-4 flex-wrap items-center">
        <UdpAvatar :size="50" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
        <UdpAvatar :size="50" src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
        <UdpAvatar :size="50" src="https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png" />
      </div>
    </div>

    <!-- 区域2：不同尺寸 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同尺寸
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 size 属性设置头像大小
      </p>
      <div class="flex gap-4 flex-wrap items-center">
        <UdpAvatar :size="30" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
        <UdpAvatar :size="40" src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
        <UdpAvatar :size="50" src="https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png" />
        <UdpAvatar :size="60" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
        <UdpAvatar :size="70" src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
        <UdpAvatar :size="80" src="https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png" />
      </div>
    </div>

    <!-- 区域3：类型与颜色 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        类型与颜色
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 type 属性设置头像类型，支持 primary、success、warning、danger、info
      </p>
      <div class="flex gap-4 flex-wrap items-center">
        <UdpAvatar>U</UdpAvatar>
        <UdpAvatar type="primary">A</UdpAvatar>
        <UdpAvatar type="success">B</UdpAvatar>
        <UdpAvatar type="warning">C</UdpAvatar>
        <UdpAvatar type="danger">D</UdpAvatar>
        <UdpAvatar type="info">E</UdpAvatar>
      </div>
    </div>

    <!-- 区域4：图标头像 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        图标头像
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        头像内可以显示图标
      </p>
      <div class="flex gap-4 flex-wrap items-center">
        <UdpAvatar :size="50">
          <Icon name="mdi:user" />
        </UdpAvatar>
        <UdpAvatar :size="50" type="primary">
          <Icon name="mdi:home" />
        </UdpAvatar>
        <UdpAvatar :size="50" type="success">
          <Icon name="mdi:check" />
        </UdpAvatar>
        <UdpAvatar :size="50" type="warning">
          <Icon name="mdi:bell" />
        </UdpAvatar>
        <UdpAvatar :size="50" type="danger">
          <Icon name="mdi:heart" />
        </UdpAvatar>
      </div>
    </div>

    <!-- 区域5：图片适配方式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        图片适配方式
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 fit 属性设置图片在头像框内的适配方式
      </p>
      <div class="space-y-4">
        <div>
          <UdpRadioGroup v-model="currentFit">
            <UdpRadio label="fill">fill</UdpRadio>
            <UdpRadio label="contain">contain</UdpRadio>
            <UdpRadio label="cover">cover</UdpRadio>
            <UdpRadio label="none">none</UdpRadio>
            <UdpRadio label="scale-down">scale-down</UdpRadio>
          </UdpRadioGroup>
        </div>
        <UdpAvatar :size="100" :fit="currentFit as any" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
      </div>
    </div>

    <!-- 区域6：头像组 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        头像组
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 UdpAvatarGroup 展示头像组，支持折叠
      </p>
      <div class="flex gap-8 flex-wrap items-center">
        <UdpAvatarGroup collapse-avatars :max-collapse-avatars="3" :size="50" collapse-avatars-tooltip>
          <UdpAvatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
        </UdpAvatarGroup>

        <UdpAvatarGroup collapse-avatars :max-collapse-avatars="5" :size="50" collapse-avatars-tooltip>
          <UdpAvatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
        </UdpAvatarGroup>

        <UdpAvatarGroup collapse-avatars :max-collapse-avatars="2" :size="50">
          <UdpAvatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
          <UdpAvatar src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
        </UdpAvatarGroup>
      </div>
    </div>

    <!-- 区域7：可点击头像 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        可点击头像
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        添加点击事件，点击头像触发操作
      </p>
      <div class="flex gap-4 flex-wrap items-center">
        <UdpAvatar
          v-for="(avatar, index) in avatarList"
          :key="index"
          :size="50"
          :src="avatar"
          class="cursor-pointer hover:opacity-80 transition-opacity"
          @click="handleAvatarClick(index)"
        />
      </div>
    </div>

    <!-- 区域8：加载失败 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        加载失败
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        图片加载失败时的降级显示
      </p>
      <div class="flex gap-4 flex-wrap items-center">
        <UdpAvatar :size="50" src="https://invalid-url.com/image.png" @error="handleError">
          <Icon name="mdi:image-off" />
        </UdpAvatar>
        <UdpAvatar :size="50" src="https://invalid-url.com/image.png" @error="handleError">
          加载失败
        </UdpAvatar>
      </div>
    </div>

    <!-- 区域9：方形头像 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        方形头像
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 shape 属性设置头像形状为方形
      </p>
      <div class="flex gap-4 flex-wrap items-center">
        <UdpAvatar
          shape="square"
          :size="50"
          src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
        />
        <UdpAvatar shape="square" :size="50" type="primary">U</UdpAvatar>
        <UdpAvatar shape="square" :size="50">
          <Icon name="mdi:user" />
        </UdpAvatar>
      </div>
    </div>

    <!-- 区域10：带角标 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带角标
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        配合 Badge 组件显示角标
      </p>
      <div class="flex gap-6 flex-wrap items-center">
        <UdpBadge is-dot>
          <UdpAvatar :size="50" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
        </UdpBadge>
        <UdpBadge :value="3">
          <UdpAvatar :size="50" src="https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png" />
        </UdpBadge>
        <UdpBadge :value="99" :max="10">
          <UdpAvatar :size="50" src="https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png" />
        </UdpBadge>
        <UdpBadge is-dot type="success">
          <UdpAvatar :size="50" type="primary">U</UdpAvatar>
        </UdpBadge>
      </div>
    </div>

    <!-- 区域11：不同样式组合 -->
    <div class="bg-white rounded-[var(--radius)] p-6">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同样式组合
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        各种样式的组合展示
      </p>
      <div class="space-y-6">
        <!-- 圆形头像 -->
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">圆形头像</h4>
          <div class="flex gap-4 flex-wrap items-center">
            <UdpAvatar :size="40">U</UdpAvatar>
            <UdpAvatar :size="50" type="primary">A</UdpAvatar>
            <UdpAvatar :size="60" type="success">B</UdpAvatar>
            <UdpAvatar :size="70" src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png" />
          </div>
        </div>

        <!-- 方形头像 -->
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">方形头像</h4>
          <div class="flex gap-4 flex-wrap items-center">
            <UdpAvatar shape="square" :size="40">U</UdpAvatar>
            <UdpAvatar shape="square" :size="50" type="primary">A</UdpAvatar>
            <UdpAvatar shape="square" :size="60" type="success">B</UdpAvatar>
            <UdpAvatar
              shape="square"
              :size="70"
              src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
            />
          </div>
        </div>

        <!-- 图标头像 -->
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">图标头像</h4>
          <div class="flex gap-4 flex-wrap items-center">
            <UdpAvatar :size="50">
              <Icon name="mdi:user" />
            </UdpAvatar>
            <UdpAvatar :size="50" type="primary">
              <Icon name="mdi:home" />
            </UdpAvatar>
            <UdpAvatar :size="50" type="success">
              <Icon name="mdi:check" />
            </UdpAvatar>
            <UdpAvatar :size="50" shape="square">
              <Icon name="mdi:cog" />
            </UdpAvatar>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.item {
  margin-right: 16px;
}
</style>
