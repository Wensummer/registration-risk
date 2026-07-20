<script setup lang="ts">
import { ref } from 'vue';

const activeTab = ref('first');
const tabPosition = ref('top');
const editableTabsValue = ref('2');
const editableTabs = ref([
  { title: '标签1', name: '1' },
  { title: '标签2', name: '2' },
  { title: '标签3', name: '3' },
  { title: '标签4', name: '4' },
  { title: '标签5', name: '5' },
]);

const handleTabsEdit = (targetName: string, action: 'remove' | 'add') => {
  if (action === 'remove') {
    const tabs = editableTabs.value;
    let activeName = editableTabsValue.value;
    if (activeName === targetName) {
      tabs.forEach((tab, index) => {
        if (tab.name === targetName) {
          const nextTab = tabs[index + 1] || tabs[index - 1];
          if (nextTab) {
            activeName = nextTab.name;
          }
        }
      });
    }
    editableTabsValue.value = activeName;
    editableTabs.value = tabs.filter((tab) => tab.name !== targetName);
  } else if (action === 'add') {
    const newTab = {
      title: `新标签${editableTabs.value.length + 1}`,
      name: `${editableTabs.value.length + 1}`,
    };
    editableTabs.value.push(newTab);
    editableTabsValue.value = newTab.name;
  }
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        Tabs 标签页
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        标签页分隔内容，使内容在同一个页面层级进行展示
      </p>
    </div>

    <!-- 区域1：基础用法 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础用法
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        基础用法，简单易用的标签页
      </p>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="标签1" name="first">标签1的内容</el-tab-pane>
        <el-tab-pane label="标签2" name="second">标签2的内容</el-tab-pane>
        <el-tab-pane label="标签3" name="third">标签3的内容</el-tab-pane>
        <el-tab-pane label="标签4" name="fourth">标签4的内容</el-tab-pane>
        <el-tab-pane label="标签5" name="fifth">标签5的内容</el-tab-pane>
      </el-tabs>
    </div>

    <!-- 区域2：卡片风格的标签 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        卡片风格的标签
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        标签页以卡片形式展示，增强视觉层次感
      </p>
      <el-tabs v-model="activeTab" type="card">
        <el-tab-pane label="标签1" name="first">标签1的内容</el-tab-pane>
        <el-tab-pane label="标签2" name="second">标签2的内容</el-tab-pane>
        <el-tab-pane label="标签3" name="third">标签3的内容</el-tab-pane>
      </el-tabs>
    </div>

    <!-- 区域3：带有边框的卡片风格 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        带有边框的卡片风格
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        标签页带有边框，强化卡片边界感
      </p>
      <el-tabs v-model="activeTab" type="border-card">
        <el-tab-pane label="标签1" name="first">标签1的内容</el-tab-pane>
        <el-tab-pane label="标签2" name="second">标签2的内容</el-tab-pane>
        <el-tab-pane label="标签3" name="third">标签3的内容</el-tab-pane>
      </el-tabs>
    </div>

    <!-- 区域4：标签位置的设置 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        标签位置的设置
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        标签页可灵活设置在顶部、右侧、底部、左侧
      </p>
      <div class="space-y-4">
        <div>
          <p class="text-sm text-gray-600 mb-2">顶部位置</p>
          <el-tabs v-model="activeTab" tab-position="top">
            <el-tab-pane label="标签1" name="first">顶部-标签1的内容</el-tab-pane>
            <el-tab-pane label="标签2" name="second">顶部-标签2的内容</el-tab-pane>
            <el-tab-pane label="标签3" name="third">顶部-标签3的内容</el-tab-pane>
          </el-tabs>
        </div>
        <div>
          <p class="text-sm text-gray-600 mb-2">右侧位置</p>
          <el-tabs v-model="activeTab" tab-position="right" style="height: 200px">
            <el-tab-pane label="标签1" name="first">右侧-标签1的内容</el-tab-pane>
            <el-tab-pane label="标签2" name="second">右侧-标签2的内容</el-tab-pane>
            <el-tab-pane label="标签3" name="third">右侧-标签3的内容</el-tab-pane>
          </el-tabs>
        </div>
        <div>
          <p class="text-sm text-gray-600 mb-2">底部位置</p>
          <el-tabs v-model="activeTab" tab-position="bottom">
            <el-tab-pane label="标签1" name="first">底部-标签1的内容</el-tab-pane>
            <el-tab-pane label="标签2" name="second">底部-标签2的内容</el-tab-pane>
            <el-tab-pane label="标签3" name="third">底部-标签3的内容</el-tab-pane>
          </el-tabs>
        </div>
        <div>
          <p class="text-sm text-gray-600 mb-2">左侧位置</p>
          <el-tabs v-model="activeTab" tab-position="left" style="height: 200px">
            <el-tab-pane label="标签1" name="first">左侧-标签1的内容</el-tab-pane>
            <el-tab-pane label="标签2" name="second">左侧-标签2的内容</el-tab-pane>
            <el-tab-pane label="标签3" name="third">左侧-标签3的内容</el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </div>

    <!-- 区域5：动态增减标签页 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        动态增减标签页
      </h3>
      <p class="m-0 mb-4 text-sm text-gray-500">
        通过操作按钮动态添加或删除标签页
      </p>
      <el-tabs v-model="editableTabsValue" type="card" closable @tab-remove="handleTabsEdit">
        <el-tab-pane
          v-for="item in editableTabs"
          :key="item.name"
          :label="item.title"
          :name="item.name"
        >
          {{ item.title }}的内容
        </el-tab-pane>
      </el-tabs>
      <el-button class="mt-4" @click="handleTabsEdit('', 'add')">添加标签页</el-button>
    </div>
  </div>
</template>
