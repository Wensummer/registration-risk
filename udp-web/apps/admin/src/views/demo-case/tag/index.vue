<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

// 标签数据
const tags = ref([
  { name: '标签一', type: '' },
  { name: '标签二', type: 'success' },
  { name: '标签三', type: 'info' },
  { name: '标签四', type: 'warning' },
  { name: '标签五', type: 'danger' },
]);

// 动态标签
const dynamicTags = ref(['标签一', '标签二', '标签三']);
const inputVisible = ref(false);
const inputValue = ref('');

const handleClose = (tag: string) => {
  dynamicTags.value.splice(dynamicTags.value.indexOf(tag), 1);
};

const showInput = () => {
  inputVisible.value = true;
};

const handleInputConfirm = () => {
  if (inputValue.value) {
    dynamicTags.value.push(inputValue.value);
  }
  inputVisible.value = false;
  inputValue.value = '';
};

// 标签点击
const handleTagClick = (tag: any) => {
  ElMessage.success(`点击了标签：${tag.name}`);
};

// 关闭事件
const handleCloseEvent = () => {
  ElMessage.info('标签已关闭');
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Tag 标签 (UDP UI)
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-regular))]">
        用于标记和分类的组件，提供多种类型、尺寸和样式
      </p>
    </div>

    <!-- 区域1：基础标签 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础标签
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        不同类型的标签展示
      </p>
      <div class="flex gap-2 flex-wrap items-center">
        <UdpTag>默认标签</UdpTag>
        <UdpTag type="success">成功</UdpTag>
        <UdpTag type="info">信息</UdpTag>
        <UdpTag type="warning">警告</UdpTag>
        <UdpTag type="danger">危险</UdpTag>
      </div>
    </div>

    <!-- 区域2：可关闭标签 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        可关闭标签
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        带关闭按钮的标签，点击关闭按钮可移除标签
      </p>
      <div class="flex gap-2 flex-wrap items-center">
        <UdpTag closable @close="handleCloseEvent">默认标签</UdpTag>
        <UdpTag type="success" closable @close="handleCloseEvent">成功</UdpTag>
        <UdpTag type="info" closable @close="handleCloseEvent">信息</UdpTag>
        <UdpTag type="warning" closable @close="handleCloseEvent">警告</UdpTag>
        <UdpTag type="danger" closable @close="handleCloseEvent">危险</UdpTag>
      </div>
    </div>

    <!-- 区域3：不同尺寸 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同尺寸
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        提供大号、默认、小号三种尺寸
      </p>
      <div class="flex gap-2 flex-wrap items-center">
        <UdpTag size="large">大号标签</UdpTag>
        <UdpTag>默认标签</UdpTag>
        <UdpTag size="small">小号标签</UdpTag>
      </div>
    </div>

    <!-- 区域4：圆角标签 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        圆角标签
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        使用 round 属性设置圆角样式
      </p>
      <div class="flex gap-2 flex-wrap items-center">
        <UdpTag round>默认</UdpTag>
        <UdpTag type="success" round>成功</UdpTag>
        <UdpTag type="info" round>信息</UdpTag>
        <UdpTag type="warning" round>警告</UdpTag>
        <UdpTag type="danger" round>危险</UdpTag>
      </div>
    </div>

    <!-- 区域5：自定义颜色 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义颜色
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        使用 color 属性自定义标签颜色
      </p>
      <div class="flex gap-2 flex-wrap items-center">
        <UdpTag color="#2270EF">蓝色</UdpTag>
        <UdpTag color="#11C67E">绿色</UdpTag>
        <UdpTag color="#FB8A4B">橙色</UdpTag>
        <UdpTag color="#FF674D">红色</UdpTag>
        <UdpTag color="#8284FD">紫色</UdpTag>
        <UdpTag color="#F467C5">粉色</UdpTag>
      </div>
    </div>

    <!-- 区域6：带图标标签 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带图标标签
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        标签内可以添加图标
      </p>
      <div class="flex gap-2 flex-wrap items-center">
        <UdpTag type="success">
          <template #default>
            <div class="flex items-center gap-1">
              <span class="w-2 h-2 rounded-full bg-green-500"></span>
              在线
            </div>
          </template>
        </UdpTag>
        <UdpTag type="info">
          <template #default>
            <div class="flex items-center gap-1">
              <span class="w-2 h-2 rounded-full bg-blue-500"></span>
              离线
            </div>
          </template>
        </UdpTag>
        <UdpTag type="warning">
          <template #default>
            <div class="flex items-center gap-1">
              <span class="w-2 h-2 rounded-full bg-orange-500"></span>
              忙碌
            </div>
          </template>
        </UdpTag>
        <UdpTag type="danger">
          <template #default>
            <div class="flex items-center gap-1">
              <span class="w-2 h-2 rounded-full bg-red-500"></span>
              请勿打扰
            </div>
          </template>
        </UdpTag>
      </div>
    </div>

    <!-- 区域7：动态编辑标签 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        动态编辑标签
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-regular))]">
        动态添加和删除标签
      </p>
      <div class="flex gap-2 flex-wrap items-center">
        <UdpTag
          v-for="tag in dynamicTags"
          :key="tag"
          closable
          :disable-transitions="false"
          @close="handleClose(tag)"
        >
          {{ tag }}
        </UdpTag>
        <UdpInput
          v-if="inputVisible"
          ref="saveTagInput"
          v-model="inputValue"
          class="w-20"
          size="small"
          @keyup.enter="handleInputConfirm"
          @blur="handleInputConfirm"
        />
        <ElButton v-else class="w-20" size="small" @click="showInput">
          + 新标签
        </ElButton>
      </div>
    </div>

    <!-- 区域8：标签点击事件 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        可点击标签
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        点击标签触发事件
      </p>
      <div class="flex gap-2 flex-wrap items-center">
        <UdpTag
          v-for="tag in tags"
          :key="tag.name"
          :type="tag.type as any"
          effect="plain"
          class="cursor-pointer hover:opacity-80"
          @click="handleTagClick(tag)"
        >
          {{ tag.name }}
        </UdpTag>
      </div>
    </div>

    <!-- 区域9：不同效果 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        不同效果
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        使用 effect 属性改变标签主题：dark / light / plain
      </p>
      <div class="space-y-4">
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">
            Dark 效果
          </h4>
          <div class="flex gap-2 flex-wrap items-center">
            <UdpTag effect="dark">默认</UdpTag>
            <UdpTag type="success" effect="dark">成功</UdpTag>
            <UdpTag type="info" effect="dark">信息</UdpTag>
            <UdpTag type="warning" effect="dark">警告</UdpTag>
            <UdpTag type="danger" effect="dark">危险</UdpTag>
          </div>
        </div>
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">
            Light 效果
          </h4>
          <div class="flex gap-2 flex-wrap items-center">
            <UdpTag effect="light">默认</UdpTag>
            <UdpTag type="success" effect="light">成功</UdpTag>
            <UdpTag type="info" effect="light">信息</UdpTag>
            <UdpTag type="warning" effect="light">警告</UdpTag>
            <UdpTag type="danger" effect="light">危险</UdpTag>
          </div>
        </div>
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground-secondary))]">
            Plain 效果
          </h4>
          <div class="flex gap-2 flex-wrap items-center">
            <UdpTag effect="plain">默认</UdpTag>
            <UdpTag type="success" effect="plain">成功</UdpTag>
            <UdpTag type="info" effect="plain">信息</UdpTag>
            <UdpTag type="warning" effect="plain">警告</UdpTag>
            <UdpTag type="danger" effect="plain">危险</UdpTag>
          </div>
        </div>
      </div>
    </div>

    <!-- 区域10：实际应用场景 -->
    <div class="bg-white rounded-[var(--radius)] p-6">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        实际应用场景
      </h3>
      <p class="mb-4 text-sm text-[hsl(var(--foreground-secondary))]">
        在实际业务中的应用示例
      </p>
      <div class="space-y-4">
        <!-- 文章标签 -->
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground))]">文章标签</h4>
          <div class="flex gap-2 flex-wrap items-center">
            <UdpTag type="primary">前端开发</UdpTag>
            <UdpTag type="success">Vue3</UdpTag>
            <UdpTag type="warning">TypeScript</UdpTag>
            <UdpTag type="info">Element Plus</UdpTag>
          </div>
        </div>

        <!-- 用户状态 -->
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground))]">用户状态</h4>
          <div class="flex gap-2 flex-wrap items-center">
            <UdpTag type="success" effect="dark">已认证</UdpTag>
            <UdpTag type="info">普通用户</UdpTag>
            <UdpTag type="danger" effect="dark">VIP会员</UdpTag>
          </div>
        </div>

        <!-- 任务优先级 -->
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground))]">任务优先级</h4>
          <div class="flex gap-2 flex-wrap items-center">
            <UdpTag type="danger" round>紧急</UdpTag>
            <UdpTag type="warning" round>高优先级</UdpTag>
            <UdpTag type="primary" round>普通</UdpTag>
            <UdpTag type="info" round>低优先级</UdpTag>
          </div>
        </div>

        <!-- 版本标签 -->
        <div>
          <h4 class="m-0 mb-2 text-sm font-medium text-[hsl(var(--foreground))]">版本标签</h4>
          <div class="flex gap-2 flex-wrap items-center">
            <UdpTag effect="dark" color="#409eff">v2.0.0</UdpTag>
            <UdpTag effect="dark" color="#67c23a">v1.5.0</UdpTag>
            <UdpTag effect="dark" color="#e6a23c">v1.0.0</UdpTag>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
