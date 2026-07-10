# UdpSwitch 开关组件

用于在两个互斥的状态之间切换的开关组件。

## 基础用法

### 基础开关

```vue
<template>
  <UdpSwitch v-model="value" />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value = ref(false);
</script>
```

### 禁用状态

```vue
<template>
  <UdpSwitch v-model="value1" />
  <UdpSwitch v-model="value2" disabled />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value1 = ref(true);
const value2 = ref(true);
</script>
```

### 加载状态

```vue
<template>
  <UdpSwitch v-model="value" loading />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value = ref(true);
</script>
```

### 文字显示

```vue
<template>
  <UdpSwitch
    v-model="value"
    active-text="开"
    inactive-text="关"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value = ref(true);
</script>
```

### 图标显示

```vue
<template>
  <UdpSwitch
    v-model="value"
    :active-icon="Check"
    :inactive-icon="Close"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Check, Close } from '@element-plus/icons-vue';

const value = ref(true);
</script>
```

### 自定义颜色值

```vue
<template>
  <UdpSwitch
    v-model="value"
    :active-value="100"
    :inactive-value="0"
  />
  <span>{{ value }}</span>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value = ref(100);
</script>
```

### 不同尺寸

```vue
<template>
  <UdpSwitch v-model="value1" size="large" />
  <UdpSwitch v-model="value2" />
  <UdpSwitch v-model="value3" size="small" />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value1 = ref(true);
const value2 = ref(true);
const value3 = ref(true);
</script>
```

### 扩展类型的值

```vue
<template>
  <UdpSwitch
    v-model="value"
    active-value="100"
    inactive-value="0"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value = ref('100');
</script>
```

### 异步控制

```vue
<template>
  <UdpSwitch
    v-model="value"
    :loading="loading"
    :before-change="beforeChange"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const value = ref(false);
const loading = ref(false);

const beforeChange = () => {
  loading.value = true;
  return new Promise((resolve) => {
    setTimeout(() => {
      loading.value = false;
      resolve(true);
    }, 1000);
  });
};
</script>
```

## API

### Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| modelValue | `boolean \| string \| number` | - | 绑定值 |
| disabled | `boolean` | `false` | 是否禁用 |
| loading | `boolean` | `false` | 是否加载中 |
| size | `'large' \| 'default' \| 'small'` | `'default'` | 尺寸 |
| width | `number` | - | 开关的宽度（像素） |
| inlinePrompt | `boolean` | `false` | 文字是否显示在点内 |
| activeIcon | `Component` | - | 选中时的图标 |
| inactiveIcon | `Component` | - | 未选中时的图标 |
| activeText | `string` | - | 选中时的文字 |
| inactiveText | `string` | - | 未选中时的文字 |
| activeValue | `boolean \| string \| number` | `true` | 选中时的值 |
| inactiveValue | `boolean \| string \| number` | `false` | 未选中时的值 |
| name | `string` | - | input 的 name 属性 |
| validateEvent | `boolean` | `true` | 是否触发表单验证 |
| beforeChange | `(value: boolean \| string \| number) => Promise<boolean> \| boolean` | - | 状态改变前的钩子函数 |
| customClass | `string` | `''` | 自定义类名 |
| customStyle | `Record<string, string>` | `{}` | 自定义样式 |

### Events

| 事件名 | 类型 | 说明 |
|--------|------|------|
| update:modelValue | `(value: boolean \| string \| number) => void` | 值改变时触发 |
| change | `(value: boolean \| string \| number) => void` | 状态改变时触发 |

## 使用场景

### 状态切换

```vue
<template>
  <UdpFormItem label="启用通知">
    <UdpSwitch v-model="notifications" />
  </UdpFormItem>
  <UdpFormItem label="自动更新">
    <UdpSwitch v-model="autoUpdate" />
  </UdpFormItem>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const notifications = ref(true);
const autoUpdate = ref(false);
</script>
```

### 系统设置

```vue
<template>
  <UdpForm :model="settings">
    <UdpFormItem label="开启暗色模式">
      <UdpSwitch
        v-model="settings.darkMode"
        active-text="开"
        inactive-text="关"
        @change="handleDarkModeChange"
      />
    </UdpFormItem>
    <UdpFormItem label="启用通知">
      <UdpSwitch
        v-model="settings.notifications"
        :active-icon="Bell"
        :inactive-icon="MuteNotification"
      />
    </UdpFormItem>
    <UdpFormItem label="开发者模式">
      <UdpSwitch
        v-model="settings.developerMode"
        :before-change="handleDeveloperModeChange"
      />
    </UdpFormItem>
  </UdpForm>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { Bell, MuteNotification } from '@element-plus/icons-vue';
import { UdpMessage } from '@udp/ui';

const settings = reactive({
  darkMode: false,
  notifications: true,
  developerMode: false,
});

const handleDarkModeChange = (value: boolean) => {
  console.log('暗色模式：', value);
};

const handleDeveloperModeChange = () => {
  return new Promise((resolve) => {
    UdpMessage.confirm('启用开发者模式可能导致系统不稳定，是否继续？')
      .then(() => {
        resolve(true);
      })
      .catch(() => {
        resolve(false);
      });
  });
};
</script>
```

### 权限控制

```vue
<template>
  <UdpTable :data="permissions" :columns="columns">
    <template #status="{ row }">
      <UdpSwitch
        v-model="row.enabled"
        @change="(val) => handlePermissionChange(row, val)"
      />
    </template>
  </UdpTable>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const permissions = ref([
  { id: 1, name: '用户管理', enabled: true },
  { id: 2, name: '数据导出', enabled: false },
  { id: 3, name: '系统配置', enabled: true },
]);

const columns = [
  { prop: 'name', label: '权限名称' },
  { prop: 'status', label: '状态', slot: 'status' },
];

const handlePermissionChange = (row: any, value: boolean) => {
  console.log(`权限 ${row.name} ${value ? '已启用' : '已禁用'}`);
};
</script>
```

### 确认操作

```vue
<template>
  <UdpFormItem label="删除确认">
    <UdpSwitch
      v-model="deleteConfirmed"
      active-text="确认删除"
      inactive-text="取消删除"
      :before-change="handleDeleteConfirm"
    />
  </UdpFormItem>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { UdpMessageBox } from '@udp/ui';

const deleteConfirmed = ref(false);

const handleDeleteConfirm = () => {
  return new Promise((resolve, reject) => {
    UdpMessageBox.confirm('确认要删除此项目吗？此操作不可恢复。', '警告', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
    })
      .then(() => {
        resolve(true);
      })
      .catch(() => {
        reject(false);
      });
  });
};
</script>
```
