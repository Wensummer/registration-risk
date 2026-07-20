# UDP 插件开发规范文档

> 基于 UDP Framework v8.0 架构 - 插件系统开发完整指南
>
> **适用范围**: udp-framework-plugin 插件模块开发

---

## 📖 插件定位

插件（Plugin）是 UDP Framework 的可选增强组件，位于 `udp-framework-plugin` 目录下（项目根目录），提供：
- **可插拔的技术增强功能**
- **Spring Boot 自动配置**
- **零配置或最小化配置使用**
- **独立的功能模块**，不影响核心框架

---

## 📁 插件目录结构

```
udp-foundation/
└── udp-framework-plugin/                     # 插件根目录（项目根目录下）
    ├── pom.xml                                # 插件聚合器POM
    └── udp-framework-plugin-{插件名}/        # 👈 单个插件模块
        ├── pom.xml                            # 插件依赖配置
        ├── readme.md                          # 📝 必需：插件使用文档
        └── src/main/
            ├── java/com/udp/framework/plugin/{插件名}/
            │   ├── config/                    # 配置类
            │   │   ├── {Plugin}AutoConfiguration.java    # 自动配置类
            │   │   ├── {Plugin}Properties.java            # 配置属性类
            │   │   └── ...
            │   ├── annotation/               # 注解（可选）
            │   ├── interceptor/              # 拦截器（可选）
            │   ├── service/                  # 服务类
            │   ├── model/                    # 数据模型
            │   └── utils/                    # 工具类
            └── resources/
                └── META-INF/
                    ├── spring/
                    │   └── org.springframework.boot.autoconfigure.AutoConfiguration.imports
                    └── additional-spring-configuration-metadata.json  # 配置元数据
```

**当前已包含的插件**:
- `udp-framework-plugin-cache` - 缓存插件
- `udp-framework-plugin-captcha` - 验证码插件
- `udp-framework-plugin-codeassembly` - 代码组装插件
- `udp-framework-plugin-codegen` - 代码生成插件
- `udp-framework-plugin-document` - 文档插件
- `udp-framework-plugin-flow` - 工作流插件
- `udp-framework-plugin-form` - 表单插件
- `udp-framework-plugin-httpexchange` - HTTP远程调用插件
- `udp-framework-plugin-log` - 日志插件
- `udp-framework-plugin-mail` - 邮件插件
- `udp-framework-plugin-scheduler` - 调度器插件
- `udp-framework-plugin-sms` - 短信插件

---

## 🏷️ 命名规范

### 模块命名
- **Maven artifactId**: `udp-framework-plugin-{插件名}`
- **插件名称**: 小写字母，多个单词用短横线连接
- **示例**:
  - `udp-framework-plugin-httpexchange` (HTTP远程调用)
  - `udp-framework-plugin-codegen` (代码生成器)
  - `udp-framework-plugin-cache` (缓存增强)

### 包命名
- **基础包**: `com.udp.framework.plugin.{插件名}`
- **示例**:
  - `com.udp.framework.plugin.httpexchange`
  - `com.udp.framework.plugin.codegen`

### 类命名
- **自动配置类**: `{Plugin}AutoConfiguration` 或 `{Plugin}CoreAutoConfiguration`
- **配置属性类**: `{Plugin}Properties` 或 `{Plugin}CoreProperties`
- **示例**:
  - `HttpxCoreAutoConfiguration.java`
  - `HttpxCoreProperties.java`
  - `CodeGenAutoConfiguration.java`

---

## 📦 POM配置规范

### 父POM继承

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         http://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>

  <!-- 继承插件父POM -->
  <parent>
    <groupId>com.udp</groupId>
    <artifactId>udp-framework-plugin</artifactId>
    <version>xxxx</version>
  </parent>

  <!-- 插件标识 -->
  <artifactId>udp-framework-plugin-{插件名}</artifactId>

  <properties>
    <maven.compiler.source>21</maven.compiler.source>
    <maven.compiler.target>21</maven.compiler.target>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>

  <dependencies>
    <!-- Spring Boot Configuration Processor（必需） -->
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-configuration-processor</artifactId>
      <optional>true</optional>
    </dependency>

    <!-- 其他依赖，版本号由parent管理 -->
    <dependency>
      <groupId>org.projectlombok</groupId>
      <artifactId>lombok</artifactId>
    </dependency>
  </dependencies>
