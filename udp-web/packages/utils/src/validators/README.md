# 通用校验规则

提供三种开箱即用的表单校验规则，符合项目规范要求。

## 功能列表

### 1. ID类校验 (id-validator)

用于验证标识符（如流程ID、节点ID等）

**规则：**
- 必须以字母开头
- 只能包含字母、数字、下划线（_）、连字符（-）
- 长度限制：最多50个字符

**示例：**
```typescript
import { createIdRule, isValidId } from '@udp/utils';

// 在表单中使用
const formItems = [
  {
    prop: 'processId',
    label: '流程ID',
    rules: createIdRule(true, '请输入流程ID') // 自定义提示信息
  }
];

// 使用默认提示
rules: createIdRule(true) // 默认提示："请输入ID"

// 手动校验
isValidId('user_registration'); // true
isValidId('invoice-process-2'); // true
isValidId('1process');           // false (数字开头)
isValidId('my process');         // false (包含空格)
```

### 2. 名称类校验 (name-validator)

用于验证显示名称（如流程名称、节点名称等）

**规则：**
- 支持中文、英文、数字
- 支持空格和常见标点符号
- 防XSS：不允许 `<script>` 标签和换行符
- 长度限制：最多20个字符

**示例：**
```typescript
import { createNameRule, isValidName } from '@udp/utils';

// 在表单中使用
const formItems = [
  {
    prop: 'processName',
    label: '流程名称',
    rules: createNameRule(true, '请输入流程名称') // 自定义提示信息
  }
];

// 使用默认提示
rules: createNameRule(true) // 默认提示："请输入名称"

// 手动校验
isValidName('用户注册流程');    // true
isValidName('Invoice & Pay');  // true (注意：最多20字符)
isValidName('流程 V2');        // true
isValidName('<script>alert(1)</script>');  // false (XSS)
isValidName('测试\n名称');                 // false (换行符)
```

### 3. 排序类校验 (sort-validator)

用于验证排序字段

**规则：**
- 必须是整数
- 范围：0-99
- 排序逻辑：99最前，0/1最后

**示例：**
```typescript
import { createSortRule, isValidSort } from '@udp/utils';

// 在表单中使用
const formItems = [
  {
    prop: 'sortOrder',
    label: '排序',
    rules: createSortRule(true, '请输入排序值') // 自定义提示信息
  }
];

// 使用默认提示
rules: createSortRule(false) // 默认提示："请输入排序值"

// 手动校验
isValidSort(0);    // true
isValidSort(50);   // true
isValidSort(99);   // true
isValidSort(100);  // false (超出范围)
isValidSort(1.5);  // false (非整数)
```

## 完整示例

### Vue 3 Options API

```vue
<template>
  <el-form ref="formRef" :model="formData" label-width="100px">
    <el-form-item label="节点ID" prop="nodeId" :rules="idRules">
      <el-input v-model="formData.nodeId" placeholder="请输入节点ID" />
    </el-form-item>

    <el-form-item label="节点名称" prop="nodeName" :rules="nameRules">
      <el-input v-model="formData.nodeName" placeholder="请输入节点名称" />
    </el-form-item>

    <el-form-item label="排序" prop="sortOrder" :rules="sortRules">
      <el-input-number v-model="formData.sortOrder" :min="0" :max="99" />
    </el-form-item>

    <el-form-item>
      <el-button type="primary" @click="handleSubmit">提交</el-button>
    </el-form-item>
  </el-form>
</template>

<script>
import { createIdRule, createNameRule, createSortRule } from '@udp/utils';

export default {
  data() {
    return {
      formData: {
        nodeId: '',
        nodeName: '',
        sortOrder: null
      },
      // 定义校验规则（带自定义提示）
      idRules: createIdRule(true, '请输入节点ID'),
      nameRules: createNameRule(true, '请输入节点名称'),
      sortRules: createSortRule(false, '请输入排序值')
    };
  },
  methods: {
    async handleSubmit() {
      try {
        await this.$refs.formRef.validate();
        console.log('表单验证通过', this.formData);
        // 提交数据...
      } catch (error) {
        console.error('表单验证失败', error);
      }
    }
  }
};
</script>
```

### Vue 3 Composition API

