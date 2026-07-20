# UDP 后端开发规范文档

> 基于 UDP Framework v8.0 架构 - Maven、编码、数据库、异常、日志
>
> **适用范围**: udp-backend、udp-extension 模块开发

---

## 📦 Maven依赖管理规范

### 依赖继承链

```
Spring Boot Parent 3.5.8
    ↓ (继承)
udp-framework-parent (位于 udp-backend/udp-framework-pom/udp-framework-parent/)
    ↓ (继承)
┌─── udp-backend 所有子模块
├─── udp-framework-plugin 所有插件模块
└─── udp-extension (+ 独立第三方依赖管理)
```

### 核心模块POM规范

**udp-framework-admin-api / core / kernel-common** (继承parent，无版本号)

```xml
<parent>
  <groupId>com.udp</groupId>
  <artifactId>udp-framework-parent</artifactId>
  <version>xxxx</version>
</parent>

<dependencies>
<!-- 不指定版本，由parent统一管理 -->
<dependency>
  <groupId>org.projectlombok</groupId>
  <artifactId>lombok</artifactId>
</dependency>

<dependency>
  <groupId>com.baomidou</groupId>
  <artifactId>mybatis-plus-boot-starter</artifactId>
</dependency>
</dependencies>
```

### 扩展模块POM规范

**udp-extension** (继承parent + 独立第三方依赖管理)

```xml
<parent>
  <groupId>com.udp</groupId>
  <artifactId>udp-framework-parent</artifactId>
  <version>xxxx</version>
</parent>

<properties>
<!-- 第三方平台特有依赖版本 -->
<flowable.version>7.1.0</flowable.version>
<aviator.version>5.3.1</aviator.version>
<alibaba.cloud.version>2023.0.1.0</alibaba.cloud.version>
</properties>

<dependencyManagement>
<dependencies>
  <!-- 扩展模块独立管理的第三方依赖 -->
  <dependency>
    <groupId>org.flowable</groupId>
    <artifactId>flowable-spring-boot-starter-actuator</artifactId>
    <version>${flowable.version}</version>
  </dependency>

  <dependency>
    <groupId>com.alibaba.cloud</groupId>
    <artifactId>spring-cloud-alibaba-dependencies</artifactId>
    <version>${alibaba.cloud.version}</version>
    <type>pom</type>
    <scope>import</scope>
  </dependency>
</dependencies>
</dependencyManagement>
```

### 依赖管理规则

1. ✅ 核心依赖在 `udp-framework-parent` 中统一管理
2. ✅ 业务模块不直接指定版本号
3. ✅ 第三方应用，特殊依赖在 `udp-extension` 中独立管理
4. ❌ 禁止在业务模块POM中硬编码版本号

---

## 💻 编码规范

### 注解规范

#### 类级别注解

```java
// Controller
@RestController
@RequestMapping("api/xxx")

// Service实现
@Slf4j
@Service("xxxService")

// 实体类
@Data
@TableName("udp_xxx")

// Request/Response类
@Data

// FeignClient
@FeignClient(name = "udp-xxx-service")
```

#### 方法级别注解

```java
// Controller方法
@PostMapping("/create")
@Override  // 实现FeignClient接口时

// 事务注解
@Transactional(rollbackFor = Exception.class)

// 验证注解
@Valid
```

#### 字段级别注解

```java
// 实体类字段
@TableId(value = "id", type = IdType.ASSIGN_ID)
@TableField(value = "field_name")
@TableLogic(value = "0", delval = "1")  // 逻辑删除

// 请求类验证
@NotBlank(message = "字段不能为空")
@Size(max = 100, message = "长度不能超过100个字符")
@Min(value = 0, message = "值必须大于等于0")
@Max(value = 1, message = "值必须小于等于1")
```

### 依赖注入规范

```java
// 统一使用@Resource注解
@Resource
private XxxService xxxService;

@Resource
private XxxMapper xxxMapper;
```

