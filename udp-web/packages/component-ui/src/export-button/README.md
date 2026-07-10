# ExportButton 导出按钮组件

## 组件概述

`ExportButton` 是一个统一的导出按钮组件，封装了导出功能的通用逻辑，提供多种Loading动画样式，支持**实时进度显示**和完善的错误处理。该组件基于 Element Plus 构建，适用于各种数据导出场景。

## 设计目标

- **统一导出体验**：封装导出逻辑，提供一致的用户交互
- **实时进度监控**：基于 axios `onDownloadProgress` 的真实进度显示
- **智能进度切换**：模拟进度无缝切换到实时进度
- **多样化Loading**：提供5种不同的Loading动画样式
- **类型安全**：完整的 TypeScript 类型支持
- **灵活配置**：支持自定义参数、回调和样式
- **错误处理**：统一的错误处理和用户提示

## 文件结构

```
export-button/
├── index.ts                    # 组件导出入口
├── README.md                   # 组件文档 (当前文件)
└── src/                        # 源码目录
    ├── export-button.vue       # 主导出按钮组件
    ├── loading-animation.vue    # Loading动画组件
    └── types.ts                # TypeScript类型定义
```

## 核心功能特性

### 🎯 实时进度监控

基于 RequestClient 的 axios 配置，支持真实的下载进度监控：

```typescript
// 自动检测并切换到实时进度
const response = await props.exportApi(props.params, (realProgress: number) => {
  isRealProgress = true;
  if (progressTimer) {
    clearInterval(progressTimer);
    progressTimer = undefined;
  }
  state.value.progress = realProgress;
  emit('progress', realProgress);
});
```

### 🎨 Loading动画样式

| 样式类型   | 使用场景   | 描述                                   |
| ---------- | ---------- | -------------------------------------- |
| `spinner`  | 默认样式   | Element Plus原生旋转动画，适合一般导出 |
| `progress` | 大数据导出 | 紧凑进度条+实时百分比，适合长时间导出  |
| `pulse`    | 快速导出   | 脉冲圆环动画，优雅简洁                 |
| `dots`     | 轻量导出   | 跳动点动画，轻快活泼                   |
| `custom`   | 定制场景   | 支持自定义插槽内容                     |

### 🔧 智能特性

- **智能进度切换**：从模拟进度无缝切换到实时下载进度
- **最小Loading时间**：确保用户能看到Loading效果（推荐1200ms）
- **并发控制**：防止重复点击造成的并发导出
- **状态管理**：完整的loading、progress、success、error状态
- **错误恢复**：自动状态重置和用户友好的错误提示

## API 接口

### Props

```typescript
interface ExportButtonProps<T = BaseExportParams> {
  // ===== 核心配置 =====
  exportApi: ExportApi<T>; // 导出API函数（支持进度回调）
  params: T; // 导出参数

  // ===== UI配置 =====
  type?: 'primary' | 'default' | 'text'; // 按钮类型
  size?: 'small' | 'default' | 'large'; // 按钮尺寸
  text?: string; // 按钮文本 (默认: '导出')
  icon?: string; // 图标组件

  // ===== Loading配置 =====
  loadingType?: LoadingType; // Loading动画类型 (默认: 'spinner')
  loadingText?: string; // Loading文本 (默认: '导出中...')
  minLoadingTime?: number; // 最小Loading时间ms (推荐: 1200)

  // ===== 进度配置 =====
  showProgress?: boolean; // 是否显示进度 (默认: false)
  progressFormat?: (percent: number) => string; // 进度格式化

  // ===== 功能配置 =====
  disabled?: boolean; // 是否禁用
  concurrent?: boolean; // 允许并发导出 (默认: false)

  // ===== 消息配置 =====
  successMessage?: string; // 成功提示 (默认: '导出成功')
  errorMessage?: string; // 失败提示 (默认: '导出失败')

  // ===== 事件回调 =====
  onStart?: () => void; // 开始导出
  onProgress?: (percent: number) => void; // 进度更新（实时）
  onSuccess?: (result: any) => void; // 导出成功
  onError?: (error: any) => void; // 导出失败
  onFinally?: () => void; // 导出完成
}
```

### 类型定义

```typescript
// 基础导出参数接口
interface BaseExportParams {
  queryCondition?: any; // 查询条件
  selectedFields: string[]; // 选择导出的字段列表
  fileName: string; // 文件名
  columns: string[]; // 基础字段（保持兼容性）
  filter: any; // 筛选条件
  [key: string]: any; // 其他自定义参数
}

// 支持进度回调的导出API函数类型
type ExportApi<T = BaseExportParams> = (
  params: T,
  onProgress?: (progress: number) => void,
) => Promise<Blob>;

// Loading动画类型
type LoadingType = 'spinner' | 'progress' | 'pulse' | 'dots' | 'custom';
```

### Slots

```typescript
interface Slots {
  icon: () => void; // 按钮图标插槽
  loading: () => void; // 自定义Loading内容（仅当 loadingType="custom" 时）
}
```

### Events

