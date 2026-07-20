# UDP 核心规范文档

> 基于 UDP Framework v8.0 架构 - 强制条款、架构设计、命名规范
>
> **适用范围**: udp-backend、udp-extension、udp-web 模块开发

---

## 📌 强制条款总览（必须遵守）

### 异常处理
- ✅ **异常模型唯一化**: 仅允许 `UdpRuntimeException(ErrorCode, message)`
- ❌ **禁止自定义业务异常类**: 删除 exception/XxxException.java
- 📍 **异常在Service层就地消化**: 转换为Result返回

### SQL规范
- ❌ **禁止手写SQL**: 禁止 `@Select/@Update/@Delete/@Insert` 注解
- ❌ **禁止在 `XXXXMapper.xml` 中手写SQL**
- ✅ **必须使用 MyBatis-Plus**: `LambdaQueryWrapper/LambdaUpdateWrapper`
- ❌ **禁止数据库存储过程**

### 日志规范
- ❌ **不推荐使用 `@Slf4j` 注解或 `Logger` 对象**
- ❌ **不推荐使用 `log.info()`、`log.warn()`、`log.error()` 等Slf4j方法**
- ✅ **必须使用 `UdpLogger` 统一日志工具类**
- ✅ **模块名称使用中文**: 如"短信管理"、"用户管理"
- ✅ **参数必须使用 `key=value` 格式拼接**: 不支持 `{}` 占位符，（除UdpLogger提供的方法外）

### API契约
- ✅ **正常返回使用 `Result<T>`**
- ✅ **列表返回使用 `PageResult<T>`**
- ✅ **错误码统一 `ErrorCode` 枚举**

### 安全基线
- 🔒 **所有查询必须带租户条件**
- ✔️ **前后端参数必须校验**

---

## 🏗️ 项目架构与模块

### 整体架构目录说明

```
udp-foundation/
├── udp-backend/                    # ⚙️ 基础框架功能（框架核心，不可变）
│   ├── udp-framework-pom/         # Maven依赖管理
│   │   ├── udp-framework-parent/  # ★ 核心顶层依赖管理中心
│   │   └── udp-framework-bom/     # 框架内部依赖管理
│   └── udp-framework/             # 框架核心实现
│       ├── udp-framework-admin/   # 管理后台模块
│       │   ├── udp-framework-admin-api/    # API接口层
│       │   ├── udp-framework-admin-core/   # 核心业务层
│       │   └── udp-framework-admin-boot/   # 应用启动层
│       └── udp-framework-kernel/  # 框架内核，通用模块
│           ├── udp-framework-kernel-common/ # 通用工具类
│           ├── udp-framework-kernel-cache/ # 缓存模块
│           └── udp-framework-kernel-file/  # 文件模块
├── udp-framework-plugin/           # 🔌 插件开发（可插拔的技术增强功能）
│   ├── udp-framework-plugin-cache/         # 缓存插件
│   ├── udp-framework-plugin-captcha/       # 验证码插件
│   ├── udp-framework-plugin-codeassembly/  # 代码仓库插件
│   ├── udp-framework-plugin-codegen/       # 代码生成插件
│   ├── udp-framework-plugin-document/      # 文档上传插件
│   ├── udp-framework-plugin-flow/          # 工作流插件
│   ├── udp-framework-plugin-form/          # 表单插件
│   ├── udp-framework-plugin-httpexchange/  # http客户端插件
│   ├── udp-framework-plugin-log/           # 日志插件
│   ├── udp-framework-plugin-mail/          # 邮箱插件
│   ├── udp-framework-plugin-scheduler/     # 定时任务插件
│   ├── udp-framework-plugin-sms/           # 短信插件
│   └── ...                                 # 其他插件
├── udp-extension/                  # 🚀 业务服务开发目录（业务应用，可扩展）
│   ├── udp-extension-flow/        # 工作流业务服务（api/core/boot三层）
│   ├── udp-extension-microdemo/   # 微服务示例（api/core/boot三层）
│   ├── udp-extension-singledemo/  # 单体服务示例（api/core两层）
│   └── {your-service}/            # 👈 新增业务服务/微服务在此开发
├── udp-microservices/             # 🌐 微服务相关模块
│   ├── udp-microservices-admin/   # 管理后台微服务
│   └── udp-microservices-gateway/ # 网关服务
├── udp-web/                       # 💻 前端应用
│   ├── apps/                      # 前端工程集合
│   │   ├── admin/                 # 管理后台前端
│   │   ├── file-manager/          # 文件管理前端
│   │   ├── mobile/                # 移动端前端
│   │   ├── wflow/                 # 工作流前端
│   │   └── ...                    # 其他前端应用
│   └── packages/                  # 前端公共包
└── udp-mobile-flutter-native/     # 📱 移动端Flutter应用
└── udp-mobile-wx-native/          # 📱 小程序应用
```