</project>
```

### 依赖管理原则

1. ✅ 继承 `udp-framework-plugin` 父POM
2. ✅ 不指定依赖版本号，由parent统一管理
3. ✅ `spring-boot-configuration-processor` 标记为 `<optional>true</optional>`
4. ❌ 禁止硬编码版本号
5. ✅ 仅添加插件特有的必需依赖

---

## ⚙️ 配置类规范

### 配置属性类（Properties）

```java
package com.udp.framework.plugin.{插件名}.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import java.time.Duration;
import java.util.HashMap;
import java.util.Map;

/**
 * {插件名称}配置属性
 *
 * @author zp
 *
 */
@ConfigurationProperties(prefix = "udp.framework.plugin.{插件名}")
public class {Plugin}Properties {

  /**
   * 是否启用插件（默认启用）
   */
  private boolean enabled = true;

  /**
   * 超时时间（示例配置）
   */
  private Duration timeout = Duration.ofSeconds(10);

  /**
   * 服务映射（示例配置）
   */
  private Map<String, String> services = new HashMap<>();

  // Getters and Setters
  public boolean isEnabled() {
    return enabled;
  }

  public void setEnabled(boolean enabled) {
    this.enabled = enabled;
  }

  public Duration getTimeout() {
    return timeout;
  }

  public void setTimeout(Duration timeout) {
    this.timeout = timeout;
  }

  public Map<String, String> getServices() {
    return services;
  }

  public void setServices(Map<String, String> services) {
    this.services = services;
  }
}
```

**配置前缀规范**:
- ✅ 统一前缀：`udp.framework.plugin.{插件名}`
- ✅ 示例：
  - `udp.framework.plugin.httpexchange.enabled`
  - `udp.framework.plugin.codegen.template-path`
  - `udp.framework.plugin.cache.type`

### 自动配置类（AutoConfiguration）

```java
package com.udp.framework.plugin.{插件名}.config;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;

/**
 * {插件名称}自动配置类
 *
 * @author zp
 *
 */
@AutoConfiguration
@EnableConfigurationProperties({Plugin}Properties.class)
@ConditionalOnProperty(
        prefix = "udp.framework.plugin.{插件名}",
        name = "enabled",
        havingValue = "true",
        matchIfMissing = true  // 默认启用
)
public class {Plugin}AutoConfiguration {

  private final {Plugin}Properties properties;

  public {Plugin}AutoConfiguration({Plugin}Properties properties) {
    this.properties = properties;
  }

  /**
   * 注册核心Bean
   */
  @Bean
  public {Plugin}Service {插件名}Service() {
    return new {Plugin}Service(properties);
  }
}
```

**注解使用规范**:
1. ✅ `@AutoConfiguration` - Spring Boot 3.x 自动配置
2. ✅ `@EnableConfigurationProperties` - 启用配置属性
3. ✅ `@ConditionalOnProperty` - 根据配置启用/禁用插件
4. ✅ `matchIfMissing = true` - 默认启用（推荐）

---

## 📄 Spring Boot 自动配置文件

### AutoConfiguration.imports

**位置**: `src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`

```
com.udp.framework.plugin.{插件名}.config.{Plugin}AutoConfiguration
```

**示例**:
```
com.hx.udp.framework.plugin.httpexchange.config.HttpxCoreAutoConfiguration
```

### 配置元数据（Configuration Metadata）

**位置**: `src/main/resources/META-INF/additional-spring-configuration-metadata.json`

```json
{
  "properties": [
    {
      "name": "udp.framework.plugin.{插件名}.enabled",
      "type": "java.lang.Boolean",
      "defaultValue": true,
      "description": "是否启用{插件名称}插件"
    },
    {
      "name": "udp.framework.plugin.{插件名}.timeout",
      "type": "java.time.Duration",
      "defaultValue": "10s",
      "description": "超时时间设置"
    },
    {
      "name": "udp.framework.plugin.{插件名}.services",
      "type": "java.util.Map<java.lang.String,java.lang.String>",
      "description": "服务名称到URL映射"
    }
  ],
  "hints": [
    {
      "name": "udp.framework.plugin.{插件名}.timeout",
      "values": [
        {
          "value": "5s",
          "description": "5秒超时"
        },
        {
          "value": "10s",
          "description": "10秒超时（默认）"
        },
        {
          "value": "30s",
          "description": "30秒超时"
        }
      ]
    }
  ]
}
```

**元数据作用**:
- 提供IDE配置提示和自动补全
- 显示配置项的类型、默认值和描述
- 提高开发体验

---

## 📝 README 文档规范

**位置**: `udp-framework-plugin-{插件名}/readme.md`

**必需章节**:

```markdown
# {插件名称}