```typescript
interface Events {
  start: []; // 导出开始
  progress: [percent: number]; // 进度更新（实时）
  success: [result: any]; // 导出成功
  error: [error: any]; // 导出失败
  finally: []; // 导出完成（无论成功失败）
}
```

## 使用示例

### 基础用法

```vue
<template>
  <ExportButton
    :export-api="exportData"
    :params="exportParams"
    text="导出数据"
  />
</template>

<script setup>
import { computed } from 'vue';
import { ExportButton, type BaseExportParams } from '@udp/component-ui';
import { exportData } from '#/api/data';

const exportParams = computed<BaseExportParams>(() => ({
  queryCondition: searchParams.value,
  selectedFields: ['name', 'email', 'phone'],
  fileName: '数据导出.xlsx',
  columns: ['name', 'email', 'phone'],
  filter: searchParams.value,
}));
</script>
```

### 带进度显示（推荐用于大数据导出）

```vue
<template>
  <ExportButton
    :export-api="exportBigData"
    :params="exportParams"
    text="导出大数据"
    loading-type="progress"
    :show-progress="true"
    :min-loading-time="1200"
    success-message="数据导出成功！"
    error-message="导出失败，请重试"
    @progress="handleProgress"
  />
</template>

<script setup>
const handleProgress = (percent: number) => {
  console.log(`导出进度: ${percent}%`);
};
</script>
```

### 自定义Loading样式

```vue
<template>
  <ExportButton
    :export-api="exportCustom"
    :params="exportParams"
    loading-type="custom"
  >
    <template #loading>
      <div class="custom-loading">
        <div class="spinner"></div>
        <span>正在生成报表...</span>
      </div>
    </template>
  </ExportButton>
</template>
```

### 完整配置示例

```vue
<template>
  <ExportButton
    :export-api="exportUserData"
    :params="exportParams"
    type="primary"
    size="default"
    text="导出用户数据"
    loading-type="progress"
    loading-text="正在导出用户数据..."
    :show-progress="true"
    :min-loading-time="1200"
    success-message="用户数据导出成功！"
    error-message="导出失败，请检查网络后重试"
    @start="handleExportStart"
    @success="handleExportSuccess"
    @error="handleExportError"
  >
    <template #icon>
      <Icon name="ant-design:export-outlined" />
    </template>
  </ExportButton>
</template>

<script setup>
const handleExportStart = () => {
  console.log('开始导出');
};

const handleExportSuccess = (result) => {
  console.log('导出成功', result);
};

const handleExportError = (error) => {
  console.error('导出失败', error);
};
</script>
```

### 不同Loading样式示例

```vue
<template>
  <!-- 默认旋转动画 -->
  <ExportButton
    :export-api="exportData"
    :params="params"
    loading-type="spinner"
    text="快速导出"
  />

  <!-- 进度条样式（推荐大数据） -->
  <ExportButton
    :export-api="exportBigData"
    :params="params"
    loading-type="progress"
    :show-progress="true"
    text="导出大数据"
  />

  <!-- 脉冲动画 -->
  <ExportButton
    :export-api="exportData"
    :params="params"
    loading-type="pulse"
    text="优雅导出"
  />

  <!-- 跳动点动画 -->
  <ExportButton
    :export-api="exportData"
    :params="params"
    loading-type="dots"
    text="轻快导出"
  />
</template>
```

### 在表格中使用

```vue
<template>
  <Table>
    <template #top-actions>
      <el-button type="primary" @click="handleAdd"> 新增数据 </el-button>
      <ExportButton
        :export-api="exportTableData"
        :params="exportParams"
        text="导出"
        loading-type="progress"
        :show-progress="true"
        :min-loading-time="1200"
        success-message="数据导出成功"
        error-message="数据导出失败，请重试"
      >
        <template #icon>
          <Icon name="ant-design:export-outlined" size="18" />
        </template>
      </ExportButton>
    </template>
  </Table>
</template>

<script setup>
const exportParams = computed<BaseExportParams>(() => {
  const normalizedColumns = tableRef.value?.normalizedColumns || [];

  return {
    queryCondition: searchParams.value,
    selectedFields: normalizedColumns
      .filter((item: any) => !item.hidden)
      .map((item: any) => item.prop),
    fileName: '表格数据.xlsx',
    columns: normalizedColumns
      .filter((item: any) => !item.hidden)
      .map((item: any) => item.prop),
    filter: searchParams.value,
  };
});
</script>
```

### 实时进度监控示例

```vue
<template>
  <ExportButton
    :export-api="exportWithProgress"
    :params="exportParams"
    text="导出大数据"
    loading-type="progress"
    :show-progress="true"
    :min-loading-time="2000"
    @progress="handleProgress"
    @start="handleStart"
    @success="handleSuccess"
  />
</template>

<script setup>
const handleStart = () => {
  console.log('开始导出大数据...');
};

const handleProgress = (percent: number) => {
  console.log(`实时进度: ${percent}%`);
  // 这里接收到的是真实的下载进度
};

const handleSuccess = (result: Blob) => {
  console.log('导出完成，文件大小:', result.size);
};
</script>
```

## API要求

### 导出API函数规范

为了支持实时进度显示，导出API需要按以下格式实现：

