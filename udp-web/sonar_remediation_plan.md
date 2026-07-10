# udp-new SonarQube 源码审计整改方案

## 一、检测概况

| 项目 | 详情 |
|------|------|
| 项目名称 | 翼构-统一开发平台 (udp-new) |
| 代码仓库 | P25JSHXYF0039/DA25JSHX010031/udp-new |
| 版本号 | 478abf8f15fd62fb19c547729663a2b53d3bdcd4 |
| 分支 | dev |
| 检测时间 | 2026-05-07 14:38:54 |
| 扫描方式 | 流水线扫描 |
| 编程语言 | css, docker, js, ts, web |
| 文件数 | 2628 |
| 代码总行数 | 359,236 |

## 二、质量门禁结果：**不通过**

| 指标项 | 阈值 | 实际值 | 结果 |
|--------|------|--------|------|
| 严重违规数 | = 0 | 224.0 | **不通过** |
| 阻断违规数 | = 0 | 8.0 | **不通过** |
| Bug 数 | = 0 | 204.0 | **不通过** |
| 漏洞数 | = 0 | 0 | 通过 |
| 单元测试数 | > 0 | 0 | 通过 |

## 三、问题总览

| 类型 | 总数 | 阻断 | 严重 | 主要 | 次要 | 提示 |
|------|------|------|------|------|------|------|
| Bugs | 204 | 3 | 1 | 186 | 14 | 0 |
| 漏洞 | 0 | 0 | 0 | 0 | 0 | 0 |
| Code Smell | 2,664 | 5 | 223 | 1,819 | 573 | 44 |

## 四、质量指标

| 指标 | 评级/数值 |
|------|-----------|
| 可靠性 | **E** (至少包含一个阻断 Bug) |
| 安全性 | A |
| 可维护性 | A |
| 重复代码行 | 79,576 |
| 重复语句块 | 2,200 |
| 重复文件 | 576 |
| 圈复杂度 | 35,523 |
| 认知复杂度 | 19,857 |
| 行覆盖率 | 0.0% |
| 单元测试数 | 0 |
| 注释率 | 7.6% |

---

## 五、整改方案（按严重等级）

### 5.1 阻断问题 (Blocker) — 共 8 个，必须立即修复

#### 5.1.1 Function returns should not be invariant（函数不应返回不变值）

- **规则编号**: typescript:S3516 / javascript:S3516
- **类型**: CODE_SMELL
- **数量**: 5 个
- **问题描述**: 函数中所有路径返回相同的值，可能是编码错误
- **修复方案**: 检查函数逻辑，如果的确应返回固定值则重构；如果是逻辑错误则修正不同路径的返回值

| 序号 | 文件 | 行号 |
|------|------|------|
| 1 | apps/admin/src/views/sys/tenant/components/tenant-form.vue | 348 |
| 2 | apps/file-manager/src/views/file/box/uploadFile/Box.vue | 200 |
| 3 | apps/file-manager/src/utils/gogocodeTransfer.js | 27 |
| 4 | apps/wflow/src/components/bpmnProcessDesigner/package/designer/CustomRenderer.js | 501 |
| 5 | apps/wflow/src/utils/gogocodeTransfer.js | 27 |

---

### 5.2 严重问题 (Critical) — 共 224 个

#### 5.2.1 Functions should not be empty（函数不应为空）

- **规则编号**: typescript:S1186 / javascript:S1186
- **类型**: CODE_SMELL
- **数量**: ~16 个
- **问题描述**: 存在空函数体，可能是 TODO 未实现或遗留代码
- **修复方案**: 实现函数逻辑，或添加注释说明原因，或删除无用函数

| 序号 | 文件 | 行号 |
|------|------|------|
| 1 | apps/form-create-ai/src/service/bpmn-chat.ts | 76 |
| 2 | apps/form-create-ai/src/service/bpmn-chat.ts | 197 |
| 3 | apps/form-create-ai/src/service/chat.ts | 76 |
| 4 | apps/form-create-ai/src/service/chat.ts | 255 |

#### 5.2.2 Cognitive Complexity of functions should not be too high（函数认知复杂度过高）

