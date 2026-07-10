# UdpCheckbox 复选框组件

用于在一组选项中进行多选的复选框组件。

## 基础用法

### 基础复选框

```vue
<template>
  <UdpCheckbox v-model="checked">选项</UdpCheckbox>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const checked = ref(false);
</script>
```

### 禁用状态

```vue
<template>
  <UdpCheckbox disabled>禁用选项</UdpCheckbox>
  <UdpCheckbox v-model="checked" disabled>选中且禁用</UdpCheckbox>
</template>
```

### 半选状态

```vue
<template>
  <UdpCheckbox v-model="checked" :indeterminate="isIndeterminate">
    全选
  </UdpCheckbox>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const checked = ref(false);
const isIndeterminate = ref(true);
</script>
```

### 复选框组

```vue
<template>
  <UdpCheckboxGroup v-model="checkList">
    <UdpCheckbox label="选项A">选项A</UdpCheckbox>
    <UdpCheckbox label="选项B">选项B</UdpCheckbox>
    <UdpCheckbox label="选项C">选项C</UdpCheckbox>
    <UdpCheckbox label="禁用" disabled>禁用</UdpCheckbox>
  </UdpCheckboxGroup>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const checkList = ref(['选项A', '选项B']);
</script>
```

### 带边框的复选框

```vue
<template>
  <div>
    <UdpCheckbox v-model="checked" border>选项1</UdpCheckbox>
    <UdpCheckbox v-model="checked2" border>选项2</UdpCheckbox>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const checked = ref(true);
const checked2 = ref(false);
</script>
```

### 按钮样式的复选框组

```vue
<template>
  <UdpCheckboxGroup v-model="buttonCheckList">
    <UdpCheckboxButton label="上海">上海</UdpCheckboxButton>
    <UdpCheckboxButton label="北京">北京</UdpCheckboxButton>
    <UdpCheckboxButton label="广州">广州</UdpCheckboxButton>
    <UdpCheckboxButton label="深圳">深圳</UdpCheckboxButton>
  </UdpCheckboxGroup>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const buttonCheckList = ref(['上海']);
</script>
```

### 限制可选数量

```vue
<template>
  <UdpCheckboxGroup v-model="limitedCheckList" :min="1" :max="2">
    <UdpCheckbox label="选项A">选项A</UdpCheckbox>
    <UdpCheckbox label="选项B">选项B</UdpCheckbox>
    <UdpCheckbox label="选项C">选项C</UdpCheckbox>
    <UdpCheckbox label="选项D">选项D</UdpCheckbox>
  </UdpCheckboxGroup>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const limitedCheckList = ref(['选项A']);
</script>
```

### 自定义颜色

```vue
<template>
  <UdpCheckboxGroup
    v-model="checkList"
    fill="#2270EF"
    text-color="#ffffff"
  >
    <UdpCheckbox label="选项A">选项A</UdpCheckbox>
    <UdpCheckbox label="选项B">选项B</UdpCheckbox>
    <UdpCheckbox label="选项C">选项C</UdpCheckbox>
  </UdpCheckboxGroup>
</template>
```

## API

### UdpCheckbox Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| modelValue | `boolean \| string \| number` | - | 绑定值 |
| label | `string \| number \| boolean` | - | 选中状态的值（用于 CheckboxGroup） |
| indeterminate | `boolean` | `false` | 半选状态 |
| disabled | `boolean` | `false` | 是否禁用 |
| checked | `boolean` | - | 当前是否选中（非受控模式） |
| name | `string` | - | 原生 name 属性 |
| trueLabel | `string \| number` | - | 选中时的值 |
| falseLabel | `string \| number` | - | 未选中时的值 |
| id | `string` | - | 原生 id 属性 |
| controls | `string` | - | 关联的表单元素 id |
| border | `boolean` | `false` | 是否显示边框 |
| size | `'large' \| 'default' \| 'small'` | `'default'` | 尺寸 |
| customClass | `string` | `''` | 自定义类名 |
| customStyle | `Record<string, string>` | `{}` | 自定义样式 |

### UdpCheckbox Events

| 事件名 | 类型 | 说明 |
|--------|------|------|
| update:modelValue | `(value: boolean \| string \| number) => void` | 值改变时触发 |
| change | `(value: boolean \| string \| number) => void` | 状态改变时触发 |

### UdpCheckboxGroup Props

| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| modelValue | `(string \| number \| boolean)[]` | - | 绑定值 |
| disabled | `boolean` | `false` | 是否禁用 |
| min | `number` | - | 最少可选数 |
| max | `number` | - | 最多可选数 |
| size | `'large' \| 'default' \| 'small'` | `'default'` | 尺寸 |
| fill | `string` | - | 按钮样式时的填充色 |
| textColor | `string` | - | 按钮样式时的文字颜色 |
| tag | `string` | `'div'` | 容器标签 |
| validateEvent | `boolean` | `true` | 是否触发表单验证 |
| customClass | `string` | `''` | 自定义类名 |
| customStyle | `Record<string, string>` | `{}` | 自定义样式 |

### UdpCheckboxGroup Events

| 事件名 | 类型 | 说明 |
|--------|------|------|
| update:modelValue | `(value: (string \| number \| boolean)[]) => void` | 值改变时触发 |
| change | `(value: (string \| number \| boolean)[]) => void` | 选项改变时触发 |

## 使用场景

### 全选/反选

```vue
<template>
  <div>
    <UdpCheckbox
      v-model="checkAll"
      :indeterminate="isIndeterminate"
      @change="handleCheckAllChange"
    >
      全选
    </UdpCheckbox>
    <UdpDivider />
    <UdpCheckboxGroup v-model="checkedCities" @change="handleCheckedCitiesChange">
      <UdpCheckbox v-for="city in cities" :key="city" :label="city">
        {{ city }}
      </UdpCheckbox>
    </UdpCheckboxGroup>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

const cities = ['上海', '北京', '广州', '深圳'];
const checkedCities = ref(['上海', '北京']);
const checkAll = ref(false);
const isIndeterminate = computed(() => {
  const checkedCount = checkedCities.value.length;
  return checkedCount > 0 && checkedCount < cities.length;
});

const handleCheckAllChange = (val: boolean) => {
  checkedCities.value = val ? cities : [];
};

const handleCheckedCitiesChange = (value: string[]) => {
  const checkedCount = value.length;
  checkAll.value = checkedCount === cities.length;
};
</script>
```

### 权限选择

```vue
<template>
  <UdpFormItem label="权限设置">
    <UdpCheckboxGroup v-model="permissions">
      <UdpCheckbox label="read">查看</UdpCheckbox>
      <UdpCheckbox label="write">编辑</UdpCheckbox>
      <UdpCheckbox label="delete">删除</UdpCheckbox>
      <UdpCheckbox label="admin">管理员</UdpCheckbox>
    </UdpCheckboxGroup>
  </UdpFormItem>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const permissions = ref(['read']);
</script>
```

### 数据表格选择

```vue
<template>
  <UdpTable
    :data="tableData"
    :columns="columns"
    @selection-change="handleSelectionChange"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';

const tableData = ref([
  { id: 1, name: '张三', role: '管理员' },
  { id: 2, name: '李四', role: '普通用户' },
]);

const columns = [
  { type: 'selection', width: 55 },
  { prop: 'name', label: '姓名' },
  { prop: 'role', label: '角色' },
];

const handleSelectionChange = (selection: any[]) => {
  console.log('选中项：', selection);
};
</script>
```