```typescript
// 标准导出API格式
export const exportYourData = (
  params: YourExportParams,
  onProgress?: (progress: number) => void,
): Promise<Blob> => {
  return requestClient.download('/api/your-module/export', params, {
    responseReturn: 'body',
    ...(onProgress && {
      onDownloadProgress: ({ progress }) => {
        if (progress !== undefined) {
          onProgress(progress);
        }
      },
    }),
  });
};
```

### 参数结构要求

推荐使用标准的参数结构：

```typescript
interface YourExportParams extends BaseExportParams {
  // 如果有特殊字段，可以扩展
  specialField?: string;
}

const exportParams = computed<YourExportParams>(() => ({
  queryCondition: searchParams.value,
  selectedFields: getSelectedFields(),
  fileName: '数据导出.xlsx',
  columns: getSelectedFields(),
  filter: searchParams.value,
  // 特殊字段
  specialField: 'value',
}));
```

## 最佳实践

### 1. Loading时间设置建议

```typescript
// 快速导出（简单数据）
minLoadingTime: 800;

// 一般导出（中等数据）
minLoadingTime: 1200;

// 大数据导出（复杂数据）
minLoadingTime: 2000;

// 实时体验（不设最小时间）
minLoadingTime: 0;
```

### 2. 样式选择指南

```typescript
// 快速导出，数据量小
loadingType: 'spinner' | 'pulse' | 'dots'

// 大数据导出，耗时较长
loadingType: 'progress', showProgress: true

// 特殊业务场景
loadingType: 'custom'
```

### 3. 错误处理标准

```vue
<ExportButton
  :error-message="`数据导出失败，请重试`"
  :success-message="`数据导出成功`"
  @error="handleExportError"
/>
```

### 4. 文件命名规范

```typescript
const exportParams = computed(() => ({
  fileName: `数据导出_${dayjs().format('YYYY-MM-DD')}.xlsx`,
  // 或者
  fileName: '数据导出.xlsx',
}));
```

### 5. 参数优化

```typescript
// 使用 computed 确保响应式
const exportParams = computed(() => {
  // 只获取可见列，减少数据传输
  const visibleColumns =
    tableRef.value?.normalizedColumns
      ?.filter((col) => !col.hidden)
      ?.map((col) => col.prop) || [];

  return {
    selectedFields: visibleColumns,
    fileName: '数据导出.xlsx',
    queryCondition: searchParams.value,
    columns: visibleColumns,
    filter: searchParams.value,
  };
});
```

### 6. 并发控制

```vue
<ExportButton
  :concurrent="false"        <!-- 防止重复导出 -->
  :min-loading-time="1200"   <!-- 确保用户体验 -->
/>
```

## 技术实现细节

### 实时进度监控原理

```typescript
// 1. API层：传递进度回调
const response = await props.exportApi(props.params, (realProgress: number) => {
  // 2. 切换到实时进度
  isRealProgress = true;
  // 3. 清除模拟进度定时器
  if (progressTimer) {
    clearInterval(progressTimer);
    progressTimer = undefined;
  }
  // 4. 更新真实进度
  state.value.progress = realProgress;
  emit('progress', realProgress);
});
```

### 智能进度切换机制

```typescript
// 启动模拟进度
if (props.showProgress) {
  startProgressSimulation();
}

// 如果收到真实进度，自动切换
const startProgressSimulation = () => {
  progressTimer = setInterval(() => {
    if (!isRealProgress && state.value.progress < 90) {
      state.value.progress += Math.random() * 10;
      emit('progress', state.value.progress);
    }
  }, 300);
};
```

### 最小Loading时间控制

```typescript
const minTime = Math.max(0, props.minLoadingTime - elapsed);
await new Promise((resolve) => setTimeout(resolve, minTime));
```

## 样式说明

### Loading动画尺寸

- **容器尺寸**：紧凑设计，适合按钮内部显示
- **进度条**：120px宽 × 4px高，适合按钮内展示
- **文字大小**：11-12px，清晰可读
- **间距**：8px统一间距，保持视觉平衡

### 按钮适配

- 自动适配Element Plus按钮样式
- Loading状态下禁用点击
- 支持不同尺寸的按钮
- 文本不会被压缩变形

## 注意事项

1. **类型安全**：确保 `exportApi` 和 `params` 的类型匹配
2. **权限控制**：在父组件中处理导出权限逻辑
3. **文件命名**：使用有意义的文件名，包含时间戳等信息
4. **网络处理**：组件内部已处理网络错误，但建议自定义错误消息
5. **移动端适配**：在移动端建议使用较小的按钮尺寸
6. **最小Loading时间**：确保用户能看到Loading效果，提升体验

## 依赖与兼容性

### 核心依赖

- `vue` ^3.0.0 - Vue 3 响应式系统
- `element-plus` ^2.0.0 - UI基础组件库
- `@udp-core/shared/utils` - 文件下载工具

### 浏览器兼容性

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

### 项目兼容性

- ✅ Vue 3 + TypeScript
- ✅ Element Plus 2.x
- ✅ VxeTable 集成
- ✅ 移动端响应式
- ✅ 暗色主题
