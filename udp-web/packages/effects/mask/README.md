# @udp/mask 脱敏功能

脱敏功能指令和组件，支持在显示层面对敏感信息进行脱敏处理，不影响底层数据的传输和校验。

## 特性

- ✅ 支持多种脱敏类型：手机号、身份证、银行卡、邮箱、姓名、自定义
- ✅ 仅显示层脱敏，不影响原始数据
- ✅ 支持指令和组件两种使用方式
- ✅ 支持自定义脱敏规则
- ✅ 表单提交和校验时自动使用原始值

## 安装

```bash
pnpm add @udp/mask
```

## 注册指令

在应用入口文件中注册脱敏指令：

```typescript
import { createApp } from 'vue';
import { registerMaskDirective } from '@udp/mask';

const app = createApp(App);

// 注册脱敏指令
registerMaskDirective(app);

app.mount('#app');
```

## 使用方式

### 1. 指令方式

#### 基础用法

```vue
<template>
  <!-- 手机号脱敏（默认） -->
  <div v-mask="phone">{{ phone }}</div>
  <!-- 显示：138****5678 -->

  <!-- 指定脱敏类型 -->
  <div v-mask:phone="phone">{{ phone }}</div>
  <div v-mask:idCard="idCard">{{ idCard }}</div>
  <div v-mask:bankCard="bankCard">{{ bankCard }}</div>
  <div v-mask:email="email">{{ email }}</div>
  <div v-mask:name="name">{{ name }}</div>
</template>

<script setup lang="ts">
const phone = '13812345678';
const idCard = '110101199001011234';
const bankCard = '6222021234567890123';
const email = 'zhangsan@example.com';
const name = '张三';
</script>
```

#### 自定义脱敏规则

```vue
<template>
  <!-- 自定义脱敏：保留前2位和后3位 -->
  <div v-mask:custom="customConfig">{{ text }}</div>
  <!-- 如果 text = '1234567890'，显示：12****890 -->
</template>

<script setup lang="ts">
import { computed } from 'vue';

const text = '1234567890';
const customConfig = computed(() => ({
  text,
  start: 2,
  end: 3,
}));
</script>
```

#### 在表单中使用

```vue
<template>
  <el-form :model="form" @submit="handleSubmit">
    <el-form-item label="手机号">
      <!-- 显示时脱敏，但表单提交时使用原始值 -->
      <el-input
        v-model="form.phone"
        v-mask:phone="form.phone"
        placeholder="请输入手机号"
      />
    </el-form-item>
    <el-form-item>
      <el-button type="primary" @click="handleSubmit">提交</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const form = ref({
  phone: '13812345678',
});

const handleSubmit = () => {
  // 提交时 form.phone 仍然是原始值 '13812345678'
  console.log('提交的手机号:', form.phone);
  // 如果需要获取脱敏后的显示值，可以通过元素的 data-original-text 属性获取
};
</script>
```

#### 在表格中使用

```vue
<template>
  <el-table :data="tableData">
    <el-table-column prop="phone" label="手机号">
      <template #default="{ row }">
        <span v-mask:phone="row.phone">{{ row.phone }}</span>
      </template>
    </el-table-column>
    <el-table-column prop="idCard" label="身份证">
      <template #default="{ row }">
        <span v-mask:idCard="row.idCard">{{ row.idCard }}</span>
      </template>
    </el-table-column>
    <el-table-column prop="name" label="姓名">
      <template #default="{ row }">
        <span v-mask:name="row.name">{{ row.name }}</span>
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup lang="ts">
const tableData = [
  {
    phone: '13812345678',
    idCard: '110101199001011234',
    name: '张三',
  },
  {
    phone: '13987654321',
    idCard: '110101199002021234',
    name: '李四',
  },
];
</script>
```

### 2. 组件方式

```vue
<template>
  <!-- 基础用法 -->
  <MaskControl :text="phone" :options="{ type: 'phone' }" />
  <!-- 显示：138****5678 -->

  <!-- 简化写法 -->
  <MaskControl :text="phone" />
  <!-- 默认使用 phone 类型 -->

  <!-- 自定义配置 -->
  <MaskControl
    :text="text"
    :options="{
      type: 'custom',
      start: 2,
      end: 3,
      maskChar: '*',
    }"
  />
</template>

<script setup lang="ts">
import { MaskControl } from '@udp/mask';

const phone = '13812345678';
const text = '1234567890';
</script>
```

### 3. Composable 方式

```vue
<template>
  <div>{{ maskedPhone }}</div>
  <div>{{ maskedIdCard }}</div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useMask } from '@udp/mask';

const { maskText } = useMask();

const phone = '13812345678';
const idCard = '110101199001011234';

const maskedPhone = computed(() => maskText(phone, { type: 'phone' }));
const maskedIdCard = computed(() => maskText(idCard, { type: 'idCard' }));
</script>
```

## API

### 指令 `v-mask`

#### 参数

- **值**：`string | number | MaskDirectiveValue` - 需要脱敏的文本
- **修饰符**：`phone | idCard | bankCard | email | name | custom` - 脱敏类型

#### 示例

