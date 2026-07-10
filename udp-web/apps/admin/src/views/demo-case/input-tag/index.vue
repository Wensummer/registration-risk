<script setup lang="ts">
import { ref } from 'vue';
import { UdpInputTag } from '@udp/ui';

defineOptions({ name: 'InputTagDemo' });

// ========== 模块1: 基础用法 ==========
const basicTags = ref(['标签1', '标签2', '标签3']);

// ========== 模块2: 折叠标签 ==========
const collapseTags = ref(['标签1', '标签2', '标签3', '标签4', '标签5']);

const tooltipTags = ref(['标签1', '标签2', '标签3', '标签4', '标签5']);

const limitCollapseTags = ref(['标签1', '标签2', '标签3', '标签4', '标签5']);

// ========== 模块3: 禁用状态 ==========
const disabledTags = ref(['标签1', '标签2', '标签3']);

// ========== 模块4: 可清空 ==========
const clearableTags = ref(['标签1', '标签2', '标签3']);

// ========== 模块5: 尺寸 ==========
const smallTags = ref(['标签1', '标签2']);
const defaultTags = ref(['标签1', '标签2', '标签3']);
const largeTags = ref(['标签1', '标签2', '标签3']);

// ========== 模块6: 自定义标签样式 ==========
import type { TagProps } from 'element-plus';

const tagTypeOptions: Array<TagProps['type']> = ['primary', 'success', 'info', 'warning', 'danger'];
const tagEffectOptions: Array<TagProps['effect']> = ['light', 'dark', 'plain'];

const customTagType = ref<TagProps['type']>('primary');
const customTagEffect = ref<TagProps['effect']>('plain');
const customTags = ref(['tag1', 'tag2', 'tag3']);

// ========== 模块7: 自定义前缀和后缀 ==========
const prefixTags = ref(['标签1', '标签2']);
</script>

<template>
  <div class="bg-background h-full w-full overflow-auto rounded-md p-6">
    <!-- 标题区域 -->
    <div class="mb-6">
      <h2 class="m-0 mb-2 text-2xl font-semibold text-[hsl(var(--foreground))]">
        InputTag 标签输入框
      </h2>
      <p class="m-0 text-sm text-[hsl(var(--foreground-secondary))]">
        InputTag 组件允许用户添加内容作为标签。
      </p>
    </div>

    <!-- 模块1: 基础用法 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-2 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        基础用法
      </h3>
      <p class="m-0 mb-6 text-sm text-[hsl(var(--foreground-secondary))]">
        按 Enter 回车键添加输入内容为标签。
      </p>
      <UdpInputTag v-model="basicTags" placeholder="按 Enter 添加标签" />
    </div>

    <!-- 模块2: 折叠标签 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-2 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        折叠标签
      </h3>
      <p class="m-0 mb-6 text-sm text-[hsl(var(--foreground-secondary))]">
        使用折叠标签属性将它们合并成一块文本。
      </p>

      <div class="flex flex-col gap-6">
        <!-- 折叠标签 -->
        <div>
          <p class="m-0 mb-2 text-sm text-[#666]">折叠标签</p>
          <UdpInputTag v-model="collapseTags" collapse-tags placeholder="按 Enter 添加标签" />
        </div>

        <!-- 折叠标签提示 -->
        <div>
          <p class="m-0 mb-2 text-sm text-[#666]">折叠标签提示</p>
          <UdpInputTag v-model="tooltipTags" collapse-tags collapse-tags-tooltip placeholder="按 Enter 添加标签" />
        </div>

        <!-- 限制折叠标签数量 -->
        <div>
          <p class="m-0 mb-2 text-sm text-[#666]">限制折叠标签数量</p>
          <UdpInputTag v-model="limitCollapseTags" collapse-tags :max-collapse-tags="3" placeholder="按 Enter 添加标签" />
        </div>
      </div>
    </div>

    <!-- 模块3: 禁用状态 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        禁用状态
      </h3>
      <UdpInputTag v-model="disabledTags" disabled placeholder="禁用状态" />
    </div>

    <!-- 模块4: 可清空 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-2 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        可清空
      </h3>
      <p class="m-0 mb-6 text-sm text-[hsl(var(--foreground-secondary))]">
        您可以设置是否显示清除按钮。
      </p>
      <UdpInputTag v-model="clearableTags" clearable placeholder="按 Enter 添加标签" />
    </div>

    <!-- 模块5: 尺寸 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-2 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        尺寸
      </h3>
      <p class="m-0 mb-6 text-sm text-[hsl(var(--foreground-secondary))]">
        除了默认大小外，还有另外大、小两个选项。
      </p>
      <div class="flex flex-col gap-4">
        <!-- small -->
        <UdpInputTag v-model="smallTags" size="small" placeholder="按 Enter 添加标签" />

        <!-- default -->
        <UdpInputTag v-model="defaultTags" placeholder="按 Enter 添加标签" />

        <!-- large -->
        <UdpInputTag v-model="largeTags" size="large" placeholder="按 Enter 添加标签" />
      </div>
    </div>

    <!-- 模块6: 自定义标签样式 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-2 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        自定义标签样式
      </h3>
      <p class="m-0 mb-6 text-sm text-[hsl(var(--foreground-secondary))]">
        可通过 `tag-type` 和 `tag-effect` 属性自定义标签样式。
      </p>

      <div class="mb-4 flex items-center gap-4">
        <el-segmented v-model="customTagType" :options="tagTypeOptions" />
        <el-segmented v-model="customTagEffect" :options="tagEffectOptions" />
      </div>

      <UdpInputTag
        v-model="customTags"
        :tag-type="customTagType"
        :tag-effect="customTagEffect"
        placeholder="按 Enter 添加标签"
      />
    </div>

    <!-- 模块7: 自定义前缀和后缀 -->
    <div class="mb-4 rounded-[var(--radius)] bg-white p-6">
      <h3
        class="m-0 mb-6 border-l-[3px] border-l-primary pl-3 text-base font-medium text-[hsl(var(--foreground))]"
      >
        自定义前缀和后缀
      </h3>
      <UdpInputTag v-model="prefixTags" placeholder="请输入标签内容">
        <template #prefix>
          <el-icon class="text-[#909399]">
            <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="2" y="2" width="4.66667" height="4.66667" rx="1.33333" stroke="currentColor" stroke-linejoin="round"/>
              <rect x="2" y="9.33337" width="4.66667" height="4.66667" rx="1.33333" stroke="currentColor" stroke-linejoin="round"/>
              <rect x="9.33301" y="2" width="4.66667" height="4.66667" rx="1.33333" stroke="currentColor" stroke-linejoin="round"/>
              <rect x="9.33301" y="9.33337" width="4.66667" height="4.66667" rx="1.33333" stroke="currentColor" stroke-linejoin="round"/>
            </svg>
          </el-icon>
        </template>
        <template #suffix>
          <el-icon class="cursor-pointer text-[#909399] hover:text-[#409eff]">
            <svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="7" cy="7" r="5.66667" stroke="currentColor" stroke-linejoin="round"/>
              <path d="M11.0742 11.0739L13.9027 13.9023" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </el-icon>
        </template>
      </UdpInputTag>
    </div>
  </div>
</template>