### 常量定义规范

```java
// 服务实现类中定义操作类型常量
private static final String LOG_CREATE = "创建";
private static final String LOG_UPDATE = "更新";
private static final String LOG_DELETE = "删除";
private static final String LOG_BATCH_DELETE = "批量删除";
private static final String LOG_QUERY = "查询";
private static final String LOG_PAGE = "分页查询";
```

### 方法结构规范

#### Controller方法结构

```java
@PostMapping("/create")
@Override
public Result<Long> createXxx(@Valid @RequestBody XxxCreateRequest request) {
  return xxxService.createXxx(request);
}
```

#### Service方法结构

```java
@Override
@Transactional(rollbackFor = Exception.class)
public Result<Long> createXxx(XxxCreateRequest request) {
  try {
    // 1. 参数验证
    // 2. 业务逻辑处理
    // 3. 数据库操作
    // 4. 日志记录
    // 5. 返回结果
    return Result.success(id);
  } catch (Exception e) {
    log.error("操作失败", e);
    // 异常返回结果 需要在ErrorCode枚举中定义错误类型
    return Result.error(ErrorCode.XXXXXX);
  }
}
```

### 通用工具方法规范

#### 业务编程
**对于开发，考虑租户/用户信息不存在的场景**，增加防御式编程：
```java
/** 默认租户ID（当租户信息不存在时使用） */
private static final String DEFAULT_TENANT_ID = "0";
/** 默认用户ID（当用户信息不存在时使用） */
private static final String DEFAULT_USER_ID = "0";

/**
 * 获取当前租户ID
 * 优先从AccountCache获取，如果不存在则返回默认租户ID
 * @return 租户ID字符串，如果获取失败返回默认值"0"
 */
private String getCurrentTenantId() {
    try {
        if (AccountCache.getCurrentAccount() != null
            && AccountCache.getCurrentAccount().getTenantId() != null) {
            return AccountCache.getCurrentAccount().getTenantId().toString();
        }
    } catch (Exception e) {
        UdpLogger.warn(MODEL_NAME, "获取当前租户ID失败，使用默认租户ID", "异常信息=" + e.getMessage());
    }
    return DEFAULT_TENANT_ID;
}

/**
 * 获取当前用户ID
 * 优先从AccountCache获取，如果不存在则返回默认用户ID
 * @return 用户ID字符串，如果获取失败返回默认值"0"
 */
private String getCurrentUserId() {
    try {
        if (AccountCache.getCurrentAccount() != null
            && AccountCache.getCurrentAccount().getAccountId() != null) {
            return AccountCache.getCurrentAccount().getAccountId().toString();
        }
    } catch (Exception e) {
        UdpLogger.warn(MODEL_NAME, "获取当前用户ID失败，使用默认用户ID", "异常信息=" + e.getMessage());
    }
    return DEFAULT_USER_ID;
}
```

**关键规则**:
- ✅ 开发必须使用防御式编程（try-catch + 默认值）
- ✅ 租户隔离条件根据是否为默认租户动态添加
- ✅ 所有查询都应使用 `buildBaseQueryWrapper()` 确保租户隔离
- ❌ 不要直接调用 `AccountCache` 而不做异常处理

### 数据访问规范（加强执行力）

- ❌ **禁止一切手写 SQL**
- ❌ **禁止注解**: `@Select/@Update/@Delete/@Insert`
- ✅ **仅允许**: `BaseMapper`、`LambdaQueryWrapper`、`LambdaUpdateWrapper`
- ❌ **禁止数据库存储过程**

---

## 🗄️ 数据库规范

### 表命名

- **统一前缀**: `udp_`
- **业务表**: `udp_{业务模块}_{表名}`
- **示例**: `udp_sms_log`、`udp_sms_channel`

### 字段规范

#### 公共字段（每个表必须包含）

