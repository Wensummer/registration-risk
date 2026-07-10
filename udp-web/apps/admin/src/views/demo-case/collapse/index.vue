<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

// 基础折叠面板
const activeNames = ref(['1']);

// 手风琴模式
const activeName = ref('1');

// 嵌套面板
const outerActive = ref(['1']);
const innerActive = ref(['1-1']);

// 自定义标题
const customActive = ref(['1']);

const handleChange = (active: string | string[]) => {
  console.log('当前激活:', active);
};

const handleItemClick = (name: string) => {
  ElMessage.success(`点击了: ${name}`);
};
</script>

<template>
  <div class="p-6 bg-background w-full h-full overflow-auto rounded-md">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        折叠面板组件
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        基于 Element Plus 的折叠面板组件，展示基础折叠、手风琴模式、嵌套面板等功能
      </p>
    </div>

    <!-- 区域1：基础折叠面板 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        基础折叠面板
      </h3>
      <div class="w-full">
        <el-collapse v-model="activeNames" @change="handleChange">
          <el-collapse-item title="一致性 Consistency" name="1">
            <div>与现实生活一致：与现实生活的流程、逻辑保持一致，遵循用户习惯的语言和概念；</div>
            <div>在界面中一致：所有的元素和结构需保持一致，比如：设计样式、图标和文本、元素的位置等。</div>
          </el-collapse-item>
          <el-collapse-item title="反馈 Feedback" name="2">
            <div>控制反馈：通过界面样式和交互动效让用户可以清晰的感知自己的操作；</div>
            <div>页面反馈：操作后，通过页面元素的变化清晰地展现当前状态。</div>
          </el-collapse-item>
          <el-collapse-item title="效率 Efficiency" name="3">
            <div>简化流程：设计简洁直观的操作流程；</div>
            <div>清晰明确：语言表达清晰且表意明确，让用户快速理解进而作出决策；</div>
            <div>帮助用户识别：界面简单直白，让用户快速识别而非回忆，减少用户记忆负担。</div>
          </el-collapse-item>
        </el-collapse>
      </div>
    </div>

    <!-- 区域2：手风琴模式 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        手风琴模式
      </h3>
      <div class="w-full">
        <el-collapse v-model="activeName" accordion>
          <el-collapse-item title="Vue.js" name="1">
            <div>Vue.js 是一套用于构建用户界面的渐进式框架。与其它大型框架不同的是，Vue 被设计为可以自底向上逐层应用。</div>
          </el-collapse-item>
          <el-collapse-item title="Element Plus" name="2">
            <div>Element Plus 是一套基于 Vue 3.0 的桌面端组件库，提供了丰富的组件和工具。</div>
          </el-collapse-item>
          <el-collapse-item title="TypeScript" name="3">
            <div>TypeScript 是 JavaScript 的超集，添加了类型系统和其他特性，帮助开发者编写更安全、更可靠的代码。</div>
          </el-collapse-item>
        </el-collapse>
      </div>
    </div>

    <!-- 区域3：自定义标题 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        自定义标题
      </h3>
      <div class="w-full">
        <el-collapse v-model="customActive">
          <el-collapse-item name="1">
            <template #title>
              <div class="flex items-center gap-2">
                <span class="w-2 h-2 bg-blue-500 rounded-full"></span>
                <span class="font-medium">自定义标题 1</span>
              </div>
            </template>
            <div>这是一段自定义标题的内容，可以添加图标、徽章等元素。</div>
          </el-collapse-item>
          <el-collapse-item name="2">
            <template #title>
              <div class="flex items-center gap-2">
                <span class="w-2 h-2 bg-green-500 rounded-full"></span>
                <span class="font-medium">自定义标题 2</span>
                <el-tag size="small" type="success">推荐</el-tag>
              </div>
            </template>
            <div>标题中可以包含任何自定义内容，比如标签、图标等。</div>
          </el-collapse-item>
          <el-collapse-item name="3">
            <template #title>
              <div class="flex items-center gap-2">
                <span class="w-2 h-2 bg-orange-500 rounded-full"></span>
                <span class="font-medium">自定义标题 3</span>
                <el-tag size="small" type="warning">热门</el-tag>
              </div>
            </template>
            <div>使用插槽可以完全自定义标题的样式和内容。</div>
          </el-collapse-item>
        </el-collapse>
      </div>
    </div>

    <!-- 区域4：嵌套面板 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        嵌套面板
      </h3>
      <div class="w-full">
        <el-collapse v-model="outerActive">
          <el-collapse-item title="外层面板 1" name="1">
            <el-collapse v-model="innerActive">
              <el-collapse-item title="内层面板 1-1" name="1-1">
                <div>这是内层面板的内容 1-1</div>
              </el-collapse-item>
              <el-collapse-item title="内层面板 1-2" name="1-2">
                <div>这是内层面板的内容 1-2</div>
              </el-collapse-item>
            </el-collapse>
          </el-collapse-item>
          <el-collapse-item title="外层面板 2" name="2">
            <div>外层面板 2 的内容</div>
          </el-collapse-item>
        </el-collapse>
      </div>
    </div>

    <!-- 区域5：其他 -->
    <div class="bg-white rounded-[var(--radius)] p-6 mb-4">
      <h3 class="m-0 mb-4 text-base font-medium text-[hsl(var(--foreground))] border-l-[3px] border-l-primary pl-3">
        其他
      </h3>
      <div class="w-full">
        <el-collapse v-model="activeNames" :hide-arrow="true">
          <el-collapse-item title="可以通过点击整个标题区域来切换" name="2">
            <div>适合需要自定义样式的场景</div>
          </el-collapse-item>
        </el-collapse>
      </div>
    </div>
  </div>
</template>
