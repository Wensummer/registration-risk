# Drawer 抽屉组件

基于 Element Plus 封装的可复用抽屉组件，支持自定义头部、底部按钮等功能。

## 基本用法

```vue
<template>
  <div>
    <el-button @click="visible = true">打开抽屉</el-button>

    <Drawer
      v-model="visible"
      title="基本抽屉"
      icon="material-symbols:settings"
      @confirm="handleConfirm"
      @cancel="handleCancel"
    >
      <p>这是抽屉的内容区域</p>
    </Drawer>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { Drawer } from '@udp/ui';

const visible = ref(false);

const handleConfirm = () => {
  console.log('确认');
  visible.value = false;
};

const handleCancel = () => {
  console.log('取消');
};
</script>
```

## 自定义头部

```vue
<template>
  <Drawer v-model="visible" title="自定义头部">
    <template #header="{ icon }">
      <div class="flex items-center gap-2">
        <Icon v-if="icon" :name="icon" />
        <span>自定义标题</span>
        <el-tag size="small">新</el-tag>
      </div>
    </template>

    <p>内容区域</p>
  </Drawer>
</template>
```

## 自定义底部

```vue
<template>
  <Drawer v-model="visible" title="自定义底部">
    <template #footer>
      <div class="flex w-full justify-between">
        <el-button type="info">重置</el-button>
        <div class="flex gap-3">
          <el-button @click="visible = false">取消</el-button>
          <el-button type="primary">保存并继续</el-button>
        </div>
      </div>
    </template>

    <p>内容区域</p>
  </Drawer>
</template>
```

## 隐藏头部和底部

```vue
<template>
  <Drawer v-model="visible" hide-header hide-footer>
    <p>无头部和底部的抽屉</p>
  </Drawer>
</template>
```

## 选择性显示按钮

```vue
<template>
  <Drawer
    v-model="visible"
    title="只显示确认按钮"
    :show-cancel-button="false"
    confirm-text="保存"
  >
    <p>只有确认按钮的抽屉</p>
  </Drawer>
</template>
```

## 按钮加载状态

```vue
<template>
  <Drawer
    v-model="visible"
    title="加载状态"
    :confirm-loading="loading"
    @confirm="handleAsyncConfirm"
  >
    <p>确认按钮有加载状态</p>
  </Drawer>
</template>

<script setup>
import { ref } from 'vue';

const visible = ref(false);
const loading = ref(false);

const handleAsyncConfirm = async () => {
  loading.value = true;
  try {
    // 模拟异步操作
    await new Promise((resolve) => setTimeout(resolve, 2000));
    visible.value = false;
  } finally {
    loading.value = false;
  }
};
</script>
```

## Props

| 参数 | 说明 | 类型 | 可选值 | 默认值 |
| --- | --- | --- | --- | --- |
| model-value / v-model | 是否显示抽屉 | boolean | — | false |
| title | 抽屉标题 | string | — | — |
| icon | 头部图标，支持iconify字符串 | string | — | — |
| icon-size | 图标大小 | number/string | — | 18 |
| icon-color | 图标颜色 | string | — | #409EFF |
| direction | 抽屉方向 | string | ltr/rtl/ttb/btt | rtl |
| size | 抽屉尺寸 | string/number | — | 500px |
| destroy-on-close | 关闭时销毁内容 | boolean | — | false |
| hide-header | 隐藏头部 | boolean | — | false |
| show-close-icon | 显示关闭图标 | boolean | — | true |
| hide-footer | 隐藏底部 | boolean | — | false |
| show-cancel-button | 显示取消按钮 | boolean | — | true |
| show-confirm-button | 显示确认按钮 | boolean | — | true |
| cancel-text | 取消按钮文本 | string | — | 取消 |
| confirm-text | 确认按钮文本 | string | — | 确定 |
| button-size | 按钮尺寸 | string | large/default/small | default |
| cancel-loading | 取消按钮加载状态 | boolean | — | false |
| confirm-loading | 确认按钮加载状态 | boolean | — | false |
| cancel-disabled | 取消按钮禁用状态 | boolean | — | false |
| confirm-disabled | 确认按钮禁用状态 | boolean | — | false |
| before-close | 关闭前的回调 | function | — | — |

## Events

| 事件名  | 说明                   | 参数 |
| ------- | ---------------------- | ---- |
| close   | 抽屉关闭时触发         | —    |
| cancel  | 点击取消按钮时触发     | —    |
| confirm | 点击确认按钮时触发     | —    |
| opened  | 抽屉打开动画结束时触发 | —    |
| closed  | 抽屉关闭动画结束时触发 | —    |

## Slots

| 插槽名  | 说明           | 参数     |
| ------- | -------------- | -------- |
| default | 抽屉内容       | —        |
| header  | 自定义头部内容 | { icon } |
| footer  | 自定义底部内容 | —        |

```

```
