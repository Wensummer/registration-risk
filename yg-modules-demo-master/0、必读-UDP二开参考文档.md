# UDP 二次开发规范文档

> 基于 UDP Framework v8.0 架构 - 业务扩展开发指南
>
> **适用范围**: udp-extension 业务扩展模块开发

---

## 📖 概述

UDP Framework 支持两种业务扩展模式，满足不同的业务场景需求：

| 模式 | 部署方式 | 适用场景 | 技术复杂度 |
|------|---------|---------|-----------|
| **模式一：单体服务扩展** | Jar包集成到admin-boot | 中小型业务模块、需要共享主系统资源 | 简单 |
| **模式二：微服务扩展** | 独立部署的微服务 | 大型业务模块、需要独立扩缩容 | 中等 |

---

## 🎯 模式选择指南

### 何时选择模式一（单体服务扩展）

✅ **推荐场景**：
- 业务模块规模较小（< 10个表）
- 需要频繁调用主系统的用户、权限、组织等数据
- 希望共享主系统的数据源、事务管理
- 团队对微服务不熟悉，希望快速开发
- 不需要独立扩缩容

❌ **不推荐场景**：
- 业务模块需要独立部署和发布
- 需要使用不同的数据库类型
- 需要独立的扩缩容能力

### 何时选择模式二（微服务扩展）

✅ **推荐场景**：
- 业务模块规模较大，功能复杂
- 需要独立部署、发布和扩缩容
- 需要使用独立的数据库或其他中间件
- 与主系统交互较少
- 团队具备微服务开发能力

❌ **不推荐场景**：
- 业务模块规模很小
- 需要频繁调用主系统接口（会产生大量网络开销）
- 团队缺乏微服务运维经验

---

## 🔧 模式一：单体服务扩展（Jar包集成）

### 架构原理

```
┌─────────────────────────────────────────────┐
│         udp-framework-admin-boot            │
│                                             │
│  ┌──────────────┐    ┌──────────────┐     │
│  │  admin-core  │    │extension-core│     │  ← 同一个Spring容器
│  │              │    │              │     │
│  │  User        │←──→│  YourModule  │     │  ← 共享数据源
│  │  Permission  │    │              │     │
│  └──────────────┘    └──────────────┘     │
│                                             │
│  Spring扫描包: com.hx.udp.**               │
│  Mapper扫描包: com.hx.udp.**.mapper        │
└─────────────────────────────────────────────┘
```

**核心机制**：
1. extension模块打包成jar
2. admin-boot在pom.xml中依赖该jar
3. 利用Spring Boot的包扫描机制，自动加载extension中的Bean
4. 共享同一个数据源、事务管理器、Spring容器

### 开发步骤

#### 步骤1：创建模块目录结构

在 `udp-extension/` 下创建业务模块（参考 `udp-extension-singledemo` 示例）：

```
udp-extension/
└── udp-extension-{模块名}/
    ├── pom.xml                           # 父POM
    ├── udp-extension-{模块名}-api/       # API接口层
    │   ├── pom.xml
    │   └── src/main/java/com/hx/udp/{模块名}/
    │       ├── feign/                    # Feign接口（可选）
    │       └── model/                    # DTO对象
    │           ├── XxxCreateRequest.java
    │           ├── XxxUpdateRequest.java
    │           ├── XxxQueryRequest.java
    │           └── XxxResponse.java
    └── udp-extension-{模块名}-core/      # 核心业务层
        ├── pom.xml
        └── src/main/java/com/hx/udp/{模块名}/
            ├── controller/               # 控制器
            ├── service/                  # 服务层
            │   ├── XxxService.java
            │   └── impl/
            │       └── XxxServiceImpl.java
            ├── mapper/                   # Mapper接口
            │   ├── XxxMapper.java
            │   └── entity/
            │       └── XxxDO.java
            └── enums/                    # 枚举类
```

**参考示例**:
- 单体服务模式：参考 `udp-extension-singledemo`（只有api/core两层）
- 微服务模式：参考 `udp-extension-microdemo` 或 `udp-extension-flow`（包含api/core/boot三层）

