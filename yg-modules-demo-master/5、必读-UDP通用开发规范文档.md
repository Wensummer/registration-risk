# UDP 通用开发规范文档

> 基于 UDP Framework v8.0 架构 - 验证、分页等通用功能规范
>
> **适用范围**: 前后端通用开发规范

---

## ✅ 参数验证规范

### 后端参数验证

#### 基础验证注解

```java
@Data
public class XxxCreateRequest {
  @NotBlank(message = "字段不能为空")
  @Size(max = 100, message = "长度不能超过100个字符")
  private String field;

  @Min(value = 0, message = "值必须大于等于0")
  @Max(value = 1, message = "值必须小于等于1")
  private Integer status;

  @NotNull(message = "不能为空")
  private Long id;

  @Email(message = "邮箱格式不正确")
  private String email;

  @Pattern(regexp = "^1[3-9]\\d{9}$", message = "手机号格式不正确")
  private String mobile;
}
```

#### 常用验证注解

| 注解 | 说明 | 示例 |
|------|------|------|
| `@NotNull` | 不能为null | `@NotNull(message = "ID不能为空")` |
| `@NotBlank` | 字符串不能为空（会trim） | `@NotBlank(message = "名称不能为空")` |
| `@NotEmpty` | 集合/数组不能为空 | `@NotEmpty(message = "列表不能为空")` |
| `@Size` | 字符串/集合长度限制 | `@Size(min = 2, max = 50, message = "长度2-50")` |
| `@Min` | 数值最小值 | `@Min(value = 0, message = "不能小于0")` |
| `@Max` | 数值最大值 | `@Max(value = 100, message = "不能大于100")` |
| `@Email` | 邮箱格式验证 | `@Email(message = "邮箱格式不正确")` |
| `@Pattern` | 正则表达式验证 | `@Pattern(regexp = "...", message = "格式不正确")` |

#### Controller中启用验证

```java
@PostMapping("/create")
@Override
public Result<Long> createXxx(@Valid @RequestBody XxxCreateRequest request) {
  return xxxService.createXxx(request);
}
```

**关键点**:
- ✅ 使用 `@Valid` 注解启用参数验证
- ✅ 验证失败会自动返回400错误
- ✅ message中使用中文提示信息

### 前端表单验证

#### 表单验证规则

```typescript
const formRules = {
  field: [
    { required: true, message: '请输入字段名', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在2到50个字符', trigger: 'blur' },
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' },
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' },
  ],
  mobile: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { validator: validatePhone, trigger: 'blur' },
  ],
};
```

#### 自定义验证器

```typescript
// 手机号验证
const validatePhone = (rule: any, value: string, callback: any) => {
  const phoneRegex = /^1[3-9]\d{9}$/;
  if (!value) {
    callback(new Error('请输入手机号'));
  } else if (!phoneRegex.test(value)) {
    callback(new Error('请输入正确的手机号'));
  } else {
    callback();
  }
};

// 身份证号验证
const validateIdCard = (rule: any, value: string, callback: any) => {
  const idCardRegex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
  if (value && !idCardRegex.test(value)) {
    callback(new Error('请输入正确的身份证号'));
  } else {
    callback();
  }
};

// 密码强度验证
const validatePassword = (rule: any, value: string, callback: any) => {
  // 至少包含大小写字母、数字，长度8-20
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d]{8,20}$/;
  if (value && !passwordRegex.test(value)) {
    callback(new Error('密码需包含大小写字母和数字，长度8-20位'));
  } else {
    callback();
  }
};
```

#### 表单提交前验证

```typescript
const handleSubmit = async () => {
  // 验证表单
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) {
    ElMessage.warning('请检查表单填写是否正确');
    return;
  }

  try {
    loading.value = true;
    const result = await createXxx(formData.value);
    ElMessage.success('操作成功');
    emits('success', result);
  } catch (error) {
    console.error('操作失败:', error);
    ElMessage.error('操作失败，请重试');
  } finally {
    loading.value = false;
  }
};
```

### 业务逻辑验证

#### 后端业务验证