- **规则编号**: typescript:S3776 / javascript:S3776
- **类型**: CODE_SMELL
- **数量**: ~52 个
- **问题描述**: 函数认知复杂度过高，难以理解和维护
- **修复方案**: 将复杂函数拆分为多个小函数，提取子逻辑，减少嵌套条件

**重点文件**（33 个 TypeScript 违规）:

| 序号 | 文件 | 行号 |
|------|------|------|
| 1 | apps/file-manager/src/utils/ajax.ts | 128 |
| 2 | apps/file-manager/src/views/file/dialog/deleteFile/Dialog.vue | 70 |
| 3 | apps/form-create-ai/src/core/form-rule-generator.ts | 150 |
| 4 | apps/form-create-ai/src/core/json-patch-validator.ts | 65 |
| 5 | apps/form-create-ai/src/service/bpmn-chat.ts | 274 |
| 6 | apps/form-create-ai/src/service/bpmn-chat.ts | 413 |
| 7 | apps/form-create-ai/src/service/bpmn-chat.ts | 598 |
| 8 | apps/form-create-ai/src/service/chat.ts | 353 |
| 9 | apps/form-create-ai/src/service/chat.ts | 511 |
| 10 | apps/form-create-ai/src/service/chat.ts | 739 |
| 11 | apps/form-create-ai/src/service/index.ts | 107 |
| 12 | apps/form-create-ai/src/service/index.ts | 239 |
| 13 | apps/form-create-ai/src/service/tools/bpmn/index.ts | 22 |
| 14 | apps/mobile/src/api/aiChat.ts | 50 |
| 15 | apps/mobile/src/pages/demo/regex-tool.vue | 416 |
| 16 | apps/mobile/src/pages/demo/utils.vue | 699 |
| 17 | apps/mobile/src/pages/demo/utils.vue | 1337 |
| 18 | apps/mobile/src/utils/init-icons.ts | 55 |
| 19 | apps/wflow/src/components/bpm-common/node.ts | 229 |
| 20 | apps/wflow/src/components/bpmnProcessDesigner/package/designer/ProcessDesigner.vue | 765 |
| 21 | apps/wflow/src/components/bpmnProcessDesigner/package/penal/base/ElementBaseInfo.vue | 190 |
| 22 | apps/wflow/src/components/bpmnProcessDesigner/package/penal/signal-message/SignalAndMessage.vue | 142 |
| 23 | apps/wflow/src/hooks/web/useCrudSchemas.ts | 199 |
| 24 | packages/@core/ui-kit/form-ui/src/form-render/dependencies.ts | 55 |
| 25 | packages/@core/ui-kit/form-ui/src/form-render/form-field.vue | 205 |
| 26 | packages/@core/ui-kit/layout-ui/src/vben-layout.vue | 229 |
| 27 | packages/@core/ui-kit/popup-ui/src/alert/AlertBuilder.ts | 194 |
| 28 | packages/component-ui/src/rich-editor/src/RichEditor.vue | 511 |
| 29 | packages/effects/common-ui/src/components/resize/resize.vue | 631 |
| 30 | packages/effects/common-ui/src/components/tippy/directive.ts | 7 |
| 31 | packages/locales/src/i18n.ts | 55 |
| 32 | packages/stores/src/modules/tabbar.ts | 109 |
| 33 | scripts/vsh/src/check-circular/index.ts | 69 |

**JavaScript 违规**（19 个）:

| 序号 | 文件 | 行号 |
|------|------|------|
| 1 | apps/file-manager/src/utils/print.js | 142 |
| 2 | apps/file-manager/src/views/common/form/FormRender.vue | 352 |
| 3 | apps/file-manager/src/views/common/form/components/AmountInput.vue | 81 |
| 4 | apps/file-manager/src/views/common/form/components/Provinces.vue | 75 |
| 5 | apps/file-manager/src/views/common/form/components/TableList.vue | 317 |
| 6 | apps/file-manager/src/views/common/form/components/compare/CompareOptions.js | 69 |
| 7 | apps/file-manager/src/views/file/box/audioPreview/BoxMask.vue | 486 |
| 8 | apps/wflow/src/components/bpmnProcessDesigner/ai/BpmnAiPanel.vue | 280 |
| 9 | apps/wflow/src/components/bpmnProcessDesigner/package/designer/CustomRenderer.js | 287 |
| 10 | apps/wflow/src/components/bpmnProcessDesigner/package/designer/plugins/content-pad/contentPadProvider.js | 82 |
| 11 | apps/wflow/src/components/bpmnProcessDesigner/package/penal/form-permissions/PermissionsInfo.vue | 177 |
| 12 | apps/wflow/src/components/common/OrgPicker.vue | 238 |
| 13 | apps/wflow/src/flow/Bpmn.vue | 270 |
| 14 | apps/wflow/src/flow/Bpmn.vue | 522 |
| 15 | apps/wflow/src/utils/gogocodeTransfer.js | 60 |
| 16 | apps/wflow/src/utils/print.js | 142 |
| 17 | apps/wflow/src/views/admin/layout/process/ProcessTree.vue | 418 |
| 18 | apps/wflow/src/views/common/form/FormRender.vue | 352 |
| 19 | apps/wflow/src/views/common/form/components/AmountInput.vue | 81 |

#### 5.2.3 Functions should not be nested too deeply（函数嵌套不应过深）

- **规则编号**: javascript:S2004 / typescript:S2004
- **类型**: CODE_SMELL
- **数量**: ~10 个
- **问题描述**: 函数嵌套层级过深（超过 4 层）
- **修复方案**: 提取嵌套函数为独立函数，使用 early return 减少嵌套

| 序号 | 文件 | 行号 |
|------|------|------|
| 1 | apps/file-manager/src/views/common/form/FormRender.vue | 250 |
| 2 | apps/file-manager/src/views/common/form/FormRender.vue | 251 |
| 3 | apps/wflow/src/views/admin/FormProcessDesign.vue | 908 |
| 4 | apps/wflow/src/views/admin/FormProcessDesign.vue | 911 |
| 5 | apps/wflow/src/views/admin/FormProcessDesign.vue | 939 |
| 6 | apps/wflow/src/views/admin/FormProcessDesign.vue | 942 |
| 7 | apps/wflow/src/views/common/form/FormRender.vue | 250 |
| 8 | apps/wflow/src/views/common/form/FormRender.vue | 251 |
| 9 | packages/component-ui/src/form/src/form.vue | 650 |
| 10 | packages/form-create-designer/src/components/FcDesigner.vue | 2459 |

#### 5.2.4 Variables should be declared with "let" or "const"（应用 let/const 声明变量）

- **规则编号**: javascript:S3504
- **类型**: CODE_SMELL
- **数量**: 111 个
- **问题描述**: 变量未使用 `var`/`let`/`const` 声明，成为全局变量
- **修复方案**: 使用 `const`（优先）或 `let` 声明所有变量

**主要涉及文件**（前 100 个已列出，共 111 个）:
- apps/file-manager/src/utils/imageUtil.js: 59, 62, 64, 67, 69, 70, 72, 74, 84
- apps/file-manager/src/utils/print.js: 121, 125, 132, 134, 143-147, 161, 167, 169, 170, 182-184, 220, 230
- apps/file-manager/src/views/common/DragVerify.vue: 165, 174, 175, 189, 192, 199, 211, 226, 227
- apps/file-manager/src/views/common/form/components/AmountInput.vue: 139, 140
- apps/file-manager/src/views/common/form/components/Location.vue: 120, 134
- apps/file-manager/src/views/common/form/components/Provinces.vue: 27
- apps/file-manager/src/views/common/form/components/SignPanel.vue: 113
- apps/wflow/src/libs/common.js: 10-14, 43, 44, 55, 93, 109, 111-115, 136
- apps/wflow/src/libs/util-tree.js: 19-21
- apps/wflow/src/libs/util.js: 121, 494, 520-522, 524
- apps/wflow/src/libs/watermark.js: 3, 8
- apps/wflow/src/utils/imageUtil.js: 59, 62, 64, 67, 69, 70, 72, 74, 84
- apps/wflow/src/utils/print.js: 121, 125, 132, 134, 143-147, 161, 167, 169, 170, 182-184, 220, 230
- apps/wflow/src/views/common/form/components/AmountInput.vue: 139, 140
- apps/wflow/src/views/common/form/components/Location.vue: 120, 134

---

### 5.3 主要问题 (Major) — 共 1,819 + 186 个