**⚠️ 关键点**：
- ❌ **不需要创建boot层**（使用admin-boot统一启动）
- ✅ **包路径必须以 `com.hx.udp` 开头**，才能被扫描到
- ✅ 模块名使用小写，多个单词用短横线分隔

#### 步骤2：配置父POM

**udp-extension-{模块名}/pom.xml**：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         http://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>

  <!-- 继承顶层parent -->
  <parent>
    <groupId>com.udp</groupId>
    <artifactId>udp-framework-parent</artifactId>
    <version>xxxx</version>
    <relativePath>../../udp-backend/udp-framework-pom/udp-framework-parent/pom.xml</relativePath>
  </parent>

  <artifactId>udp-extension-{模块名}</artifactId>
  <packaging>pom</packaging>

  <modules>
    <module>udp-extension-{模块名}-api</module>
    <module>udp-extension-{模块名}-core</module>
  </modules>
</project>
```

#### 步骤3：配置API模块POM

**udp-extension-{模块名}-api/pom.xml**：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         http://maven.apache.org/xsd/maven-4.0.0.xsd">
  <parent>
    <artifactId>udp-extension-{模块名}</artifactId>
    <groupId>com.udp</groupId>
    <version>xxxx</version>
  </parent>
  <modelVersion>4.0.0</modelVersion>

  <artifactId>udp-extension-{模块名}-api</artifactId>

  <dependencies>
    <!-- 基础依赖 -->
    <dependency>
      <groupId>com.udp</groupId>
      <artifactId>udp-framework-kernel-common</artifactId>
    </dependency>

    <dependency>
      <groupId>org.projectlombok</groupId>
      <artifactId>lombok</artifactId>
    </dependency>
  </dependencies>
</project>
```

#### 步骤4：配置Core模块POM

**udp-extension-{模块名}-core/pom.xml**：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         http://maven.apache.org/xsd/maven-4.0.0.xsd">
  <parent>
    <artifactId>udp-extension-{模块名}</artifactId>
    <groupId>com.udp</groupId>
    <version>xxxx</version>
  </parent>
  <modelVersion>4.0.0</modelVersion>

  <artifactId>udp-extension-{模块名}-core</artifactId>

  <dependencies>
    <!-- 依赖本模块的API -->
    <dependency>
      <groupId>com.udp</groupId>
      <artifactId>udp-extension-{模块名}-api</artifactId>
    </dependency>

    <!-- 依赖admin-api，可以调用admin的接口 -->
    <dependency>
      <groupId>com.udp</groupId>
      <artifactId>udp-framework-admin-api</artifactId>
    </dependency>

    <!-- MyBatis-Plus -->
    <dependency>
      <groupId>com.baomidou</groupId>
      <artifactId>mybatis-plus-boot-starter</artifactId>
    </dependency>

    <!-- Spring Web -->
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>

    <dependency>
      <groupId>org.projectlombok</groupId>
      <artifactId>lombok</artifactId>
    </dependency>
  </dependencies>
</project>
```

#### 步骤5：在admin-boot中添加依赖

编辑 `udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-boot/pom.xml`（或使用相对路径 `../../udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-boot/pom.xml`）：

```xml
<dependencies>
  <!-- 现有依赖... -->

  <!-- 添加你的扩展模块 -->
  <dependency>
    <groupId>com.udp</groupId>
    <artifactId>udp-extension-{模块名}-core</artifactId>
  </dependency>
</dependencies>
```

#### 步骤6：开发业务代码

按照标准的三层架构开发：

**Controller示例**：

```java
package com.hx.udp.{模块名}.controller;

import com.hx.udp.{模块名}.model.*;
import com.hx.udp.{模块名}.service.XxxService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;
import javax.annotation.Resource;

@Slf4j
@RestController
@RequestMapping("/api/{模块名}/xxx")
public class XxxController {

    @Resource
    private XxxService xxxService;

    @PostMapping("/create")
    public Result<Long> create(@Valid @RequestBody XxxCreateRequest request) {
        return xxxService.createXxx(request);
    }

    @PostMapping("/page")
    public Result<PageResult<XxxResponse>> page(@RequestBody PageParam<XxxQueryRequest> request) {
        return xxxService.page(request);
    }
}
```

**Service示例**：

```java
package com.hx.udp.{模块名}.service.impl;