```java
@Override
@Transactional(rollbackFor = Exception.class)
public Result<Long> createXxx(XxxCreateRequest request) {
  try {
    // 1. 基础参数验证
    if (!StringUtils.hasText(request.getField())) {
      return Result.error(ErrorCode.PARAM_ERROR.getCode(), "参数不能为空");
    }

    // 2. 业务规则验证
    // 检查重复性
    LambdaQueryWrapper<XxxDO> queryWrapper = buildBaseQueryWrapper()
            .eq(XxxDO::getField, request.getField());
    long existCount = xxxMapper.selectCount(queryWrapper);
    if (existCount > 0) {
      return Result.error(ErrorCode.DATA_EXISTS.getCode(), "数据已存在");
    }

    // 3. 关联数据验证
    // 检查外键是否存在
    if (request.getParentId() != null) {
      XxxDO parent = xxxMapper.selectById(request.getParentId());
      if (parent == null) {
        return Result.error(ErrorCode.PARENT_NOT_FOUND.getCode(), "父级数据不存在");
      }
    }

    // 4. 执行业务逻辑
    // ...

    return Result.success(id);
  } catch (Exception e) {
    UdpLogger.error("短信管理", "创建失败", e);
    return Result.error(ErrorCode.SYSTEM_ERROR);
  }
}
```

#### 前端业务验证

```typescript
// 检查数据唯一性
const checkUnique = async (field: string, value: string) => {
  try {
    const result = await checkFieldUnique({ field, value });
    if (!result) {
      ElMessage.warning(`${field}已存在`);
      return false;
    }
    return true;
  } catch (error) {
    console.error('验证失败:', error);
    return false;
  }
};

// 表单提交前的业务验证
const handleSubmit = async () => {
  // 基础表单验证
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;

  // 业务逻辑验证
  if (formData.value.endTime <= formData.value.startTime) {
    ElMessage.warning('结束时间必须大于开始时间');
    return;
  }

  // 提交数据
  // ...
};
```

---

## 📄 分页查询规范

### 后端分页查询

#### 标准分页查询方法

```java
@Override
public Result<PageResult<XxxResponse>> page(PageParam<XxxQueryRequest> request) {
  try {
    // 1. 参数校验
    if (request == null) {
      return Result.error(ErrorCode.REQUEST_PARAM_NULL.getCode(), "请求参数不能为空");
    }

    // 2. 构建分页对象
    Page<XxxDO> page = new Page<>(request.getCurrent(), request.getSize());

    // 3. 构建基础查询条件（租户隔离 + 未删除）
    LambdaQueryWrapper<XxxDO> queryWrapper = buildBaseQueryWrapper()
            .orderByDesc(XxxDO::getCreateTime);

    // 4. 添加动态查询条件
    XxxQueryRequest model = request.getModel();
    if (model != null) {
      // 精确匹配
      if (StringUtils.hasText(model.getStatus())) {
        queryWrapper.eq(XxxDO::getStatus, model.getStatus());
      }

      // 模糊查询
      if (StringUtils.hasText(model.getName())) {
        queryWrapper.like(XxxDO::getName, model.getName());
      }

      // 日期范围查询
      if (model.getStartTime() != null && model.getEndTime() != null) {
        queryWrapper.between(XxxDO::getCreateTime, model.getStartTime(), model.getEndTime());
      }

      // IN查询
      if (model.getIds() != null && !model.getIds().isEmpty()) {
        queryWrapper.in(XxxDO::getId, model.getIds());
      }
    }

    // 5. 执行查询
    Page<XxxDO> pageResult = xxxMapper.selectPage(page, queryWrapper);

    // 6. 数据转换（DO -> Response）
    List<XxxResponse> responseList = pageResult.getRecords().stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());

    // 7. 构建返回结果
    PageResult<XxxResponse> result = new PageResult<>();
    result.setRecords(responseList);
    result.setTotal(pageResult.getTotal());
    result.setCurrent(pageResult.getCurrent());
    result.setSize(pageResult.getSize());

    UdpLogger.info("XXX管理", "分页查询成功 - current=" + page.getCurrent() + ", size=" + page.getSize() + ", total=" + pageResult.getTotal());

    return Result.success(result);
  } catch (Exception e) {
    UdpLogger.error("XXX管理", "分页查询失败", e);
    return Result.error(ErrorCode.SYSTEM_ERROR.getCode(), "分页查询失败");
  }
}
```

#### 动态查询条件示例

