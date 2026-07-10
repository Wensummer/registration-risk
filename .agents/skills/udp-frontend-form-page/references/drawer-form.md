# 抽屉表单

列表管理页里的新增/编辑优先使用抽屉表单，让用户保持在列表上下文中。

常见行为：

- 新增时清空表单。
- 编辑时从行数据或详情接口回填。
- 提交成功后关闭抽屉并刷新父列表。
- 关闭抽屉时清理编辑态。
- loading 状态覆盖提交过程。
- 校验规则与后端和数据库约束一致。

## 核心模板

```vue
<script setup lang="ts">
const visible = ref(false);
const loading = ref(false);
const mode = ref<'create' | 'edit'>('create');
const formRef = ref();
const form = reactive({
  id: undefined as number | undefined,
  name: '',
  status: 1,
});

function openCreate() {
  mode.value = 'create';
  resetForm();
  visible.value = true;
}

function openEdit(row: XxxRow) {
  mode.value = 'edit';
  resetForm();
  Object.assign(form, {
    id: row.id,
    name: row.name,
    status: row.status,
  });
  visible.value = true;
}

async function handleSubmit() {
  await formRef.value?.validate();
  loading.value = true;
  try {
    if (mode.value === 'create') {
      await createXxxApi(form);
    } else {
      await updateXxxApi(form);
    }
    visible.value = false;
    emit('success');
  } finally {
    loading.value = false;
  }
}

function handleClose() {
  visible.value = false;
  resetForm();
}

function resetForm() {
  form.id = undefined;
  form.name = '';
  form.status = 1;
  formRef.value?.clearValidate?.();
}

defineExpose({ openCreate, openEdit });
</script>
```

组件库 API、校验写法和消息提示按现有页面保持一致；模板只约束打开、回填、提交、关闭和刷新流程。
