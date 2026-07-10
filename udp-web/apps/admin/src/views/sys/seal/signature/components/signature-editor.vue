<script setup lang="ts">
import { nextTick, onMounted, ref } from 'vue';

import { ElButton } from 'element-plus';

interface Props {
  width?: number;
  height?: number;
  readonly?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  width: 400,
  height: 150,
  readonly: false,
});

const emits = defineEmits<{
  change: [data: { svgData: string }];
}>();

// 组件状态
const canvasRef = ref<HTMLCanvasElement>();
const isDrawing = ref(false);
const paths = ref<Array<{ type: 'move' | 'start'; x: number; y: number }>>([]);

// 初始化画布
const initCanvas = () => {
  if (!canvasRef.value) return;

  const canvas = canvasRef.value;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 设置画布样式
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
};

// 开始绘制
const startDrawing = (event: MouseEvent) => {
  if (props.readonly) return;

  isDrawing.value = true;
  const rect = canvasRef.value?.getBoundingClientRect();
  if (!rect) return;

  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  paths.value.push({ x, y, type: 'start' });
  drawOnCanvas();
};

// 绘制过程
const draw = (event: MouseEvent) => {
  if (!isDrawing.value || props.readonly) return;

  const rect = canvasRef.value?.getBoundingClientRect();
  if (!rect) return;

  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;

  paths.value.push({ x, y, type: 'move' });
  drawOnCanvas();
};

// 结束绘制
const stopDrawing = () => {
  if (!isDrawing.value) return;

  isDrawing.value = false;
  generateSVG();
};

// 在画布上绘制
const drawOnCanvas = () => {
  const canvas = canvasRef.value;
  const ctx = canvas?.getContext('2d');
  if (!canvas || !ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  let isNewPath = true;
  paths.value.forEach((point, index) => {
    if (point.type === 'start' || isNewPath) {
      ctx.beginPath();
      ctx.moveTo(point.x, point.y);
      isNewPath = false;
    } else {
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
    }

    // 检查下一个点是否是新路径的开始
    const nextPoint = paths.value[index + 1];
    if (nextPoint && nextPoint.type === 'start') {
      isNewPath = true;
    }
  });
};

// 生成SVG
const generateSVG = () => {
  if (paths.value.length === 0) {
    emits('change', { svgData: '' });
    return;
  }

  let pathData = '';
  let isNewPath = true;

  paths.value.forEach((point, index) => {
    if (point.type === 'start' || isNewPath) {
      pathData += `M ${point.x} ${point.y} `;
      isNewPath = false;
    } else {
      pathData += `L ${point.x} ${point.y} `;
    }

    // 检查下一个点是否是新路径的开始
    const nextPoint = paths.value[index + 1];
    if (nextPoint && nextPoint.type === 'start') {
      isNewPath = true;
    }
  });

  const svgData = `<svg width="${props.width}" height="${props.height}" xmlns="http://www.w3.org/2000/svg">
    <path d="${pathData}" stroke="#000000" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;

  emits('change', { svgData });
};

// 清空画布
const clearCanvas = () => {
  if (props.readonly) return;

  paths.value = [];
  const canvas = canvasRef.value;
  const ctx = canvas?.getContext('2d');
  if (canvas && ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  emits('change', { svgData: '' });
};

// 从SVG加载
const loadFromSVG = (svgData: string) => {
  console.log('loadFromSVG 被调用:', svgData);

  if (!svgData) {
    console.log('SVG数据为空，清空画布');
    clearCanvas();
    return;
  }

  // 简单的SVG解析，提取path数据
  const pathMatch = svgData.match(/d="([^"]+)"/);
  if (!pathMatch) {
    console.log('SVG格式错误，没有找到path数据');
    return;
  }

  const pathData = pathMatch[1];
  if (!pathData) {
    console.log('路径数据为空');
    return;
  }

  const commands = pathData.trim().split(/(?=[ML])/);

  paths.value = [];

  commands.forEach((command) => {
    const cmd = command.trim();
    if (cmd.startsWith('M')) {
      const coords = cmd.slice(1).trim().split(' ');
      const x = Number.parseFloat(coords[0] || '0');
      const y = Number.parseFloat(coords[1] || '0');
      paths.value.push({ x, y, type: 'start' });
    } else if (cmd.startsWith('L')) {
      const coords = cmd.slice(1).trim().split(' ');
      const x = Number.parseFloat(coords[0] || '0');
      const y = Number.parseFloat(coords[1] || '0');
      paths.value.push({ x, y, type: 'move' });
    }
  });

  console.log('解析的路径数据:', paths.value);

  nextTick(() => {
    drawOnCanvas();
    console.log('画布重绘完成');
  });
};

// 检查是否为空
const isEmpty = () => {
  return paths.value.length === 0;
};

// 组件挂载后初始化
onMounted(() => {
  initCanvas();
});

// 暴露方法
defineExpose({
  loadFromSVG,
  isEmpty,
  clearCanvas,
});
</script>

<template>
  <div>
    <div class="relative inline-block">
      <canvas
        ref="canvasRef"
        :width="width"
        :height="height"
        class="rounded border border-gray-300 bg-white transition-colors duration-200"
        :class="[
          readonly
            ? 'cursor-default bg-gray-50'
            : 'cursor-crosshair hover:border-blue-500',
        ]"
        @mousedown="startDrawing"
        @mousemove="draw"
        @mouseup="stopDrawing"
        @mouseleave="stopDrawing"
      ></canvas>
      <div class="flex w-full items-center justify-between py-2">
        <div class="text-xs text-gray-500">请在上方区域手写您的签名</div>
        <ElButton v-if="!readonly" @click="clearCanvas"> 清空 </ElButton>
      </div>
    </div>
  </div>
</template>