**架构说明**:
- **udp-backend**: 提供基础框架能力（权限、租户、日志、缓存等），作为所有业务服务的基础
  - **udp-framework-admin**: 管理后台核心模块，采用api/core/boot三层架构
  - **udp-framework-kernel**: 框架内核，提供通用工具类和基础能力
- **udp-framework-plugin**: 插件系统，位于根目录下，提供可插拔的技术增强功能（如短信、日志、工作流等），详见《4、必读-UDP插件开发规范文档.md》
- **udp-extension**: 所有业务服务和微服务的开发目录，每个业务独立成模块
  - 微服务模式：包含api/core/boot三层（如udp-extension-flow、udp-extension-microdemo）
  - 单体服务模式：只包含api/core两层（如udp-extension-singledemo）
- **udp-microservices**: 微服务相关的基础设施模块
- **udp-web**: 前端应用，采用Monorepo管理多个应用
- **udp-mobile-flutter-native**: 移动端Flutter应用

### udp-framework-admin 模块结构

```
udp-framework-admin/
├── udp-framework-admin-api/       # 🔌 API接口层
│   └── src/main/java/com/hx/udp/{domain}/
│       ├── feign/                 # FeignClient接口定义
│       │   └── XxxFeignClient.java
│       └── model/                 # DTO数据传输对象
│           ├── XxxCreateRequest.java
│           ├── XxxUpdateRequest.java
│           ├── XxxQueryRequest.java
│           └── XxxResponse.java
├── udp-framework-admin-core/      # 💼 核心业务层
│   └── src/main/java/com/hx/udp/{domain}/
│       ├── controller/            # 控制器层
│       │   └── XxxController.java
│       ├── service/               # 服务层
│       │   ├── XxxService.java
│       │   └── impl/
│       │       └── XxxServiceImpl.java
│       ├── mapper/                # 数据访问层
│       │   ├── XxxMapper.java
│       │   └── entity/
│       │       └── XxxDO.java
│       └── enums/                 # 枚举类
│           └── XxxEnum.java
└── udp-framework-admin-boot/      # 🚀 应用启动层
    └── src/main/java/com/hx/udp/
        └── PlatformApplication.java
```

### udp-extension 业务服务开发目录

**定位说明**:
- udp-extension 是所有业务服务和微服务的开发目录
- 所有新增业务功能、第三方平台集成都在此目录下开发
- 每个业务服务可以独立管理第三方依赖，与核心框架解耦

```
udp-extension/
├── pom.xml                        # 继承parent + 独立第三方依赖管理
├── udp-extension-flow/           # 🔄 工作流业务服务（微服务模式）
│   ├── udp-extension-flow-api/   # API接口层
│   ├── udp-extension-flow-core/  # 核心业务层
│   └── udp-extension-flow-boot/  # 应用启动层
├── udp-extension-microdemo/      # 微服务示例（api/core/boot三层）
│   ├── udp-extension-microdemo-api/
│   ├── udp-extension-microdemo-core/
│   └── udp-extension-microdemo-boot/
├── udp-extension-singledemo/     # 单体服务示例（api/core两层）
│   ├── udp-extension-singledemo-api/
│   └── udp-extension-singledemo-core/
└── {your-service}/                # 👈 新增业务服务/微服务在此开发（可自定义）
    ├── pom.xml                    # 继承parent + 业务特有依赖
    ├── {your-service}-api/        # API接口层
    ├── {your-service}-core/       # 核心业务层
    └── {your-service}-boot/       # 应用启动层（微服务模式需要）
```

**新增业务服务步骤**:

1. 在 `udp-extension` 目录下创建新的业务服务模块
2. 根据部署模式选择架构：
   - **微服务模式**：参考 `udp-extension-flow` 或 `udp-extension-microdemo` 的三层架构（api/core/boot）
   - **单体服务模式**：参考 `udp-extension-singledemo` 的两层架构（api/core），集成到admin-boot中
3. 在模块的 pom.xml 中继承 `udp-framework-parent`
4. 如需特殊依赖，在模块 pom.xml 的 `<dependencyManagement>` 中独立管理
5. 遵循统一编码规范进行开发