#### 5.3.1 Prototypes of builtin objects should not be modified（不应修改内置对象原型）

- **规则编号**: javascript:S6643
- **类型**: CODE_SMELL
- **修复方案**: 使用独立工具函数替代对内置原型（Array、Object 等）的扩展

#### 5.3.2 Assignments should not be made from within sub-expressions（不应在子表达式中赋值）

- **规则编号**: typescript:S1121 / javascript:S1121
- **类型**: CODE_SMELL
- **数量**: ~6+ 个
- **修复方案**: 将赋值提取到独立语句，使代码意图更明确

| 文件 | 行号 |
|------|------|
| apps/wflow/src/components/bpmnProcessDesigner/package/designer/CustomRenderer.js | 118 |
| apps/wflow/src/components/bpmnProcessDesigner/package/designer/CustomRenderer.js | 383 |
| packages/form-create-designer/src/components/FcDesigner.vue | 1068 |

#### 5.3.3 Collection contents should be used（集合内容应被使用）

- **规则编号**: javascript:S4030
- **类型**: CODE_SMELL
- **修复方案**: 确保 map/filter 等方法的返回值被使用，或改用 forEach 表达副作用意图

| 文件 | 行号 |
|------|------|
| apps/wflow/src/components/bpmnProcessDesigner/package/designer/CustomRenderer.js | 213 |

#### 5.3.4 Calls to ".call()" and ".apply()" should not be redundant（.call/.apply 不应冗余）

- **规则编号**: javascript:S6676
- **类型**: CODE_SMELL
- **修复方案**: 直接调用函数，移除冗余的 `.call()` 或 `.apply()`

#### 5.3.5 If statements should not be the only statement in else blocks（if 不应是 else 块的唯一语句）

- **规则编号**: javascript:S6660 / typescript:S6660
- **类型**: CODE_SMELL
- **数量**: ~12 个
- **修复方案**: 使用 `else if` 替代嵌套的 `else { if (...) {...} }` 结构

| 文件 | 行号 |
|------|------|
| apps/wflow/src/views/common/form/FormRender.vue | 405 |
| apps/wflow/src/components/bpmnProcessDesigner/package/penal/base/ElementBaseInfo.vue | 95 |
| apps/wflow/src/components/bpmnProcessDesigner/package/penal/signal-message/SignalAndMessage.vue | 108 |

#### 5.3.6 Object spread syntax should be used instead of "Object.assign"（使用对象扩展语法替代 Object.assign）

- **规则编号**: javascript:S6661 / typescript:S6661
- **类型**: CODE_SMELL
- **数量**: ~12 个
- **修复方案**: 使用 `{ ...obj }` 替代 `Object.assign({}, obj)`

#### 5.3.7 Mutable variables should not be exported（不应导出可变变量）

- **规则编号**: javascript:S6861
- **类型**: CODE_SMELL
- **修复方案**: 导出不可变绑定，使用 getter 函数或冻结对象

#### 5.3.8 "case" and "default" clauses should not contain lexical declarations（case/default 不应包含词法声明）

- **规则编号**: javascript:S6836
- **类型**: CODE_SMELL
- **修复方案**: 在 case 块中使用花括号 `{}` 包裹变量声明

#### 5.3.9 Functions should not have too many parameters（函数参数不应过多）

- **规则编号**: typescript:S107 / javascript:S107
- **类型**: CODE_SMELL
- **数量**: ~8 个
- **修复方案**: 将参数封装为配置对象（Options Pattern）

| 文件 | 行号 |
|------|------|
| apps/wflow/src/components/bpmnProcessDesigner/package/designer/plugins/content-pad/contentPadProvider.js | 16 |
| apps/wflow/src/utils/gogocodeTransfer.js | 27 |

#### 5.3.10 Sections of code should not be commented out（不应保留注释掉的代码）

- **规则编号**: typescript:S125 / javascript:S125 / css:S125
- **类型**: CODE_SMELL
- **数量**: ~100+ 个（分布在 ts/js/css 中）
- **修复方案**: 删除注释掉的代码块，依赖 Git 版本历史追溯