import com.hx.udp.{模块名}.mapper.XxxMapper;
import com.hx.udp.{模块名}.mapper.entity.XxxDO;
import com.hx.udp.{模块名}.model.*;
import com.hx.udp.{模块名}.service.XxxService;
import com.hx.udp.kernel.common.cache.AccountCache;  // ← 使用主系统的用户缓存
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import javax.annotation.Resource;

@Service("xxxService")
public class XxxServiceImpl implements XxxService {

    @Resource
    private XxxMapper xxxMapper;

    /** 默认租户ID（当租户信息不存在时使用） */
    private static final String DEFAULT_TENANT_ID = "0";
    /** 默认用户ID（当用户信息不存在时使用） */
    private static final String DEFAULT_USER_ID = "0";

    /**
     * 获取当前租户ID（共享主系统的用户数据）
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

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Result<Long> createXxx(XxxCreateRequest request) {
        try {
            XxxDO entity = new XxxDO();
            entity.setField(request.getField());
            entity.setTenantId(Long.valueOf(getCurrentTenantId()));    // ← 使用主系统的租户ID
            entity.setCreateUser(Long.valueOf(getCurrentUserId()));    // ← 使用主系统的用户ID

            xxxMapper.insert(entity);

            return Result.success(entity.getId());
        } catch (Exception e) {
            log.error("创建失败", e);
            return Result.error(ErrorCode.SYSTEM_ERROR);
        }
    }
}
```

#### 步骤7：创建数据库表

在admin-boot的数据库中创建表（**必须包含租户字段**）：

```sql
CREATE TABLE `udp_{模块名}_xxx` (
  `id` bigint NOT NULL COMMENT '主键ID',
  `field` varchar(100) DEFAULT NULL COMMENT '字段',
  `status` tinyint DEFAULT '1' COMMENT '状态(0-禁用,1-启用)',

  -- 必须字段
  `create_user` bigint DEFAULT NULL COMMENT '创建者',
  `create_time` datetime DEFAULT NULL COMMENT '创建时间',
  `update_user` bigint DEFAULT NULL COMMENT '更新者',
  `update_time` datetime DEFAULT NULL COMMENT '更新时间',
  `del_flag` tinyint DEFAULT '0' COMMENT '删除标识(0-正常,1-删除)',
  `tenant_id` bigint NOT NULL COMMENT '租户ID',
  `record_sort` int DEFAULT '0' COMMENT '记录排序',

  PRIMARY KEY (`id`),
  KEY `idx_tenant_id` (`tenant_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='XXX表';
```

#### 步骤8：编译打包

```bash
# 1. 编译extension模块
cd udp-extension/udp-extension-{模块名}
mvn clean install -DskipTests

# 2. 编译admin-boot
cd ../../../udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-boot
mvn clean package -DskipTests

# 3. 运行
java -jar target/udp-framework-admin-boot-8.1.0.jar
```

### 共享主系统资源

#### 1. 共享用户数据

```java
import com.hx.udp.kernel.common.cache.AccountCache;
import com.hx.udp.kernel.common.model.Account;

// 获取当前登录用户
Account account = AccountCache.getCurrentAccount();
Long userId = account.getAccountId();
Long tenantId = account.getTenantId();
String username = account.getUsername();
```

#### 2. 调用主系统Service

```java
import com.hx.udp.system.service.UserService;  // admin的Service
import javax.annotation.Resource;

@Service
public class YourServiceImpl {

    // 直接注入admin的Service
    @Resource
    private UserService userService;

    public void yourMethod() {
        // 调用admin的方法
        Result<UserResponse> user = userService.getUserById(userId);
    }
}
```

#### 3. 共享数据源和事务

```java
// 事务会自动回滚到同一个数据源
@Override
@Transactional(rollbackFor = Exception.class)
public Result<Void> yourMethod() {
    // 操作extension的表
    xxxMapper.insert(entity);

    // 操作admin的表（通过调用admin的service）
    userService.updateUser(request);

    // 如果任何一步失败，所有操作都会回滚
    return Result.success();
}
```

#### 4. 使用Kernel通用工具

```java
import com.hx.udp.kernel.common.utils.UdpLogger;
import com.hx.udp.kernel.common.model.Result;
import com.hx.udp.kernel.common.model.PageResult;
import com.hx.udp.kernel.common.enums.ErrorCode;

// 使用统一日志
UdpLogger.info("模块名", "操作成功 - param=" + param);

// 使用统一返回格式
return Result.success(data);
return Result.error(ErrorCode.BUSINESS_ERROR);
```

### 注意事项

1. ✅ **包路径必须以 `com.hx.udp` 开头**
2. ✅ **所有查询必须带租户条件**，确保多租户隔离
3. ✅ **遵循主系统的编码规范**（日志、异常处理、SQL规范等）
4. ❌ **不要创建boot层**，使用admin-boot统一启动
5. ❌ **不要引入不兼容的依赖版本**，由parent统一管理
6. ✅ **充分利用主系统资源**，避免重复造轮子

---

## 🌐 模式二：微服务扩展

### 架构原理

```
┌──────────────────────┐       HTTP/Feign       ┌──────────────────────┐
│  admin-boot          │◄──────────────────────►│  your-service-boot   │
│                      │                         │                      │
│  ┌────────────┐      │                         │  ┌────────────┐      │
│  │ admin-core │      │                         │  │ your-core  │      │
│  │            │      │                         │  │            │      │
│  │ User       │      │                         │  │ YourModule │      │
│  │ Permission │      │                         │  │            │      │
│  └────────────┘      │                         │  └────────────┘      │
│                      │                         │                      │
│  数据库: db_admin    │                         │  数据库: db_your     │
└──────────────────────┘                         └──────────────────────┘
         ▲                                                ▲
         │                                                │
         └──────────────── 注册中心 ─────────────────────┘
              (Nacos / Consul / Eureka)
```

**核心机制**：
1. 独立的Spring Boot应用
2. 通过OpenFeign调用admin-api接口
3. 独立的数据源和配置
4. 通过注册中心实现服务发现

### 开发步骤

#### 步骤1：创建完整的三层模块结构

参考 `udp-extension-flow` 或 `udp-extension-microdemo` 示例：

```
udp-extension/
└── udp-extension-{模块名}/
    ├── pom.xml
    ├── udp-extension-{模块名}-api/       # API接口层
    ├── udp-extension-{模块名}-core/      # 核心业务层
    └── udp-extension-{模块名}-boot/      # 启动层（微服务必需）
        ├── pom.xml
        └── src/main/
            ├── java/com/hx/udp/{模块名}/
            │   └── {模块名}Application.java  # 主启动类
            └── resources/
                ├── application.yml       # 配置文件
                └── application-dev.yml   # 开发环境配置
```

#### 步骤2：配置Boot模块POM

**udp-extension-{模块名}-boot/pom.xml**：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         http://maven.apache.org/xsd/maven-4.0.0.xsd">
  <parent>
    <artifactId>udp-extension-{模块名}</artifactId>
    <groupId>com.udp</groupId>
    <version>xxxx</version>
  </parent>
  <modelVersion>4.0.0</modelVersion>

  <artifactId>udp-extension-{模块名}-boot</artifactId>

  <dependencies>
    <!-- 依赖本模块的Core -->
    <dependency>
      <groupId>com.udp</groupId>
      <artifactId>udp-extension-{模块名}-core</artifactId>
    </dependency>

    <!-- 引入admin-api，用于Feign调用 -->
    <dependency>
      <groupId>com.udp</groupId>
      <artifactId>udp-framework-admin-api</artifactId>
    </dependency>

    <!-- Spring Cloud OpenFeign -->
    <dependency>
      <groupId>org.springframework.cloud</groupId>
      <artifactId>spring-cloud-starter-openfeign</artifactId>
    </dependency>

    <!-- 服务注册与发现（根据实际使用选择） -->
    <dependency>
      <groupId>com.alibaba.cloud</groupId>
      <artifactId>spring-cloud-starter-alibaba-nacos-discovery</artifactId>
    </dependency>

    <!-- 负载均衡 -->
    <dependency>
      <groupId>org.springframework.cloud</groupId>
      <artifactId>spring-cloud-starter-loadbalancer</artifactId>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
        <configuration>
          <mainClass>com.hx.udp.{模块名}.YourApplication</mainClass>
        </configuration>
      </plugin>
    </plugins>
  </build>
</project>
```

#### 步骤3：创建主启动类

**{模块名}Application.java**（参考 `udp-extension-flow-boot` 或 `udp-extension-microdemo-boot`）：

```java
package com.hx.udp.{模块名};

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.mybatis.spring.annotation.MapperScan;

/**
 * {模块名}微服务启动类
 */
@SpringBootApplication
@EnableFeignClients(basePackages = {
    "com.hx.udp.{模块名}.feign",           // 本模块的Feign接口
    "com.hx.udp.*.feign"                   // admin-api的Feign接口
})
@MapperScan(basePackages = {"com.hx.udp.{模块名}.mapper"})
public class {模块名}Application {

