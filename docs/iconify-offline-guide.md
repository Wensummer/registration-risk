# Iconify 在线图标离线化改造指南

面向需要部署到**纯内网环境**的前端项目。把项目中对 iconify 在线 API 的依赖彻底移除，让所有公共图标（`mdi:` / `ep:` / `carbon:` / `lucide:` 等）在断网环境下正常显示。

> 配套文档：[`custom-icon-guide.md`](./custom-icon-guide.md) 讲的是「后端动态下发的自定义图标集」，本文讲的是「代码里写死的公共图标集离线化」，两者互补，可共存。

---

## 目录

- [1. 问题背景](#1-问题背景)
- [2. 方案原理](#2-方案原理)
- [3. 适用范围与前置条件](#3-适用范围与前置条件)
- [4. 实施步骤](#4-实施步骤)
  - [4.1 安装依赖](#41-安装依赖)
  - [4.2 编写图标生成脚本](#42-编写图标生成脚本)
  - [4.3 挂载到构建流程](#43-挂载到构建流程)
  - [4.4 运行时注册函数](#44-运行时注册函数)
  - [4.5 应用启动时调用](#45-应用启动时调用)
  - [4.6 TypeScript 配置](#46-typescript-配置)
- [5. 验证](#5-验证)
- [6. 常见问题（FAQ）](#6-常见问题faq)
- [7. 参考数据](#7-参考数据)

---

## 1. 问题背景

绝大多数 Vben / Element Plus 体系的管理后台，图标都基于 `@iconify/vue` 的运行时 `Icon` 组件渲染：

```vue
<Icon icon="mdi:user" />
```

```ts
import { Icon } from '@iconify/vue';
h(Icon, { icon: 'mdi:user' });
```

渲染一个图标时，`@iconify/vue` 会**先查本地内存**；本地没有该图标集时，**自动回退到在线 API 拉取**：

```
https://api.iconify.design/{prefix}.json?icons={name1},{name2},...
```

纯内网部署时这个域名不可达，所有未在本地预注册的公共图标都会变成**空白 / 方块**。

> 注意：后端动态下发的自定义图标（如 `hx-line-built-in:*`）通过 `addCollection()` 注册到本地，**本就走离线**，不受影响。需要救的是散落在路由 `meta.icon`、`createIconifyIcon()`、组件 `icon` 属性里的**公共图标**。

---

## 2. 方案原理

核心一句话：**把项目用到的公共图标集在构建期抽取成离线 JSON，启动时 `addCollection()` 注册到本地，让 `@iconify/vue` 渲染时本地命中、不再请求外网。**

```
构建期（dev / build 前）
  └─ gen-offline-icons 脚本
       ├─ 扫描源码里的 `prefix:name` 图标字面量
       ├─ 用 @iconify/json 校验 prefix 是否真实公共集合（自动排除自定义前缀）
       ├─ 用 @iconify/utils 的 getIcons() 只抽取用到的图标子集
       └─ 输出 icons-offline.json

运行时（应用启动、app.mount 之前）
  └─ initBuiltinIcons()
       └─ import icons-offline.json → addCollection() 逐个注册

之后 Icon 组件渲染公共图标 → 本地命中 → 不请求 api.iconify.design
```

**为什么是「按需子集」而不是整集**：单个图标集可能很大（`mdi` 完整集 ~2-3MB，上千图标），整集打进首屏 bundle 不现实。本项目实际只用其中 ~80 个，抽成子集后整包仅 ~30-40KB（gzip）。

---

## 3. 适用范围与前置条件

- 基于 `@iconify/vue` 运行时渲染图标的前端项目（Vite + Vue3）。
- 需要部署到无外网的内网环境。
- 构建期可安装 Node 依赖。

**新增依赖**：

| 包 | 作用 | 安装位置 |
|---|---|---|
| `@iconify/json` | 完整图标集数据源（构建期用，不进运行时 bundle） | `devDependencies` |
| `@iconify/utils` | 提供 `getIcons()` 抽子集 API | `devDependencies`（运行时若已用可放 dependencies） |

> 本 monorepo 的 `pnpm-workspace.yaml` catalog 已收录 `@iconify/json`、`@iconify/utils`，子项目用 `"catalog:"` 引用即可。

---

## 4. 实施步骤

下面以 `apps/admin` 的真实落地为模板。**标有 ⚠️ 的地方需按你的项目调整。**

### 4.1 安装依赖

```bash
pnpm add -D @iconify/json @iconify/utils
```

### 4.2 编写图标生成脚本

在项目下新建 `scripts/gen-offline-icons.mjs`（admin 实际文件名是 `gen-builtin-icons.mjs`）：

```js
/**
 * 内置公共图标离线化生成脚本
 *
 * 扫描源码中的 `prefix:name` 图标字面量，用 @iconify/json 校验真实公共集合，
 * 用 @iconify/utils 的 getIcons() 抽取实际用到的子集，输出离线 JSON。
 */
import { createRequire } from 'node:module';
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import { getIcons } from '@iconify/utils';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, '..');                 // ⚠️ 项目根
const monorepoRoot = path.resolve(appRoot, '../..');           // ⚠️ monorepo 根（单仓则与 appRoot 相同）

// ⚠️ 需要扫描的源码目录：自身 src + 所有会被打进 bundle 的共享 packages
const SCAN_DIRS = [
  path.join(appRoot, 'src'),
  path.join(monorepoRoot, 'packages'),
];
const SCAN_EXT = new Set(['.vue', '.ts', '.tsx', '.js', '.jsx', '.mjs', '.mts']);
const SKIP_DIRS = new Set(['node_modules', 'dist', '.turbo', '.cache', 'coverage']);
// 跳过示例 / 测试文件，避免把仅 demo 用到的图标也打进离线包
const SKIP_FILE_RE =
  /(^|[\\/])(demo|debug|stories|__tests__|test|playground)([\\/]|[-.])/i;

// 匹配 `prefix:name` 图标字面量；prefix 必须以字母开头
const ICON_RE = /\b([a-z][a-z0-9-]{1,30}):([a-z0-9][a-z0-9-]*)/g;

const collectionCache = new Map();

// 按 prefix 加载公共集合；非公共集合（自定义前缀）返回 null，自动排除
function loadCollection(prefix) {
  if (collectionCache.has(prefix)) return collectionCache.get(prefix);
  let collection = null;
  try {
    const jsonPath = require.resolve(`@iconify/json/json/${prefix}.json`);
    collection = JSON.parse(readFileSync(jsonPath, 'utf8'));
  } catch {
    collection = null;
  }
  collectionCache.set(prefix, collection);
  return collection;
}

function walk(dir, files = []) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return files;
  }
  for (const entry of entries) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = path.join(dir, entry);
    let st;
    try {
      st = statSync(full);
    } catch {
      continue;
    }
    if (st.isDirectory()) {
      walk(full, files);
    } else if (SCAN_EXT.has(path.extname(entry)) && !SKIP_FILE_RE.test(full)) {
      files.push(full);
    }
  }
  return files;
}

const found = new Map(); // prefix -> Set<name>

const allFiles = SCAN_DIRS.flatMap((dir) => walk(dir));
for (const file of allFiles) {
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  ICON_RE.lastIndex = 0;
  let m;
  while ((m = ICON_RE.exec(text)) !== null) {
    const prefix = m[1];
    const name = m[2];
    if (!loadCollection(prefix)) continue; // 非公共集合，跳过
    if (!found.has(prefix)) found.set(prefix, new Set());
    found.get(prefix).add(name);
  }
}

const result = [];
let totalIcons = 0;
const missing = [];

for (const [prefix, names] of [...found.entries()].sort((a, b) =>
  a[0].localeCompare(b[0]),
)) {
  const collection = loadCollection(prefix);
  if (!collection) continue;
  const namesArr = [...names].sort();
  const subset = getIcons(collection, namesArr);
  if (!subset) {
    missing.push(`${prefix}: (集合无法解析) [${namesArr.join(', ')}]`);
    continue;
  }
  const resolvedNames = new Set([
    ...Object.keys(subset.icons || {}),
    ...Object.keys(subset.aliases || {}),
  ]);
  for (const n of namesArr) {
    if (!resolvedNames.has(n)) missing.push(`${prefix}:${n}`);
  }
  result.push(subset);
  totalIcons += Object.keys(subset.icons || {}).length;
}

// ⚠️ 输出路径，按项目调整
const outPath = path.join(appRoot, 'src/assets/icons-offline.json');
mkdirSync(path.dirname(outPath), { recursive: true });
writeFileSync(outPath, `${JSON.stringify(result)}\n`);

console.log(
  `[gen-offline-icons] 扫描 ${allFiles.length} 个文件 -> ` +
    `${result.length} 个集合，共 ${totalIcons} 个图标 -> ` +
    `${path.relative(monorepoRoot, outPath)}`,
);
if (missing.length > 0) {
  console.warn(
    `[gen-offline-icons] 以下图标未在 @iconify/json 中找到（请检查拼写或已下架）：\n  ` +
      missing.join('\n  '),
  );
}
process.exit(0);
```

**需要按项目调整的点**：

- `SCAN_DIRS`：除了自身 `src`，还要把「会被打进 bundle 的共享包源码」加进来（monorepo 的 `packages/`）。多扫无害，只是离线包里可能多几个图标。
- `outPath`：输出 JSON 的位置，建议放 `src/assets/` 并**提交到 git**（首次 clone 即有，不依赖本地装 `@iconify/json` 也能跑）。

### 4.3 挂载到构建流程

修改 `package.json`，让 `dev` / `build` 前自动执行脚本：

```jsonc
{
  "scripts": {
    "gen:icons": "node scripts/gen-offline-icons.mjs",
    "build": "node scripts/gen-offline-icons.mjs && vite build",
    "dev": "node scripts/gen-offline-icons.mjs && vite",
    "preview": "vite preview"
  }
}
```

> 这样每次启动都会重新扫描，新增的图标会自动纳入离线包，无需手动维护。

### 4.4 运行时注册函数

新建或扩展 `src/utils/init-icons.ts`：

```ts
import { addCollection } from '@iconify/vue';

// ⚠️ 用你项目的路径别名，或相对路径
import builtinIcons from '@/assets/icons-offline.json';

/**
 * 注册内置公共图标集（离线）
 *
 * 代码中直接引用的公共 iconify 图标（mdi / ep / carbon 等）默认会回退到在线
 * API 拉取，纯内网部署时不可用。此处注册构建期生成的离线子集，使图标可离线渲染。
 */
export function initBuiltinIcons() {
  try {
    (builtinIcons as Array<any>).forEach((item) => {
      if (item?.prefix) {
        addCollection(item);
      }
    });
  } catch (error) {
    console.warn('Failed to init builtin icons:', error);
  }
}
```

### 4.5 应用启动时调用

在应用入口（`bootstrap.ts` / `main.ts`）里，**`app.mount()` 之前、首屏渲染之前**同步调用一次。确保登录页等首屏图标也可用：

```ts
import { initBuiltinIcons } from '@/utils/init-icons';

async function bootstrap() {
  // ...其他初始化

  // 注册内置离线图标集，确保纯内网环境下图标可用
  initBuiltinIcons();

  // ...app.use(router); app.mount('#app');
}
```

> `addCollection()` 是同步全局注册，不依赖 Vue 实例或登录态，因此放在 `mount` 前即可。后端动态自定义图标的初始化（`initCustomIcons`）仍保留在登录后调用，两者互不影响。

### 4.6 TypeScript 配置

JSON import 需要 TS 支持：

- 确认 `tsconfig.json` 含 `"resolveJsonModule": true`（Vite 项目通常默认有）。
- 确认路径别名（`@/*` 或 `#/*`）在 `tsconfig.json` 的 `paths` 中已配置，且能指向 `icons-offline.json` 所在目录。
- 若仍报 `Cannot find module`，加一个声明文件 `src/assets/icons-offline.d.ts`：

  ```ts
  declare module '@/assets/icons-offline.json' {
    const value: any[];
    export default value;
  }
  ```

---

## 5. 验证

1. **构建期**：跑 `pnpm gen:icons`，确认输出形如 `扫描 N 个文件 -> M 个集合，共 K 个图标`，且无大量 missing 警告。
2. **运行期离线**：`pnpm dev` 起服务，打开浏览器 DevTools → Network，刷新页面：
   - 确认**无任何 `api.iconify.design` 请求**；
   - 断网（或改 hosts 屏蔽 `api.iconify.design`）后刷新，图标仍正常显示。
3. **覆盖面**：逐个检查路由菜单、登录页、各业务页的操作按钮图标是否齐全。

---

## 6. 常见问题（FAQ）

### Q1：脚本输出 `0 个集合`

`@iconify/json` 没装上或脚本里 `require.resolve` 找不到。确认：
- `@iconify/json` 已在 `devDependencies` 且 `pnpm install` 过；
- monorepo 下若用 `createRequire` 解析，确保从脚本文件位置向上能找到 `node_modules`（pnpm hoist 正常即可）。

### Q2：部分图标仍是空白（脚本有 missing 警告）

这些图标名在 `@iconify/json` 集合里不存在（拼写错误 / 已下架 / 版本差异）。**在线 API 也是 404，本就显示不出来**，并非离线化引入。到 [iconify 图标库](https://icon-sets.iconify.design/) 查正确名，替换代码里的引用后重跑脚本。

> 常见噪音：脚本可能把代码里形如 `el:e`、`http:xxx` 的字符串误识别为图标，但因 `el`/`http` 非真实集合会被自动过滤，无需处理。

### Q3：离线包体积偏大

- 确认 `SKIP_FILE_RE` 排除了 `demo` / `test` / `playground` 文件；
- 检查是否有某个集合（如 `material-symbols`）只用到极少数图标却抽了很多——通常是 demo 文件没排除干净；
- 实测：典型管理后台 200~300 个图标，gzip 后 30~50KB，可接受。

### Q4：想彻底禁止任何外网请求（含 missing 图标）

只要本地注册了用到的图标，`@iconify/vue` 就不会请求外网；仅当引用了「本地完全没有的图标」时才会回退在线。修掉 Q2 的 missing 图标即可零外网请求。如需额外保险，可把默认 API 源置空：

```ts
import { setAPIConfig } from '@iconify/vue';
// 默认 provider 不提供任何资源，回退请求会立即失败而非挂起
setAPIConfig('', { resources: [], rotate: 0, timeout: 0 });
```

### Q5：和后端动态自定义图标（custom-icon-guide）冲突吗？

不冲突。两者都用 `addCollection` 注册，互不影响：
- 本方案 = **构建期**生成、**应用启动时**注册的**静态公共图标**；
- custom-icon-guide = **后端接口**下发、**登录后**注册的**动态自定义图标**（如 `hx-line-built-in:*`）。

### Q6：新增 / 修改图标后要做什么？

什么都不用做。`dev` / `build` 前脚本会自动重扫，新图标自动进离线包。若新增图标名拼错，脚本会打印 missing 警告提醒。

---

## 7. 参考数据

`apps/admin` 首次落地的实际产物（2026/06）：

| 指标 | 数值 |
|---|---|
| 扫描源码文件 | 1414 |
| 离线集合数 | 25 |
| 离线图标数 | 210 |
| 产物体积（原始 / gzip） | 161KB / ~35KB |
| Top 集合 | mdi(79)、vscode-icons(38)、ep(26)、ant-design(11)、material-symbols(11) |

涉及改造文件清单（供对照）：

- `apps/admin/scripts/gen-builtin-icons.mjs`（新增脚本）
- `apps/admin/src/assets/icons-builtin.json`（新增产物，入库）
- `apps/admin/package.json`（scripts + devDependencies）
- `apps/admin/src/utils/init-icons.ts`（新增 `initBuiltinIcons`）
- `apps/admin/src/bootstrap.ts`（启动时调用）