> **简短的插件描述（一句话）**

### 核心功能
- 功能点1：描述
- 功能点2：描述
- 功能点3：描述

## 快速开始

### 1. 添加依赖

\```xml
<dependency>
<groupId>com.udp</groupId>
<artifactId>udp-framework-plugin-{插件名}</artifactId>
<version>xxxx</version>
</dependency>
\```

### 2. 零配置使用（推荐）

\```java
// 示例代码：如何使用插件
\```

### 3. 可选配置

\```yaml
udp:
framework:
plugin:
{插件名}:
enabled: true                 # 是否启用（默认true）
timeout: 10s                  # 示例配置
\```

## 配置项说明

| 配置项 | 类型 | 默认值 | 说明 |
|-------|------|--------|------|
| `udp.framework.plugin.{插件名}.enabled` | Boolean | true | 是否启用插件 |
| `udp.framework.plugin.{插件名}.timeout` | Duration | 10s | 超时时间 |

## 使用示例

### 示例1：基础使用
\```java
// 代码示例
\```

### 示例2：高级配置
\```java
// 代码示例
\```

## 注意事项

- 注意事项1
- 注意事项2
```

---

## 🔧 插件开发流程

### 步骤1：创建插件模块
在项目根目录的 `udp-framework-plugin/` 目录下创建新的插件模块

### 步骤2：创建pom.xml
按照POM配置规范创建配置文件

### 步骤3：创建包结构
```
com.udp.framework.plugin.{插件名}/
├── config/
├── service/
├── model/
└── utils/
```

### 步骤4：创建配置类
- `{Plugin}Properties.java` - 配置属性
- `{Plugin}AutoConfiguration.java` - 自动配置

### 步骤5：创建资源文件
- `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`
- `META-INF/additional-spring-configuration-metadata.json`

### 步骤6：编写README.md
- 按照规范编写使用文档
- 包含快速开始、配置说明、示例代码

### 步骤7：测试与验证
- 单元测试
- 集成测试
- 验证自动配置是否生效

---

## 💡 示例：HttpExchange插件

### 模块名称
`udp-framework-plugin-httpexchange`

### 配置前缀
`udp.framework.plugin.httpexchange`

### 主要配置

```yaml
udp:
  framework:
    plugin:
      httpexchange:
        enabled: true
        services:
          user-service: "http://localhost:8081"
        timeout: 10s
        log-enabled: true
        log-level: BASIC
```

### 使用方式

```java
// 1. 添加依赖即可自动启用
// 2. 定义接口
@HttpExchange("http://user-service/api/v1")
public interface UserClient {
  @GetExchange("/users/{id}")
  Result<User> getUserById(@PathVariable Long id);
}

// 3. 直接注入使用
@Resource
private UserClient userClient;
```

---

## 📌 注意事项

1. **插件开发必须提供README.md文档**，从使用者角度减少配置复杂度
2. **默认启用**: 插件应该开箱即用，使用 `matchIfMissing = true`
3. **配置前缀**: 严格遵守 `udp.framework.plugin.{插件名}` 格式
4. **版本管理**: 依赖版本由parent统一管理，不要硬编码
5. **配置元数据**: 提供完整的配置元数据文件，改善开发体验
6. **自动配置**: 使用 `@AutoConfiguration` 注解（Spring Boot 3.x）
7. **文档优先**: README文档应包含快速开始和常见用例
8. **测试充分**: 确保插件在各种场景下都能正常工作