    public static void main(String[] args) {
        SpringApplication.run({模块名}Application.class, args);
    }
}
```

#### 步骤4：配置application.yml

**application.yml**：

```yaml
server:
  port: 8082  # 不同的端口

spring:
  application:
    name: udp-{模块名}-service

  # 独立的数据源
  datasource:
    driver-class-name: com.mysql.cj.jdbc.Driver
    url: jdbc:mysql://localhost:3306/udp_{模块名}?useUnicode=true&characterEncoding=utf8&serverTimezone=Asia/Shanghai
    username: root
    password: your_password

  # 服务注册
  cloud:
    nacos:
      discovery:
        server-addr: localhost:8848
        namespace: dev
        group: UDP_GROUP

# MyBatis-Plus配置
mybatis-plus:
  mapper-locations: classpath*:mapper/**/*.xml
  configuration:
    log-impl: org.apache.ibatis.logging.stdout.StdOutImpl

# Feign配置
feign:
  client:
    config:
      default:
        connectTimeout: 5000
        readTimeout: 10000
```

#### 步骤5：使用Feign调用admin接口

**在Service中调用admin的接口**：

```java
package com.hx.udp.{模块名}.service.impl;

import com.hx.udp.system.feign.UserFeignClient;  // admin-api中的Feign接口
import com.hx.udp.system.model.UserResponse;
import javax.annotation.Resource;
import org.springframework.stereotype.Service;

@Service
public class YourServiceImpl {