```sql
-- 主键
`id` bigint NOT NULL COMMENT '主键ID',

-- 审计字段
`create_user` bigint DEFAULT NULL COMMENT '创建者',
`create_time` datetime DEFAULT NULL COMMENT '创建时间',
`update_user` bigint DEFAULT NULL COMMENT '更新者',
`update_time` datetime DEFAULT NULL COMMENT '更新时间',

-- 逻辑删除
`del_flag` tinyint DEFAULT '0' COMMENT '删除标识(0-正常,1-删除)',

-- 租户隔离
`tenant_id` bigint NOT NULL COMMENT '租户ID',

-- 排序字段(可选)
`record_sort` int DEFAULT '0' COMMENT '记录排序'
```

### 实体类字段映射

```java
@TableId(value = "id", type = IdType.ASSIGN_ID)
private Long id;

@TableField(value = "create_user", fill = FieldFill.INSERT)
private Long createUser;

@TableField(value = "create_time", fill = FieldFill.INSERT)
private LocalDateTime createTime;

@TableField(value = "update_user", fill = FieldFill.INSERT_UPDATE)
private Long updateUser;

@TableField(value = "update_time", fill = FieldFill.INSERT_UPDATE)
private LocalDateTime updateTime;

@TableField(value = "del_flag")
@TableLogic(value = "0", delval = "1")
private Integer delFlag;

@TableField(value = "tenant_id", fill = FieldFill.INSERT)
private Long tenantId;
```

---

## ⚠️ 异常处理规范

### 统一使用UdpRuntimeException

```java
// 不要创建自定义异常类，统一使用现有的UdpRuntimeException
throw new UdpRuntimeException(ErrorCode.BUSINESS_ERROR);
```

### 异常处理位置

- 尽量在底层处理异常，不向上抛出
- **Service层捕获异常并转换为Result对象**
- **Controller层不处理异常，直接返回Service结果**

### 业务逻辑验证

```java
// 在Service层进行业务验证
if (!StringUtils.hasText(request.getField())) {
  return Result.error(ErrorCode.PARAM_ERROR.getCode(), "参数不能为空");
}

// 检查重复性
if (existCount > 0) {
  return Result.error(ErrorCode.DATA_EXISTS);
}
```

---

## 📝 日志规范

### 日志级别使用

```java
// 成功操作记录
UdpLogger.info("短信管理", "短信发送成功 - mobile: {}, cost: {}ms", mobile, cost);

// 警告信息
UdpLogger.warn("短信管理", "手机号格式错误 - mobile: {}", mobile);

// 异常信息
UdpLogger.error("短信管理", "短信发送异常 - mobile: {}", e, mobile);

// 性能日志 - 记录慢操作
UdpLogger.performance("用户管理", "createUser", cost);

// 复杂场景
UdpLogger.module("用户管理").action("创建用户").param("username", "zhangsan").result("userId", 123).success();

// 审计日志
UdpLogger.audit("用户管理").action("创建用户").param("username", "zhangsan").result("userId", 123).log();
```

### 日志格式

```java
UdpLogger.info("短信管理", "短信发送成功 - mobile: {}, cost: {}ms", mobile, cost);
```

**关键要点**:
- ✅ 模块名称使用中文
- ✅ 参数必须使用 `key=value` 格式拼接
- ❌ 不支持 `{}` 占位符（除UdpLogger提供的方法外）

---

## 🔍 分页查询规范

