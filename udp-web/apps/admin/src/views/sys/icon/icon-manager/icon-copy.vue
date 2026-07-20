<script setup lang="ts">
import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { Icon } from '@udp/component-ui';
import type { HxIcon } from '#/api/icon/types';

const props = defineProps<{
  iconData: HxIcon | null;
  libCode: string; // 需要从父组件传入库编码
}>();

const config = ref({
  size: 18,
  color: '#999999',
  hoverColor: '',
});

// 计算完整的图标名称
const fullIconName = computed(() => {
  if (!props.iconData) return '';
  return `${props.libCode}:${props.iconData.iconifyName}`;
});

// 生成Vue组件模板代码
const templateCode = computed(() => {
  if (!fullIconName.value) return '';

  let code = `<Icon name="${fullIconName.value}"`;

  // 仅当非默认值时才添加到模板中（如果需要严格匹配用户给出的模板，可以移除默认值检查）
  code += ` size="${config.value.size}"`;
  code += ` color="${config.value.color}"`;

  if (config.value.hoverColor) {
    code += ` :hover-color="${config.value.hoverColor}"`;
  }

  code += ` />`;

  return code;
});

const copyText = async (text: string) => {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    ElMessage.success('复制成功');
  } catch (err) {
    console.error('复制失败:', err);
    // 降级方案
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    ElMessage.success('复制成功');
  }
};

const handleCopyTemplate = () => {
  copyText(templateCode.value);
};

const handleCopyName = () => {
  copyText(fullIconName.value);
};
</script>

<template>
  <div class="p-4" v-if="iconData">
    <!-- 预览区域 -->
    <div class="flex flex-col items-center justify-center p-8 bg-gray-50 rounded-lg mb-6 border border-dashed border-gray-300 gap-2">
      <div v-html="iconData.svg"
           :style="{
             width: config.size + 'px',
             height: config.size + 'px',
             color: config.color,
             '--hover-color': config.hoverColor
           }"
           class="icon-preview transition-colors duration-200"
      ></div>
      <div class="text-gray-500 font-mono text-sm">{{ fullIconName }}</div>
    </div>

    <!-- 配置区域 -->
    <el-form label-position="right" label-width="auto">
      <el-form-item label="图标大小 (px)">
        <el-input-number v-model="config.size" :min="12" :max="128" />
      </el-form-item>

      <el-form-item label="默认颜色">
        <div class="flex items-center gap-2">
          <el-color-picker v-model="config.color" />
          <span class="text-gray-500">{{ config.color }}</span>
        </div>
      </el-form-item>

      <el-form-item label="悬停颜色">
        <div class="flex items-center gap-2">
          <el-color-picker v-model="config.hoverColor" />
          <span class="text-gray-500">{{ config.hoverColor || '无' }}</span>
        </div>
      </el-form-item>
    </el-form>

    <!-- 复制操作区域 -->
    <div class="mt-6 space-y-4">
      <div class="bg-gray-800 text-gray-300 p-3 rounded text-xs font-mono break-all">
        {{ templateCode }}
      </div>

      <el-button type="primary" class="w-full" @click="handleCopyTemplate">
        一键复制组件代码
      </el-button>

      <el-button class="w-full !ml-0" @click="handleCopyName">
        复制图标名称 ({{ fullIconName }})
      </el-button>
    </div>
  </div>
</template>

<style scoped>
.icon-preview {
  :deep(svg) {
    width: 100%;
    height: 100%;
  }
}

/* 模拟 Icon 组件的 hover 行为，仅用于预览 */
.icon-preview:hover {
  color: var(--hover-color) !important;
}
</style>
