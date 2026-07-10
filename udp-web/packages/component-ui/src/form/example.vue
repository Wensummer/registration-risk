<template>
  <div class="form-example">
    <h2>表单组件示例</h2>

    <!-- 基础表单示例 -->
    <div class="example-section">
      <h3>基础表单</h3>
      <Form
        v-model="basicFormData"
        :items="basicFormItems"
        @submit="handleBasicSubmit"
        @field-change="handleFieldChange"
      />
    </div>

    <!-- 使用 useForm Hook 的示例 -->
    <div class="example-section">
      <h3>使用 useForm Hook</h3>
      <Form
        v-model="hookFormData"
        :items="hookFormItems"
        :submit-loading="loading"
        @submit="submitHookForm"
      />

      <div class="form-info">
        <p>表单状态:</p>
        <ul>
          <li>是否有效: {{ isValid }}</li>
          <li>是否有改动: {{ isDirty }}</li>
          <li>加载中: {{ loading }}</li>
        </ul>
      </div>
    </div>

    <!-- 复杂表单示例 -->
    <div class="example-section">
      <h3>复杂表单（条件显示、自定义插槽）</h3>
      <Form
        v-model="complexFormData"
        :items="complexFormItems"
        @submit="handleComplexSubmit"
      >
        <template #custom-field="{ model, setValue }">
          <div class="custom-field">
            <el-button
              @click="setValue('自定义值')"
              type="primary"
              size="small"
            >
              设置自定义值
            </el-button>
            <span class="current-value"
              >当前值: {{ model.customField || '未设置' }}</span
            >
          </div>
        </template>
      </Form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import Form from './src/form.vue';
import { useForm, createFormItem, createFormRules } from './src/useForm';

// 基础表单
const basicFormData = ref({
  name: '',
  email: '',
  age: 18,
  gender: '',
  hobbies: [],
  agree: false,
});

const basicFormItems = [
  {
    prop: 'name',
    label: '姓名',
    type: 'input',
    required: true,
    rules: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  },
  {
    prop: 'email',
    label: '邮箱',
    type: 'input',
    rules: [{ type: 'email', message: '请输入有效邮箱', trigger: 'blur' }],
  },
  {
    prop: 'age',
    label: '年龄',
    type: 'number',
    props: { min: 0, max: 120 },
  },
  {
    prop: 'gender',
    label: '性别',
    type: 'radio',
    options: [
      { label: '男', value: 'male' },
      { label: '女', value: 'female' },
    ],
  },
  {
    prop: 'hobbies',
    label: '爱好',
    type: 'checkbox',
    options: [
      { label: '读书', value: 'reading' },
      { label: '运动', value: 'sports' },
      { label: '音乐', value: 'music' },
      { label: '旅行', value: 'travel' },
    ],
  },
  {
    prop: 'agree',
    label: '同意条款',
    type: 'checkbox-single',
    checkboxLabel: '我已阅读并同意用户协议',
  },
];

// useForm Hook 示例
const hookFormItems = [
  createFormItem.input('username', '用户名', {
    rules: [createFormRules.required(), createFormRules.minLength(3)],
  }),
  createFormItem.password('password', '密码', {
    rules: [createFormRules.required(), createFormRules.minLength(6)],
  }),
  createFormItem.select(
    'role',
    '角色',
    [
      { label: '管理员', value: 'admin' },
      { label: '普通用户', value: 'user' },
      { label: '访客', value: 'guest' },
    ],
    {
      rules: [createFormRules.required()],
    },
  ),
  createFormItem.date('birthday', '生日'),
  createFormItem.switch('active', '是否激活'),
];

const {
  formData: hookFormData,
  loading,
  setLoading,
  isValid,
  isDirty,
  submitForm: handleHookSubmit,
} = useForm({
  initialValues: {
    username: '',
    password: '',
    role: '',
    birthday: '',
    active: true,
  },
  onSubmit: async (values, isFormValid) => {
    if (!isFormValid) return;

    setLoading(true);
    try {
      // 模拟API调用
      await new Promise((resolve) => setTimeout(resolve, 2000));
      console.log('Hook表单提交成功:', values);
      alert('提交成功！');
    } catch (error) {
      console.error('提交失败:', error);
    } finally {
      setLoading(false);
    }
  },
});

// 复杂表单
const complexFormData = ref({
  userType: '',
  companyName: '',
  personalInfo: '',
  customField: '',
  tags: [],
});

const complexFormItems = [
  {
    prop: 'userType',
    label: '用户类型',
    type: 'select',
    options: [
      { label: '个人用户', value: 'personal' },
      { label: '企业用户', value: 'company' },
    ],
    rules: [{ required: true, message: '请选择用户类型', trigger: 'change' }],
  },
  {
    prop: 'companyName',
    label: '公司名称',
    type: 'input',
    condition: (values: any) => values.userType === 'company',
    rules: [{ required: true, message: '请输入公司名称', trigger: 'blur' }],
  },
  {
    prop: 'personalInfo',
    label: '个人信息',
    type: 'textarea',
    condition: (values: any) => values.userType === 'personal',
    props: { rows: 4 },
  },
  {
    prop: 'customField',
    label: '自定义字段',
    slot: 'custom-field',
  },
  {
    prop: 'tags',
    label: '标签',
    type: 'select',
    props: { multiple: true },
    options: [
      { label: 'VIP', value: 'vip' },
      { label: '新用户', value: 'new' },
      { label: '活跃用户', value: 'active' },
    ],
  },
];

// 事件处理
const handleBasicSubmit = (values: any, isValid: boolean) => {
  console.log('基础表单提交:', { values, isValid });
  if (isValid) {
    alert('基础表单提交成功！');
  }
};

const handleComplexSubmit = (values: any, isValid: boolean) => {
  console.log('复杂表单提交:', { values, isValid });
  if (isValid) {
    alert('复杂表单提交成功！');
  }
};

const handleFieldChange = (prop: string, value: any, values: any) => {
  console.log('字段变化:', { prop, value, values });
};

const submitHookForm = () => {
  handleHookSubmit();
};
</script>

<style scoped>
.form-example {
  max-width: 800px;
  padding: 20px;
  margin: 0 auto;
}

.example-section {
  padding: 20px;
  margin-bottom: 40px;
  border: 1px solid #e4e7ed;
  border-radius: 8px;
}

.example-section h3 {
  padding-bottom: 10px;
  margin-top: 0;
  color: #303133;
  border-bottom: 1px solid #e4e7ed;
}

.custom-field {
  display: flex;
  gap: 12px;
  align-items: center;
}

.current-value {
  font-size: 14px;
  color: #606266;
}

.form-info {
  padding: 15px;
  margin-top: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.form-info p {
  margin: 0 0 10px;
  font-weight: bold;
  color: #303133;
}

.form-info ul {
  padding-left: 20px;
  margin: 0;
}

.form-info li {
  margin-bottom: 5px;
  color: #606266;
}
</style>