### 分页查询方法结构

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

    // 3. 构建查询条件
    LambdaQueryWrapper<XxxDO> queryWrapper = buildBaseQueryWrapper()
            .orderByDesc(XxxDO::getCreateTime);

    // 4. 添加动态查询条件
    if (request.getModel() != null) {
      // 具体查询条件
    }

    // 5. 执行查询
    Page<XxxDO> pageResult = xxxMapper.selectPage(page, queryWrapper);

    // 6. 数据转换
    List<XxxResponse> responseList = pageResult.getRecords().stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());

    // 7. 构建返回结果（必须包含4个字段）
    PageResult<XxxResponse> result = new PageResult<>();
    result.setRecords(responseList);
    result.setTotal(pageResult.getTotal());
    result.setCurrent(pageResult.getCurrent());
    result.setSize(pageResult.getSize());

    UdpLogger.info(MODEL_NAME, "分页查询成功",
            "当前页=" + pageResult.getCurrent(), "每页大小=" + pageResult.getSize(), "总数=" + pageResult.getTotal());
    return Result.success(result);
  } catch (Exception e) {
    log.error("分页查询失败", e);
    return Result.error(ErrorCode.SYSTEM_ERROR.getCode(), "分页查询失败");
  }
}
```

---

## ✅ 参数验证规范

### 验证注解使用

```java
@Data
public class XxxCreateRequest {
  @NotBlank(message = "字段不能为空")
  @Size(max = 100, message = "长度不能超过100个字符")
  private String field;

  @Min(value = 0, message = "值必须大于等于0")
  @Max(value = 1, message = "值必须小于等于1")
  private Integer status;
}
```

---

## 🏗️ Service实现最佳实践

### 常量定义规范

每个Service实现类应定义以下常量：

```java
@Service("xxxService")
public class XxxServiceImpl implements XxxService {
    /** 日志操作类型 */
    private static final String LOG_CREATE = "创建";
    private static final String LOG_UPDATE = "更新";
    private static final String LOG_DELETE = "删除";
    private static final String LOG_QUERY = "查询";
    private static final String LOG_PAGE = "分页查询";
    private static final String MODEL_NAME = "xxx管理";

    /** 默认租户ID（当租户信息不存在时使用） */
    private static final String DEFAULT_TENANT_ID = "0";
    /** 默认用户ID（当用户信息不存在时使用） */
    private static final String DEFAULT_USER_ID = "0";

    @Resource
    private XxxMapper xxxMapper;
}
```

### 更新操作最佳实践

❌ **错误示例** - 使用selectById + updateById模式：

```java
// 不推荐：查询后再更新，两次数据库操作
SmsBlacklistDO entity = smsBlacklistMapper.selectById(request.getId());
if (entity == null || entity.getDelFlag() == 1) {
    return Result.error(ErrorCode.DATA_NOT_FOUND.getCode(), "记录不存在");
}

BeanUtils.copyProperties(request, entity, "id", "createTime", "createUser", "tenantId");
entity.setUpdateUser(getCurrentUserId());
entity.setUpdateTime(LocalDateTime.now());