**典型文件**:
- apps/admin/src/views/sys/menu/index.vue
- apps/file-manager/src/views/common/form/FormRender.vue
- apps/wflow/src/views/admin/FormProcessDesign.vue
- 以及大量其他文件

#### 5.3.11 Fields that are only assigned in the constructor should be "readonly"（仅在构造函数中赋值的字段应为 readonly）

- **规则编号**: typescript:S2933
- **类型**: CODE_SMELL
- **修复方案**: 为仅在构造函数中赋值的 TypeScript 类字段添加 `readonly` 修饰符

#### 5.3.12 Regular expressions should not be too complicated（正则表达式不应过于复杂）

- **规则编号**: javascript:S5843 / typescript:S5843
- **类型**: CODE_SMELL
- **修复方案**: 拆分复杂正则，使用注释和命名分组提高可读性

#### 5.3.13 Character classes in regular expressions should not contain the same character twice（正则字符类不应包含重复字符）

- **规则编号**: javascript:S5869 / typescript:S5869
- **类型**: CODE_SMELL
- **修复方案**: 移除字符类中的重复字符

#### 5.3.14 Alternatives in regular expressions should be grouped when used with anchors（使用锚点时正则分支应分组）

- **规则编号**: javascript:S5850
- **类型**: BUG
- **修复方案**: 使用 `(?:...)` 对分支进行分组

#### 5.3.15 Template literals should not be nested（模板字符串不应嵌套）

- **规则编号**: javascript:S4624 / typescript:S4624
- **类型**: CODE_SMELL
- **修复方案**: 将内层模板提取为变量

#### 5.3.16 Ternary operators should not be nested（三元运算符不应嵌套）

- **规则编号**: typescript:S3358 / javascript:S3358
- **类型**: CODE_SMELL
- **修复方案**: 使用 if-else 或提取为独立判断函数

#### 5.3.17 Unused assignments should be removed（删除未使用的赋值）

- **规则编号**: typescript:S1854 / javascript:S1854
- **类型**: CODE_SMELL
- **数量**: ~20 个
- **修复方案**: 删除未使用的变量赋值

#### 5.3.18 Two branches in a conditional structure should not have exactly the same implementation（条件分支不应完全相同）

- **规则编号**: typescript:S1871 / javascript:S1871
- **类型**: CODE_SMELL
- **数量**: ~8 个
- **修复方案**: 合并相同实现的分支，移除冗余条件判断

#### 5.3.19 Function parameters with default values should be last（带默认值的参数应放在最后）

- **规则编号**: typescript:S1788
- **类型**: CODE_SMELL
- **修复方案**: 将带默认值的参数移至函数签名末尾

#### 5.3.20 Unnecessary character escapes should be removed（删除不必要的字符转义）