```java
// 字符串模糊查询
if (StringUtils.hasText(model.getName())) {
  queryWrapper.like(XxxDO::getName, model.getName());
}

// 精确匹配
if (model.getStatus() != null) {
  queryWrapper.eq(XxxDO::getStatus, model.getStatus());
}

// 日期范围
if (model.getStartTime() != null) {
  queryWrapper.ge(XxxDO::getCreateTime, model.getStartTime());
}
if (model.getEndTime() != null) {
  queryWrapper.le(XxxDO::getCreateTime, model.getEndTime());
}

// IN查询
if (CollectionUtils.isNotEmpty(model.getIds())) {
  queryWrapper.in(XxxDO::getId, model.getIds());
}

// 排序
queryWrapper.orderByDesc(XxxDO::getCreateTime);
queryWrapper.orderByAsc(XxxDO::getRecordSort);
```

### 前端分页查询

#### 分页组件使用

```typescript
// 分页配置
const pagination = reactive({
  current: 1,
  size: 10,
  total: 0,
  pageSizes: [10, 20, 50, 100],
});

// 查询方法
const fetchData = async () => {
  try {
    loading.value = true;

    const params = {
      current: pagination.current,
      size: pagination.size,
      model: searchParams.value,
    };

    const result = await getXxxList(params);

    tableData.value = result.records;
    pagination.total = result.total;

  } catch (error) {
    console.error('查询失败:', error);
    ElMessage.error('查询失败');
  } finally {
    loading.value = false;
  }
};

// 分页变化处理
const handlePageChange = (page: number) => {
  pagination.current = page;
  fetchData();
};

// 每页条数变化
const handleSizeChange = (size: number) => {
  pagination.size = size;
  pagination.current = 1; // 重置到第一页
  fetchData();
};

// 搜索
const handleSearch = () => {
  pagination.current = 1; // 搜索时重置到第一页
  fetchData();
};

// 重置
const handleReset = () => {
  searchParams.value = {};
  pagination.current = 1;
  fetchData();
};
```

#### 分页组件模板

```vue
<template>
  <MainContainer>
    <!-- 搜索区域 -->
    <Search
      v-model="searchParams"
      :items="searchItems"
      @search="handleSearch"
      @reset="handleReset"
    />

    <!-- 表格区域 -->
    <Table
      :data="tableData"
      :columns="columns"
      :loading="loading"
    />

    <!-- 分页组件 -->
    <el-pagination
      v-model:current-page="pagination.current"
      v-model:page-size="pagination.size"
      :page-sizes="pagination.pageSizes"
      :total="pagination.total"
      layout="total, sizes, prev, pager, next, jumper"
      @size-change="handleSizeChange"
      @current-change="handlePageChange"
    />
  </MainContainer>
</template>
```

### 分页查询最佳实践

#### 后端最佳实践

1. ✅ **必须包含租户隔离条件**: `eq(XxxDO::getTenantId, getCurrentTenantId())`
2. ✅ **必须包含删除标识**: `eq(XxxDO::getDelFlag, 0)`
3. ✅ **动态查询条件要判空**: 使用 `StringUtils.hasText()` 和 `CollectionUtils.isNotEmpty()`
4. ✅ **合理设置排序**: 一般按创建时间降序
5. ✅ **DO转Response**: 不要直接返回DO对象
6. ✅ **记录日志**: 查询成功/失败都要记录
7. ❌ **避免查询全部字段**: 使用 `select()` 指定需要的字段
8. ❌ **避免N+1查询**: 使用JOIN或批量查询

#### 前端最佳实践

1. ✅ **搜索时重置页码**: `pagination.current = 1`
2. ✅ **改变每页条数时重置页码**: `pagination.current = 1`
3. ✅ **显示加载状态**: 使用 `loading` 变量
4. ✅ **查询失败提示**: 使用 `ElMessage.error()`
5. ✅ **提供重置功能**: 清空搜索条件并重新查询
6. ✅ **保存查询参数**: 用户切换页面后返回时可以恢复
7. ❌ **避免频繁请求**: 使用防抖/节流处理搜索输入

---

## 📌 注意事项

### 验证规范注意事项

1. **前后端都要验证**: 前端验证提升用户体验，后端验证保证数据安全
2. **验证信息中文化**: message使用中文提示，便于用户理解
3. **及时反馈**: 验证失败时立即提示用户
4. **业务验证**: 除了格式验证，还要进行业务规则验证

### 分页查询注意事项

1. **租户隔离**: 所有查询必须包含租户条件
2. **性能优化**: 避免全表扫描，合理使用索引
3. **数据安全**: 不要返回敏感字段
4. **分页参数**: 设置合理的每页条数上限（如100）
5. **异常处理**: 查询失败要有明确的错误提示
