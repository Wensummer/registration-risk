# UDP-Foundation 编程前置规范

> 基于项目架构分析与Feign接口完善实践，制定本规范以确保代码质量与架构一致性
## 🎯 核心架构原则

### 1. **分层职责明确**
```
udp-api    -> 接口定义层：Feign接口、Request/Response对象
udp-core   -> 业务实现层：Controller、Service、Mapper
```

### 2. **对象流转规范**
```
DO对象 -> 贯穿 Mapper、Service 二层
Request/Response -> 只存在于 API和 controller 层
DTO层 -> 省略，降低转换负担
```

### 3. **外部接口标准**
- 对外返回必须转换成 Response 对象
- Core 必须实现 API 中的 Feign 接口
- 为未来微服务化做好准备

### 4. **统一命名规范**
```
实体类: {Module}DO (如: UserDO, RoleDO)
服务类: {Module}Service / {Module}ServiceImpl
控制器: {Module}Controller
映射器: {Module}Mapper
```

> 其余参考必读-UDP-Foundation 编程规范.md及代码结构说明.md