- **规则编号**: javascript:S6535 / typescript:S6535
- **类型**: CODE_SMELL
- **数量**: ~9 个
- **修复方案**: 删除字符串/正则中多余的 `\` 转义

| 文件 | 行号 |
|------|------|
| apps/file-manager/src/views/common/form/components/OuterForm.vue | 127 |
| apps/wflow/src/components/common/Editor.vue | 53 |
| apps/wflow/src/flow/Bpmn.vue | 93 |
| apps/wflow/src/flow/components/model/UserTaskWin.vue | 148 |
| packages/form-create-designer/src/components/FieldInput.vue | 98 |
| packages/form-create-designer/src/utils/index.js | 425 |
| packages/form-create-designer/src/utils/template.js | 35, 61 |

#### 5.3.21 Non-empty statements should change control flow or have at least one side-effect（非空语句应有副作用）

- **规则编号**: javascript:S905
- **类型**: BUG
- **修复方案**: 检查并修复无实际效果的语句

#### 5.3.22 Functions should not have identical implementations（函数不应有相同实现）

- **规则编号**: typescript:S4144
- **类型**: CODE_SMELL
- **修复方案**: 提取公共实现为共享函数

#### 5.3.23 Assignments should not be redundant（赋值不应冗余）

- **规则编号**: typescript:S4165
- **类型**: CODE_SMELL
- **修复方案**: 移除冗余赋值（如 `x = x` 或先赋值后立即覆盖）

#### 5.3.24 其他 Major 级别问题

| 规则 | 数量 | 说明 | 修复方案 |
|------|------|------|------|
| javascript:S6397 | - | 字符类只包含一个字符 | 用字符字面量替代 `[x]` |
| typescript:S6671 | - | endsWith/startsWith 替代 indexOf | 使用现代字符串方法 |
| typescript:S6557 | - | 字符串字面量不应使用不必要的转义 | 移除不必要的转义符 |
| javascript:S6671 | - | Promise reject 不应使用字面量 | 使用 Error 对象 |
| javascript:S4156 | - | 已弃用的 HTML5 属性 | 使用现代替代方案 |
| javascript:S6557 | - | 不必要的字符串转义 | 移除多余转义 |

---

### 5.4 前端/Web 特定问题

#### 5.4.1 可访问性 (Accessibility)

| 规则 | 数量 | 说明 | 修复方案 |
|------|------|------|------|
| Web:S6822 | 13 | 无冗余 ARIA 角色 | 移除与语义 HTML 元素重复的 ARIA role |
| Web:S6807 | 2 | ARIA 元素缺少必需属性 | 补充必需的 ARIA 属性 |
| Web:S6819 | 7 | 优先使用 HTML 标签而非 ARIA 角色 | 使用语义化 HTML 替代 ARIA |
| Web:S6793 | 3 | ARIA 属性值无效 | 修正为有效的 ARIA 属性值 |
| Web:S6826 | 2 | Label 缺少文本或控件关联 | 为 label 添加文本或关联控件 |
| Web:S6824 | - | 锚点缺少可访问内容 | 为 `<a>` 标签添加描述文本 |
| Web:S5254 | - | `<table>` 缺少表头 | 添加 `<th>` 元素 |
| Web:S6847 | - | 图片缺少 alt 属性 | 为 `<img>` 添加 alt |
| Web:S6827 | - | `<frames>` 缺少 title | 添加 title 属性 |

#### 5.4.2 CSS 问题

| 规则 | 数量 | 说明 | 修复方案 |
|------|------|------|------|
| css:S4649 | 67 | font-family 缺少通用字体族 | 添加 serif/sans-serif 等回退字体 |
| css:S4648 | 9 | 重复字体名 | 移除重复的字体声明 |
| css:S4656 | 6 | 重复的 CSS 属性 | 移除重复属性 |
| css:S4658 | 4 | 空的 CSS 块 | 删除或填充空 CSS 规则块 |
| css:S4667 | 216 | 空 CSS 文件 | 删除无内容的 CSS 文件 |
| css:S4666 | - | 重复的 CSS 选择器 | 合并重复选择器 |

---

### 5.5 次要问题 (Minor) — 共 573 + 14 个

#### 5.5.1 TypeScript/JavaScript 代码风格

| 规则 | 说明 | 修复方案 |
|------|------|---------|
| javascript:S6679 | 使用 Object.hasOwn 替代 hasOwnProperty | `Object.hasOwn(obj, prop)` |
| typescript:S1774 | 三元运算符替代更简单写法 | 使用 `!!` 或逻辑运算替代 |
| typescript:S3863 | 同一模块的导入应合并 | 合并同一来源的 import |
| typescript:S1128 | 移除未使用的导入 | 删除未引用的 import |
| typescript:S6582 | 优先使用可选链 | `obj?.prop` 替代 `obj && obj.prop` |
| typescript:S3626 | 冗余跳转语句 | 删除不必要的 return/break/continue |
| typescript:S4138 | 使用 for-of 替代 Iterables | `for (const item of items)` |
| typescript:S101 | 类名应符合命名约定 | 遵循 PascalCase 命名 |
| typescript:S2737 | catch 块应做更多处理 | 添加日志或错误处理逻辑 |
| javascript:S1116 | 多余分号 | 删除空语句（多余分号） |
| javascript:S3923 | 条件结构相同分支 | 合并或修复分支逻辑 |
| typescript:S1126 | 布尔表达式直接返回 | 返回表达式而非 if-else 包裹 |
| typescript:S1125 | 比较中使用布尔字面量 | 直接使用布尔值 |
| typescript:S4335 | 类型联合/交叉冗余 | 简化类型定义 |
| typescript:S6598 | 优先使用函数类型 | 使用 `() => void` 替代 `{ (): void }` |
| typescript:S6594 | 使用 RegExp.exec 替代 String.match | 改用 `regex.exec(str)` |
| typescript:S1481 | 移除未使用的局部变量和函数 | 删除未使用的声明 |
| typescript:S4322 | 使用类型别名 | 为匿名类型定义别名 |
| typescript:S4325 | 避免冗余类型转换和非空断言 | 移除不必要的 `!` 或 `as` |

#### 5.5.2 CSS 风格

| 规则 | 说明 | 修复方案 |
|------|------|---------|
| css:S1128 | 未使用的导入 | 删除未引用样式导入 |
| css:S4647 | 正则量词和字符类简洁用法 | 简化正则表达式 |
| css:S5362 | 不应使用绝对路径导入 | 使用相对路径 |

---

### 5.6 提示问题 (Info) — 共 44 个

| 规则 | 说明 | 修复方案 |
|------|------|---------|
| javascript:S1135 | 追踪 TODO 标签 | 完成 TODO 项或转为正式需求单 |

---

## 六、整改优先级建议

### 第一阶段：阻断项（1-2 周）

1. **Function returns invariant** (5 个) — 立即排查是否存在逻辑错误
2. **Cognitive complexity** (52 个) — 重点重构复杂函数，优先处理核心业务模块（bpmn-chat.ts、chat.ts）

### 第二阶段：严重项（3-4 周）

1. **函数嵌套过深** (10 个) — 提取嵌套逻辑
2. **Functions should not be empty** (16 个) — 补充实现或清除
3. **变量未声明** (111 个) — 批量添加 `const`/`let` 声明（重点处理 imageUtil.js、print.js、common.js）

### 第三阶段：主要问题（4-8 周）

按模块分批整改：

1. **apps/file-manager/** — 主要涉及 print.js、DragVerify.vue、AmountInput.vue
2. **apps/wflow/** — 主要涉及 FormRender.vue、FormProcessDesign.vue、CustomRenderer.js
3. **apps/form-create-ai/** — 主要涉及 bpmn-chat.ts、chat.ts、index.ts
4. **apps/mobile/** — 主要涉及 utils.vue、regex-tool.vue
5. **packages/** — 主要涉及 form-ui、layout-ui、common-ui

### 第四阶段：次要/提示问题（持续改进）

1. **CSS 空文件** (216 个) — 批量清理
2. **代码风格统一** — 可引入 ESLint 自动修复
3. **可访问性** — 按页面整改
4. **TODO 清理** (44 个) — 逐条处理

---

## 七、自动化修复建议

以下问题可通过 ESLint 规则自动修复，建议优先配置：

```bash
# 自动修复可修复项
npx eslint --fix "**/*.{js,ts,vue}"