```vue
<script setup lang="ts">
import { ref, reactive } from 'vue';
import type { FormInstance } from 'element-plus';
import { createIdRule, createNameRule, createSortRule } from '@udp/utils';

const formRef = ref<FormInstance>();

const formData = reactive({
  nodeId: '',
  nodeName: '',
  sortOrder: null as number | null
});

// 定义校验规则（带自定义提示）
const rules = {
  nodeId: createIdRule(true, '请输入节点ID'),
  nodeName: createNameRule(true, '请输入节点名称'),
  sortOrder: createSortRule(false, '请输入排序值')
};

const handleSubmit = async () => {
  if (!formRef.value) return;
  
  try {
    await formRef.value.validate();
    console.log('表单验证通过', formData);
    // 提交数据...
  } catch (error) {
    console.error('表单验证失败', error);
  }
};
</script>

<template>
  <el-form ref="formRef" :model="formData" :rules="rules" label-width="100px">
    <el-form-item label="节点ID" prop="nodeId">
      <el-input v-model="formData.nodeId" placeholder="请输入节点ID" />
    </el-form-item>

    <el-form-item label="节点名称" prop="nodeName">
      <el-input v-model="formData.nodeName" placeholder="请输入节点名称" />
    </el-form-item>

    <el-form-item label="排序" prop="sortOrder">
      <el-input-number v-model="formData.sortOrder" :min="0" :max="99" />
    </el-form-item>

    <el-form-item>
      <el-button type="primary" @click="handleSubmit">提交</el-button>
    </el-form-item>
  </el-form>
</template>
```

## API 文档

### createIdRule(required?, message?)

创建ID类校验规则。

**参数：**
- `required` (boolean, 可选): 是否必填，默认 `false`
- `message` (string, 可选): 必填时的自定义提示信息，默认 `"请输入ID"`

**返回：**
- `FormItemRule[]`: Element Plus 表单校验规则数组

**错误提示：**
- 自定义消息或"请输入ID" (必填时)
- "ID必须以字母开头"
- "ID只能包含字母、数字、下划线、连字符"
- "ID长度不能超过50个字符"

**使用示例：**
```typescript
createIdRule(true, '请输入状态标识')  // 自定义提示
createIdRule(true)                    // 使用默认提示"请输入ID"
```

### createNameRule(required?, message?)

创建名称类校验规则。

**参数：**
- `required` (boolean, 可选): 是否必填，默认 `false`
- `message` (string, 可选): 必填时的自定义提示信息，默认 `"请输入名称"`

**返回：**
- `FormItemRule[]`: Element Plus 表单校验规则数组

**错误提示：**
- 自定义消息或"请输入名称" (必填时)
- "名称不能包含script标签"
- "名称不能包含换行符"
- "名称包含非法字符"
- "名称长度不能超过20个字符"

**使用示例：**
```typescript
createNameRule(true, '请输入状态名称')  // 自定义提示
createNameRule(true)                    // 使用默认提示"请输入名称"
```

### createSortRule(required?, message?)

创建排序类校验规则。

**参数：**
- `required` (boolean, 可选): 是否必填，默认 `false`
- `message` (string, 可选): 必填时的自定义提示信息，默认 `"请输入排序值"`

**返回：**
- `FormItemRule[]`: Element Plus 表单校验规则数组

**错误提示：**
- 自定义消息或"请输入排序值" (必填时)
- "排序值必须是数字"
- "排序值必须是整数"
- "排序值必须在0-99之间"

**使用示例：**
```typescript
createSortRule(true, '请输入状态排序')  // 自定义提示
createSortRule(false)                   // 非必填，无需自定义提示
```

## 常量导出

```typescript
import { 
  ID_REGEX,       // ID类正则表达式
  ID_MAX_LENGTH,  // ID最大长度 (50)
  NAME_REGEX,     // 名称类正则表达式
  NAME_MAX_LENGTH,// 名称最大长度 (20)
  SORT_MIN,       // 排序最小值 (0)
  SORT_MAX        // 排序最大值 (99)
} from '@udp/utils';
```

## 注意事项

1. **触发时机**：所有规则默认在 `blur` 和 `change` 事件时触发
2. **空值处理**：非必填字段的空值会通过验证
3. **类型安全**：建议在 TypeScript 项目中使用以获得完整的类型提示
4. **XSS防护**：名称类校验已内置基本的XSS防护，但仍建议在后端进行完整的安全验证
5. **国际化**：如需自定义错误提示文本，可直接使用校验函数（`isValidId` 等）自行构建规则

## 测试

所有校验规则都包含完整的单元测试，覆盖边界情况和常见场景。

运行测试：
```bash
pnpm test
```

