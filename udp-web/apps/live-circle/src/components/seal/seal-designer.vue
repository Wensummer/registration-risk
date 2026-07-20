<script setup lang="ts">
import type { SealConfig } from '#/api/seal/types';
import { ref, reactive, watch, onMounted, nextTick } from 'vue';
import { ElColorPicker, ElInputNumber, ElInput, ElSelect, ElOption } from 'element-plus';

interface Props {
  modelValue?: SealConfig;
  readonly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => ({
    width: 120,
    height: 120,
    borderWidth: 3,
    borderColor: '#ff0000',
    backgroundColor: 'transparent',
    fontSize: 16,
    fontFamily: '宋体',
    fontColor: '#ff0000',
    text: '印章文字',
    shape: 'circle',
  }),
  readonly: false,
});

const emits = defineEmits<{
  'update:modelValue': [value: SealConfig];
  'change': [value: SealConfig];
}>();

const canvasRef = ref<HTMLCanvasElement>();
const config = reactive<SealConfig>({ ...props.modelValue });

const fontFamilyOptions = [
  { label: '宋体', value: '宋体' },
  { label: '黑体', value: '黑体' },
  { label: '楷体', value: '楷体' },
  { label: '微软雅黑', value: '微软雅黑' },
];

const shapeOptions = [
  { label: '圆形', value: 'circle' },
  { label: '椭圆', value: 'oval' },
  { label: '方形', value: 'square' },
];

// 绘制印章
const drawSeal = async () => {
  await nextTick();
  if (!canvasRef.value) return;
  
  const canvas = canvasRef.value;
  const ctx = canvas.getContext('2d')!;
  
  // 设置画布尺寸
  canvas.width = config.width;
  canvas.height = config.height;
  
  // 清空画布
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  const centerX = config.width / 2;
  const centerY = config.height / 2;
  
  // 绘制背景
  if (config.backgroundColor !== 'transparent') {
    ctx.fillStyle = config.backgroundColor;
    if (config.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(centerX, centerY, Math.min(centerX, centerY) - config.borderWidth / 2, 0, 2 * Math.PI);
      ctx.fill();
    } else if (config.shape === 'square') {
      ctx.fillRect(0, 0, config.width, config.height);
    } else if (config.shape === 'oval') {
      ctx.beginPath();
      ctx.ellipse(centerX, centerY, centerX - config.borderWidth / 2, centerY - config.borderWidth / 2, 0, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  
  // 绘制边框
  ctx.strokeStyle = config.borderColor;
  ctx.lineWidth = config.borderWidth;
  
  if (config.shape === 'circle') {
    ctx.beginPath();
    ctx.arc(centerX, centerY, Math.min(centerX, centerY) - config.borderWidth / 2, 0, 2 * Math.PI);
    ctx.stroke();
  } else if (config.shape === 'square') {
    ctx.strokeRect(config.borderWidth / 2, config.borderWidth / 2, 
                   config.width - config.borderWidth, config.height - config.borderWidth);
  } else if (config.shape === 'oval') {
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, centerX - config.borderWidth / 2, centerY - config.borderWidth / 2, 0, 0, 2 * Math.PI);
    ctx.stroke();
  }
  
  // 绘制文字
  ctx.fillStyle = config.fontColor;
  ctx.font = `${config.fontSize}px ${config.fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // 处理多行文字
  const lines = config.text.split('\n');
  const lineHeight = config.fontSize * 1.2;
  const startY = centerY - ((lines.length - 1) * lineHeight) / 2;
  
  lines.forEach((line, index) => {
    ctx.fillText(line, centerX, startY + index * lineHeight);
  });
};

// 获取印章Base64数据
const getSealImage = (): string => {
  if (!canvasRef.value) return '';
  return canvasRef.value.toDataURL('image/png');
};

// 监听配置变化
watch(config, (newConfig) => {
  emits('update:modelValue', { ...newConfig });
  emits('change', { ...newConfig });
  drawSeal();
}, { deep: true });

// 监听props变化
watch(() => props.modelValue, (newValue) => {
  Object.assign(config, newValue);
  drawSeal();
}, { deep: true, immediate: true });

onMounted(() => {
  drawSeal();
});

// 暴露方法
defineExpose({
  getSealImage,
  drawSeal,
});
</script>

<template>
  <div class="seal-designer">
    <div class="design-panel" v-if="!readonly">
      <div class="config-section">
        <h4>基础设置</h4>
        <div class="config-item">
          <label>印章名称:</label>
          <ElInput v-model="config.text" placeholder="请输入印章名称" />
        </div>
        <div class="config-item">
          <label>印章形状:</label>
          <ElSelect v-model="config.shape" placeholder="请选择形状">
            <ElOption 
              v-for="option in shapeOptions" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value" 
            />
          </ElSelect>
        </div>
        <div class="config-item">
          <label>宽度:</label>
          <ElInputNumber v-model="config.width" :min="50" :max="200" />
        </div>
        <div class="config-item">
          <label>高度:</label>
          <ElInputNumber v-model="config.height" :min="50" :max="200" />
        </div>
      </div>
      
      <div class="config-section">
        <h4>边框设置</h4>
        <div class="config-item">
          <label>边框颜色:</label>
          <ElColorPicker v-model="config.borderColor" />
        </div>
        <div class="config-item">
          <label>边框宽度:</label>
          <ElInputNumber v-model="config.borderWidth" :min="1" :max="10" />
        </div>
      </div>
      
      <div class="config-section">
        <h4>文字设置</h4>
        <div class="config-item">
          <label>文字颜色:</label>
          <ElColorPicker v-model="config.fontColor" />
        </div>
        <div class="config-item">
          <label>字体大小:</label>
          <ElInputNumber v-model="config.fontSize" :min="8" :max="48" />
        </div>
        <div class="config-item">
          <label>字体:</label>
          <ElSelect v-model="config.fontFamily" placeholder="请选择字体">
            <ElOption 
              v-for="option in fontFamilyOptions" 
              :key="option.value" 
              :label="option.label" 
              :value="option.value" 
            />
          </ElSelect>
        </div>
      </div>
    </div>
    
    <div class="preview-panel">
      <h4>预览效果</h4>
      <div class="canvas-container">
        <canvas ref="canvasRef" class="seal-canvas"></canvas>
      </div>
    </div>
  </div>
</template>

<style scoped>
.seal-designer {
  display: flex;
  gap: 20px;
  height: 100%;
}

.design-panel {
  flex: 1;
  max-width: 300px;
  overflow-y: auto;
}

.preview-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.config-section {
  margin-bottom: 20px;
  padding: 15px;
  border: 1px solid #eee;
  border-radius: 4px;
}

.config-section h4 {
  margin: 0 0 15px 0;
  color: #333;
  font-weight: 600;
}

.config-item {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.config-item label {
  width: 80px;
  text-align: right;
  margin-right: 10px;
  font-size: 14px;
  flex-shrink: 0;
}

.config-item :deep(.el-input),
.config-item :deep(.el-select),
.config-item :deep(.el-input-number),
.config-item :deep(.el-color-picker) {
  flex: 1;
}

.canvas-container {
  padding: 20px;
  border: 1px dashed #ccc;
  border-radius: 4px;
  background: #f9f9f9;
  display: flex;
  justify-content: center;
  align-items: center;
}

.seal-canvas {
  max-width: 100%;
  border: 1px solid #ddd;
  background: white;
}
</style>