```vue
<!-- 基础用法 -->
<div v-mask="phone">13812345678</div>

<!-- 指定类型 -->
<div v-mask:phone="phone">13812345678</div>

<!-- 自定义配置 - 方式1：使用默认配置（start: 3, end: 4） -->
<div v-mask:custom="text">{{ text }}</div>
<!-- 如果 text = '1234567890'，显示：123****890 -->

<!-- 自定义配置 - 方式2：使用对象配置 -->
<div v-mask:custom="{ text: '1234567890', start: 2, end: 3 }">
  1234567890
</div>
<!-- 显示：12****890 -->

<!-- 自定义配置 - 方式3：使用计算属性（推荐） -->
<template>
  <div v-mask:custom="customConfig">{{ text }}</div>
</template>
<script setup>
import { computed } from 'vue';

const text = '1234567890';
const customConfig = computed(() => ({
  text,
  start: 2,
  end: 3,
}));
</script>

<!-- 自定义配置 - end=0 时，结尾全部用星号替换 -->
<template>
  <div v-mask:custom="{ text: '1234567890', start: 3, end: 0 }">1234567890</div>
  <!-- 显示：123******* -->
</template>
```

### 组件 `MaskControl`

#### Props

| 参数    | 类型           | 默认值 | 说明           |
| ------- | -------------- | ------ | -------------- |
| text    | string\|number | -      | 需要脱敏的文本 |
| options | MaskOptions    | -      | 脱敏配置选项   |

#### MaskOptions

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| type | MaskType | 'phone' | 脱敏类型 |
| start | number | 3 | 保留开始字符数（custom 类型） |
| end | number | 4 | 保留结束字符数（custom 类型），为 0 时结尾全部用星号替换 |
| maskChar | string | '\*' | 脱敏符号 |
| customRule | function | - | 自定义脱敏规则（custom 类型） |

### Composable `useMask`

```typescript
const {
  maskPhone, // 手机号脱敏
  maskIdCard, // 身份证脱敏
  maskBankCard, // 银行卡脱敏
  maskEmail, // 邮箱脱敏
  maskName, // 姓名脱敏
  maskCustom, // 自定义脱敏
  maskText, // 通用脱敏方法
} = useMask();
```

## 脱敏规则说明

| 类型     | 规则示例                 | 说明                     |
| -------- | ------------------------ | ------------------------ |
| phone    | 138\*\*\*\*5678          | 保留前3位和后4位         |
| idCard   | 110101**\*\*\*\***1234   | 保留前6位和后4位         |
| bankCard | 6222 \***\* \*\*** 1234  | 保留前4位和后4位，格式化 |
| email    | ab\*\*\*@example.com     | 邮箱前缀部分脱敏         |
| name     | 张*、张*三               | 保留首尾字符             |
| custom   | 根据 start 和 end 自定义 | 自定义规则               |

## 注意事项

1. **原始值保存**：指令会自动将原始值保存到元素的 `data-original-text` 属性中，方便后续使用
2. **表单提交**：表单提交时，`v-model` 绑定的值仍然是原始值，不受脱敏影响
3. **数据校验**：数据校验时使用的是原始值，确保校验逻辑正常工作
4. **响应式更新**：当绑定的值发生变化时，脱敏显示会自动更新

## 完整示例

```vue
<template>
  <div class="mask-demo">
    <h2>脱敏功能演示</h2>

    <!-- 指令方式 -->
    <div class="section">
      <h3>指令方式</h3>
      <p>
        手机号：<span v-mask:phone="formData.phone">{{ formData.phone }}</span>
      </p>
      <p>
        身份证：<span v-mask:idCard="formData.idCard">{{
          formData.idCard
        }}</span>
      </p>
      <p>
        银行卡：<span v-mask:bankCard="formData.bankCard">{{
          formData.bankCard
        }}</span>
      </p>
      <p>
        邮箱：<span v-mask:email="formData.email">{{ formData.email }}</span>
      </p>
      <p>
        姓名：<span v-mask:name="formData.name">{{ formData.name }}</span>
      </p>
    </div>

    <!-- 组件方式 -->
    <div class="section">
      <h3>组件方式</h3>
      <p>
        手机号：<MaskControl
          :text="formData.phone"
          :options="{ type: 'phone' }"
        />
      </p>
      <p>
        身份证：<MaskControl
          :text="formData.idCard"
          :options="{ type: 'idCard' }"
        />
      </p>
    </div>

    <!-- 表单示例 -->
    <div class="section">
      <h3>表单中使用</h3>
      <el-form :model="formData">
        <el-form-item label="手机号">
          <el-input v-model="formData.phone" v-mask:phone="formData.phone" />
          <p class="tip">原始值：{{ formData.phone }}</p>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmit">提交</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 表格示例 -->
    <div class="section">
      <h3>表格中使用</h3>
      <el-table :data="tableData">
        <el-table-column prop="name" label="姓名">
          <template #default="{ row }">
            <span v-mask:name="row.name">{{ row.name }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="手机号">
          <template #default="{ row }">
            <span v-mask:phone="row.phone">{{ row.phone }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="idCard" label="身份证">
          <template #default="{ row }">
            <span v-mask:idCard="row.idCard">{{ row.idCard }}</span>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { MaskControl } from '@udp/mask';

const formData = ref({
  phone: '13812345678',
  idCard: '110101199001011234',
  bankCard: '6222021234567890123',
  email: 'zhangsan@example.com',
  name: '张三',
});

const tableData = ref([
  {
    name: '张三',
    phone: '13812345678',
    idCard: '110101199001011234',
  },
  {
    name: '李四',
    phone: '13987654321',
    idCard: '110101199002021234',
  },
]);

const handleSubmit = () => {
  // 提交时 formData.phone 仍然是原始值
  console.log('提交的数据:', formData.value);
  alert(`提交的手机号（原始值）：${formData.value.phone}`);
};
</script>

<style scoped>
.mask-demo {
  padding: 20px;
}

.section {
  margin-bottom: 30px;
  padding: 20px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
}

.section h3 {
  margin-top: 0;
}

.tip {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}
</style>
```