smsBlacklistMapper.updateById(entity);
```

✅ **正确示例** - 使用LambdaUpdateWrapper直接更新：

```java
@Override
@Transactional(rollbackFor = Exception.class)
public Result<Boolean> updateXxx(XxxUpdateRequest request) {
    try {
        // 1. 检查记录是否存在（使用selectCount轻量检查）
        LambdaQueryWrapper<XxxDO> queryWrapper = buildBaseQueryWrapper()
                .eq(XxxDO::getId, request.getId());

        if (xxxMapper.selectCount(queryWrapper) <= 0) {
            return Result.error(XxxErrorCode.NOT_EXIST.getCode(),
                    XxxErrorCode.NOT_EXIST.getMessage());
        }

        // 2. 使用 LambdaUpdateWrapper 直接更新（不查询实体，性能更好）
        LambdaUpdateWrapper<XxxDO> updateWrapper = Wrappers.lambdaUpdate(XxxDO.class)
                .eq(XxxDO::getId, request.getId())
                .eq(XxxDO::getDelFlag, 0)
                .eq(XxxDO::getTenantId, Long.valueOf(getCurrentTenantId()))
                .set(XxxDO::getField1, request.getField1())
                .set(XxxDO::getField2, request.getField2())
                .set(XxxDO::getUpdateUser, Long.valueOf(getCurrentUserId()))
                .set(XxxDO::getUpdateTime, LocalDateTime.now());

        // 3. 执行更新并检查结果
        int result = xxxMapper.update(null, updateWrapper);
        if (result <= 0) {
            UdpLogger.warn(MODEL_NAME, LOG_UPDATE + "记录", "数据库更新失败", "返回结果=" + result);
            return Result.error(XxxErrorCode.UPDATE_FAILED.getCode(),
                    XxxErrorCode.UPDATE_FAILED.getMessage());
        }

        UdpLogger.info(MODEL_NAME, LOG_UPDATE + "记录", "id=" + request.getId());
        return Result.success(true);
    } catch (Exception e) {
        UdpLogger.error(MODEL_NAME, LOG_UPDATE + "记录系统异常", e);
        return Result.error(XxxErrorCode.UPDATE_FAILED.getCode(),
                XxxErrorCode.UPDATE_FAILED.getMessage());
    }
}
```

**关键优势**:
- ✅ 减少一次数据库查询（selectCount比selectById更轻量）
- ✅ 避免对象拷贝和字段遗漏问题
- ✅ 原子性更新，线程安全
- ✅ 代码更简洁、性能更好

### 删除操作最佳实践（软删除）

```java
@Override
@Transactional(rollbackFor = Exception.class)
public Result<Boolean> deleteXxx(XxxIdRequest request) {
    try {
        // 1. 检查记录是否存在（使用专用查询方法）
        XxxDO entity = findByIdWithTenant(request.getId());
        if (entity == null) {
            return Result.error(XxxErrorCode.NOT_EXIST.getCode(),
                    XxxErrorCode.NOT_EXIST.getMessage());
        }

        // 2. 软删除操作（仅设置必要字段）
        XxxDO deleteEntity = new XxxDO();
        deleteEntity.setId(request.getId());
        deleteEntity.setDelFlag(1);
        deleteEntity.setUpdateUser(Long.valueOf(getCurrentUserId()));
        deleteEntity.setUpdateTime(LocalDateTime.now());

        // 3. 执行更新并检查结果
        int result = xxxMapper.updateById(deleteEntity);
        if (result <= 0) {
            UdpLogger.warn(MODEL_NAME, LOG_DELETE + "记录", "数据库更新失败", "返回结果=" + result);
            return Result.error(XxxErrorCode.DELETE_FAILED.getCode(),
                    XxxErrorCode.DELETE_FAILED.getMessage());
        }

        UdpLogger.info(MODEL_NAME, LOG_DELETE + "记录", "id=" + entity.getId());
        return Result.success(true);
    } catch (Exception e) {
        UdpLogger.error(MODEL_NAME, LOG_DELETE + "记录系统异常", e);
        return Result.error(XxxErrorCode.DELETE_FAILED.getCode(),
                XxxErrorCode.DELETE_FAILED.getMessage());
    }
}
```

### 创建操作最佳实践

```java
@Override
@Transactional(rollbackFor = Exception.class)
public Result<Long> createXxx(XxxCreateRequest request) {
    try {
        XxxDO entity = new XxxDO();
        BeanUtils.copyProperties(request, entity);
        entity.setTenantId(Long.valueOf(getCurrentTenantId()));
        entity.setCreateUser(Long.valueOf(getCurrentUserId()));
        entity.setUpdateUser(getCurrentUserId());
        entity.setCreateTime(LocalDateTime.now());
        entity.setUpdateTime(LocalDateTime.now());
        entity.setDelFlag(0);

        // 执行插入并检查结果
        int result = xxxMapper.insert(entity);
        if (result <= 0) {
            UdpLogger.warn(MODEL_NAME, LOG_CREATE + "记录", "数据库插入失败", "返回结果=" + result);
            return Result.error(XxxErrorCode.CREATE_FAILED.getCode(),
                    XxxErrorCode.CREATE_FAILED.getMessage());
        }

        UdpLogger.info(MODEL_NAME, LOG_CREATE + "记录", "id=" + entity.getId());
        return Result.success(entity.getId());
    } catch (Exception e) {
        UdpLogger.error(MODEL_NAME, LOG_CREATE + "记录系统异常", e);
        return Result.error(XxxErrorCode.CREATE_FAILED.getCode(),
                XxxErrorCode.CREATE_FAILED.getMessage());
    }
}
```

### 查询操作最佳实践

```java
@Override
public Result<XxxResponse> getXxx(XxxIdRequest request) {
    try {
        // 查询数据（使用带租户隔离的查询方法）
        XxxDO entity = findByIdWithTenant(request.getId());
        if (entity == null) {
            return Result.error(XxxErrorCode.NOT_EXIST.getCode(),
                    XxxErrorCode.NOT_EXIST.getMessage());
        }

        // 数据转换
        XxxResponse response = new XxxResponse();
        BeanUtils.copyProperties(entity, response);

        UdpLogger.info(MODEL_NAME, LOG_QUERY + "记录", "id=" + entity.getId());
        return Result.success(response);
    } catch (Exception e) {
        UdpLogger.error(MODEL_NAME, LOG_QUERY + "记录系统异常", e);
        return Result.error(XxxErrorCode.QUERY_FAILED.getCode(),
                XxxErrorCode.QUERY_FAILED.getMessage());
    }
}
```

### 数据库操作结果检查

**所有数据库写操作（insert/update/delete）必须检查返回值**：

```java
// ✅ 正确：检查操作结果
int result = xxxMapper.insert(entity);
if (result <= 0) {
    UdpLogger.warn(MODEL_NAME, "操作失败", "数据库返回结果=" + result);
    return Result.error(ErrorCode.OPERATION_FAILED.getCode(), ErrorCode.OPERATION_FAILED.getMessage());
}