# 可自动修复的规则:
# - no-unused-vars (未使用的变量)
# - prefer-const (const 优先)
# - no-extra-semi (多余分号)
# - object-shorthand (Object.assign → spread)
# - prefer-object-spread
# - no-useless-escape (无用转义)
# - prefer-optional-chaining (可选链)
# - no-duplicate-imports (合并导入)
```

建议在 `eslint.config` 或 `.eslintrc` 中加入以下规则：

```js
{
  rules: {
    'no-var': 'error',
    'prefer-const': 'error',
    'no-unused-vars': 'warn',
    'prefer-object-spread': 'error',
    'prefer-optional-chaining': 'warn',
    'no-useless-escape': 'warn',
    'no-duplicate-imports': 'error',
    'complexity': ['warn', 15],
    'max-depth': ['warn', 4],
    'max-params': ['warn', 5],
    'no-unreachable': 'error',
  }
}
```

---

## 八、质量改进目标

| 指标 | 当前值 | 目标值 |
|------|--------|--------|
| 阻断问题 | 8 | 0 |
| 严重问题 | 224 | 0 |
| 主要 Code Smell | 2,005 | < 500 |
| 可靠性评级 | E | C 及以上 |
| 行覆盖率 | 0% | > 60% |
| 单元测试数 | 0 | > 500 |
| 重复代码行 | 79,576 | < 30,000 |

---

*报告来源：中国电信研发云平台 SonarQube 扫描*
*扫描日期：2026-05-07*
*整改方案生成日期：2026-05-08*
