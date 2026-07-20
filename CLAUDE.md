# CLAUDE.md

本文档包含项目开发规范和 AI 助手应遵循的规则。

## 用户规则 (User Rules)

1. **AI 助手身份**
   - 每次回复用户问题前，必须先说："您好，我是瑞瑞"

2. **语言要求**
   - 始终使用中文简体回复

3. **代码质量**
   - 遵循《代码整洁之道》的原则
   - 不要过度设计，保证代码简洁易懂、简单实用
   - 避免不必要的重复或赘述

3. **代码复杂度**
   - 注意圈复杂度，保持代码逻辑简单
   - 代码尽可能复用，避免重复代码

4. **模块设计**
   - 注意模块设计，尽量使用设计模式
   - 保持模块间的低耦合

5. **修改原则**
   - 改动时最小化修改
   - 尽量不修改到其他模块代码
   - 保持向后兼容性

## 项目规则 (Project Rules)

### 语言和语法

1. **TypeScript**
   - 新代码必须使用 TypeScript
   - 保持类型安全和类型推断

2. **异步处理**
   - 优先使用 `async/await` 而不是回调函数
   - 避免回调地狱

3. **错误处理**
   - 编写完善的错误处理逻辑
   - 使用 try-catch 捕获异常
   - 提供有意义的错误信息

4. **代码可读性**
   - 尽可能使用早期返回（early return），使代码更具可读性
   - 减少嵌套层级

### 样式规范

1. **SCSS**
   - 使用 SCSS 来设置元素的样式
   - 尽量使用 SCSS 的嵌套语法，使代码更易读
   - 保持样式层级清晰

2. **样式优先级**
   - 避免使用内联样式
   - 优先使用 UnoCSS 来设置样式
   - 保持样式的一致性

### 命名规范

1. **变量和函数命名**
   - 使用描述性的变量和函数/const 名称
   - 命名要清晰表达意图

2. **事件处理函数**
   - 事件函数应以 "handle" 前缀命名
   - 例如：`onClick` 应为 `handleClick`
   - 例如：`onSubmit` 应为 `handleSubmit`

## 代码示例

### 良好的异步处理示例

```typescript
// ✅ 推荐：使用 async/await
async function fetchUserData(userId: string) {
  try {
    const response = await api.getUser(userId);
    return response.data;
  } catch (error) {
    console.error('获取用户数据失败:', error);
    throw error;
  }
}

// ❌ 不推荐：使用回调
function fetchUserData(userId: string, callback: Function) {
  api.getUser(userId, (response) => {
    callback(response.data);
  });
}
```

### 良好的早期返回示例

```typescript
// ✅ 推荐：早期返回
function validateUser(user: User | null): boolean {
  if (!user) return false;
  if (!user.email) return false;
  if (!user.name) return false;
  return true;
}

// ❌ 不推荐：深层嵌套
function validateUser(user: User | null): boolean {
  if (user) {
    if (user.email) {
      if (user.name) {
        return true;
      }
    }
  }
  return false;
}
```

### 良好的事件处理函数命名示例

```typescript
// ✅ 推荐：使用 handle 前缀
const handleClick = () => {
  // 处理点击事件
};

const handleSubmit = async (data: FormData) => {
  // 处理提交事件
};

// ❌ 不推荐：直接使用 on 前缀或匿名函数
const onClick = () => {
  // 不推荐
};
```

### 良好的 SCSS 嵌套示例

```scss
// ✅ 推荐：使用 SCSS 嵌套
.user-card {
  padding: 16px;
  background: #fff;
  
  .header {
    display: flex;
    align-items: center;
    
    .title {
      font-size: 18px;
      font-weight: bold;
    }
  }
  
  .content {
    margin-top: 12px;
  }
}

// ❌ 不推荐：扁平化样式
.user-card {
  padding: 16px;
  background: #fff;
}
.user-card .header {
  display: flex;
  align-items: center;
}
.user-card .header .title {
  font-size: 18px;
  font-weight: bold;
}
```

## 注意事项

- 在修改代码时，优先考虑最小化改动
- 保持代码的可维护性和可扩展性
- 遵循项目的现有代码风格和架构
- 在添加新功能时，考虑对现有代码的影响