// ❌ 错误：不检查结果就认为成功
xxxMapper.insert(entity);
return Result.success(entity.getId());
```

### 日志记录规范

每个CRUD操作都应有完整的日志记录：

```java
// 成功日志（info级别）
UdpLogger.info(MODEL_NAME, LOG_CREATE + "记录", "id=" + entity.getId());

// 警告日志（warn级别） - 数据库操作失败
UdpLogger.warn(MODEL_NAME, LOG_UPDATE + "记录", "数据库更新失败", "返回结果=" + result);

// 错误日志（error级别） - 系统异常
UdpLogger.error(MODEL_NAME, LOG_DELETE + "记录系统异常", e);
```

### Service实现检查清单

✅ **必须遵守的规范**:

1. **常量定义**: 定义LOG_*和MODEL_NAME常量
2. **防御式编程**: getCurrentTenantId/UserId使用try-catch
3. **使用LambdaUpdateWrapper**: 更新操作不要用selectById+updateById
4. **检查数据库操作结果**: 所有insert/update/delete检查返回值
5. **使用错误码枚举**: 不使用硬编码的-1或字符串
6. **完整日志记录**: 每个操作都有info/warn/error日志
8. **参数校验**: 检查request != null
9. **分页完整字段**: PageResult设置records/total/current/size四个字段
10. **租户隔离**: 所有查询使用buildBaseQueryWrapper()

---

## 📌 注意事项

1. 所有查询**必须**包含租户条件 `eq(XxxDO::getTenantId, getCurrentTenantId())`
2. 使用逻辑删除，不要物理删除数据
3. Controller层仅做参数校验和调用Service，不包含业务逻辑
4. Service层处理所有业务逻辑和异常，返回Result对象
5. 所有DO对象仅在Mapper和Service层使用，不对外暴露
6. 严格遵守三层架构：API层（接口定义）→ Core层（业务实现）→ Boot层（启动配置）