### 依赖关系

```
udp-framework-admin-boot (启动层)
    ↓ 依赖
udp-framework-admin-core (业务层)
    ↓ 依赖
udp-framework-admin-api (接口层)
    ↓ 继承
udp-framework-parent (依赖管理)
```

### udp-web 前端结构

```
udp-web/apps/admin/src/
├── api/{业务模块}/
│   ├── index.ts                  # API方法
│   └── types.ts                  # TypeScript类型定义
├── views/sys/{业务模块}/
│   ├── index.vue                 # 主页面
│   └── components/               # 组件目录
│       ├── xxx-form.vue         # 表单组件
│       ├── xxx-detail.vue       # 详情组件
│       └── xxx-dialog.vue       # 弹窗组件
└── components/                   # 全局组件
```

---

## 🏷️ 命名规范

### 后端包命名

- **业务模块名**: `com.hx.udp.{业务域}`，如：`com.hx.udp.sms`
- 采用小写字母，多个单词用点分隔

### 前端文件命名

- **页面文件**: kebab-case，如：`sms-log`、`sms-template`
- **组件文件**: kebab-case，如：`sms-log-detail.vue`、`sms-template-form.vue`
- **API文件**: camelCase，如：`getSmsLogList`、`createSmsTemplate`
- **类型文件**: PascalCase，如：`SmsLog`、`SmsTemplate`

### 后端类命名

#### API模块类命名

- **Request对象**:
  - 创建：`XxxCreateRequest`
  - 更新：`XxxUpdateRequest`
  - 查询：`XxxQueryRequest`
  - ID查询：`XxxIdRequest`
- **Response对象**: `XxxResponse`
- **FeignClient接口**: `XxxFeignClient`

#### Core模块类命名

- **Controller**: `XxxController`
- **Service接口**: `XxxService`
- **Service实现**: `XxxServiceImpl`
- **Mapper接口**: `XxxMapper`
- **实体对象**: `XxxDO`
- **客户端接口**: `XxxClient`
- **客户端实现**: `XxxClientImpl`
- **传输对象**: `XxxDTO`、`XxxRespDTO`

### 前端TypeScript类型命名

#### 接口类型

```typescript
// 查询参数类型
export interface XxxQueryParams {
  field?: string;
}

// 创建参数类型
export interface XxxCreateParams {
  field: string;
}

// 实体类型
export interface Xxx {
  id: string;
  field: string;
}

// ID请求类型
export interface XxxIdRequest {
  id: string;
  ids?: string[];
}
```

#### API方法命名

```typescript
// CRUD操作
export const createXxx = (params: XxxCreateParams): Promise<string> => {};
export const updateXxx = (params: Xxx): Promise<boolean> => {};
export const deleteXxx = (ids: string[]): Promise<boolean> => {};
export const getXxx = (id: string): Promise<Xxx> => {};
export const getXxxList = (params: XxxQueryParams): Promise<PageResult<Xxx>> => {};
```

### 后端方法命名

#### Controller方法

- 创建：`createXxx`
- 更新：`updateXxx`
- 删除：`deleteXxx`
- 批量删除：`deleteXxxList`
- 查询单个：`getXxx`
- 分页查询：`page`

#### Service方法

- 创建：`createXxx`，返回类型：`Result<Long>`（返回ID）
- 更新：`updateXxx`，返回类型：`Result<Boolean>`
- 删除：`deleteXxx`，返回类型：`Result<Boolean>`
- 批量删除：`deleteXxxList`，返回类型：`Result<Boolean>`
- 查询单个：`getXxx`，返回类型：`Result<XxxResponse>`
- 分页查询：`page`，返回类型：`Result<PageResult<XxxResponse>>`

#### 错误码日志规范

- **错误码命名**: `DOMAIN_[SUB]_[DETAIL]`，如 `SMS_CHANNEL_NOT_FOUND`，对外返回 `ERR_SMS_CHANNEL_NOT_FOUND`
- **日志 action 命名**: `create_xxx` / `update_xxx` / `page_xxx` 等下划线风格

---

## 📝 注意事项

1. 严格按照此规范进行开发，确保前后端代码风格统一
2. 新增功能时，参考现有模块的实现方式
3. 遇到特殊情况需要偏离规范时，必须在代码中添加说明注释
4. 定期code review，确保规范执行到位
5. 前后端协作时，确保API接口设计符合统一规范