    @Resource
    private UserFeignClient userFeignClient;  // 注入admin的Feign客户端

    public void yourMethod() {
        // 通过Feign远程调用admin的接口
        Result<UserResponse> result = userFeignClient.getUserById(userId);

        if (result.isSuccess()) {
            UserResponse user = result.getData();
            // 处理用户数据
        }
    }
}
```

#### 步骤6：传递租户和用户信息

由于是独立服务，需要通过请求头传递租户和用户信息：

**Feign拦截器配置**：

```java
package com.hx.udp.{模块名}.config;

import feign.RequestInterceptor;
import feign.RequestTemplate;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import javax.servlet.http.HttpServletRequest;

@Configuration
public class FeignConfig {

    @Bean
    public RequestInterceptor requestInterceptor() {
        return new RequestInterceptor() {
            @Override
            public void apply(RequestTemplate template) {
                ServletRequestAttributes attributes =
                    (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();

                if (attributes != null) {
                    HttpServletRequest request = attributes.getRequest();

                    // 传递租户ID
                    String tenantId = request.getHeader("X-Tenant-Id");
                    if (tenantId != null) {
                        template.header("X-Tenant-Id", tenantId);
                    }

                    // 传递用户Token
                    String token = request.getHeader("Authorization");
                    if (token != null) {
                        template.header("Authorization", token);
                    }
                }
            }
        };
    }
}
```

#### 步骤7：启动服务

```bash
# 1. 启动注册中心（Nacos）
# 请确保Nacos已经启动

# 2. 启动admin-boot
cd udp-backend/udp-framework/udp-framework-admin/udp-framework-admin-boot
mvn spring-boot:run

# 3. 启动你的微服务
cd udp-extension/udp-extension-{模块名}/udp-extension-{模块名}-boot
mvn spring-boot:run

# 或者参考 udp-extension-flow-boot 的启动方式
```

### 注意事项

1. ✅ **服务注册与发现**：确保注册中心正常运行
2. ✅ **独立数据源**：创建独立的数据库
3. ✅ **配置独立的端口**：避免端口冲突
4. ✅ **Feign超时配置**：根据实际情况调整超时时间
5. ✅ **请求头传递**：租户ID、Token等信息需要手动传递
6. ❌ **避免循环依赖**：微服务之间不要相互调用形成环
7. ✅ **异常处理**：Feign调用失败需要有降级处理

---

## 📊 两种模式对比

| 对比项 | 模式一：单体服务扩展 | 模式二：微服务扩展 |
|-------|-------------------|------------------|
| **部署方式** | 集成到admin-boot | 独立部署 |
| **数据源** | 共享admin数据源 | 独立数据源 |
| **事务管理** | 统一事务管理 | 独立事务，分布式事务更复杂 |
| **调用方式** | 本地方法调用（@Resource） | 远程HTTP调用（@FeignClient） |
| **性能** | 高（无网络开销） | 较低（有网络开销） |
| **扩缩容** | 与主系统一起扩缩容 | 独立扩缩容 |
| **开发复杂度** | 简单 | 中等 |
| **运维复杂度** | 简单 | 较高（需要注册中心、配置中心等） |
| **适用规模** | 中小型模块 | 大型模块 |
| **故障隔离** | 低（会影响主系统） | 高（相互独立） |

---

## 🎯 最佳实践

### 通用最佳实践

1. ✅ **遵循主系统编码规范**：日志、异常、SQL等规范保持一致
2. ✅ **租户隔离**：所有查询必须包含租户条件
3. ✅ **版本管理**：使用Git进行版本控制
4. ✅ **文档先行**：编写模块设计文档和API文档
5. ✅ **充分测试**：单元测试、集成测试、压力测试

### 模式一最佳实践

1. ✅ **利用主系统资源**：充分使用AccountCache、Kernel工具等
2. ✅ **轻量化设计**：避免引入过多额外依赖
3. ✅ **注意包扫描**：确保包路径以`com.hx.udp`开头
4. ✅ **共享事务**：利用统一事务管理，简化业务逻辑

### 模式二最佳实践

1. ✅ **服务治理**：配置熔断、限流、重试策略
2. ✅ **监控告警**：接入APM监控，设置告警规则
3. ✅ **日志追踪**：使用分布式链路追踪（如Skywalking）
4. ✅ **配置中心**：使用Nacos Config统一管理配置
5. ✅ **灰度发布**：重要更新使用灰度发布策略
6. ✅ **降级方案**：Feign调用失败时有降级处理

---

## 🔍 常见问题

### Q1: 模式一中如何访问admin的Service？

**A**: 直接通过@Resource注入即可：

```java
@Resource
private UserService userService;  // admin的Service
```

### Q2: 模式一和模式二可以混用吗？

**A**: 可以。一个系统可以同时有多个扩展模块，部分使用模式一，部分使用模式二。

### Q3: 模式二如何共享用户会话？

**A**: 通过请求头传递Token，在微服务中验证Token并获取用户信息。建议使用JWT或共享Redis存储会话。

### Q4: 扩展模块的表必须创建在admin数据库吗？

**A**:
- 模式一：是，必须创建在admin数据库中
- 模式二：否，可以创建在独立的数据库中

### Q5: 如何调试模式一的代码？

**A**: 直接在IDEA中启动admin-boot即可，extension的代码会被一起加载，可以正常打断点调试。

---

## 📌 总结

- **模式一（单体服务扩展）**：适合中小型业务模块，开发简单，性能高，共享资源多
- **模式二（微服务扩展）**：适合大型业务模块，独立部署，可独立扩缩容，运维复杂度较高

**建议**：
- 🎯 优先使用模式一，除非有明确的微服务需求
- 🎯 团队规模小、业务模块简单时，坚持使用模式一
- 🎯 团队具备微服务经验、业务模块复杂时，考虑模式二
