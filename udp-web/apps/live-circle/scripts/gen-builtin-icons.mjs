/**
 * 内置公共图标离线化生成脚本
 *
 * 扫描源码中的 `prefix:name` 图标字面量，用 @iconify/json 校验真实公共集合，
 * 用 @iconify/utils 的 getIcons() 抽取实际用到的子集，输出离线 JSON。
 *
 * 详见 docs/iconify-offline-guide.md
 */
import {
  createRequire
} from 'node:module';
import {
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import {
  fileURLToPath
} from 'node:url';

import {
  getIcons
} from '@iconify/utils';

const require = createRequire(
  import.meta.url);
const __dirname = path.dirname(fileURLToPath(
  import.meta.url));
const appRoot = path.resolve(__dirname, '..'); // live-circle 项目根
const monorepoRoot = path.resolve(appRoot, '../..'); // udp-web monorepo 根

// 需要扫描的源码目录：自身 src + 所有会被打进 bundle 的共享 packages
const SCAN_DIRS = [
  path.join(appRoot, 'src'),
  path.join(monorepoRoot, 'packages'),
];
const SCAN_EXT = new Set(['.vue', '.ts', '.tsx', '.js', '.jsx', '.mjs', '.mts']);
const SKIP_DIRS = new Set(['node_modules', 'dist', '.turbo', '.cache', 'coverage']);
// 跳过示例 / 测试命名的文件或目录（demo-* / test / __tests__ 等），
// 避免把仅 demo 用到的图标打进离线包。基于单个 entry 名判断，
// 避免误伤项目路径里恰好含 "demo-" 的目录（如 demo-application / live-circle）
const SKIP_NAME_RE = /^(demo|debug|stories|__tests__|test|playground)([-._]|$)/i;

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
    if (SKIP_NAME_RE.test(entry)) continue;
    const full = path.join(dir, entry);
    let st;
    try {
      st = statSync(full);
    } catch {
      continue;
    }
    if (st.isDirectory()) {
      walk(full, files);
    } else if (SCAN_EXT.has(path.extname(entry))) {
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

const outPath = path.join(appRoot, 'src/assets/icons-builtin.json');
mkdirSync(path.dirname(outPath), {
  recursive: true
});
writeFileSync(outPath, `${JSON.stringify(result)}\n`);

console.log(
  `[gen-builtin-icons] 扫描 ${allFiles.length} 个文件 -> ` +
  `${result.length} 个集合，共 ${totalIcons} 个图标 -> ` +
  `${path.relative(monorepoRoot, outPath)}`,
);
if (missing.length > 0) {
  console.warn(
    `[gen-builtin-icons] 以下图标未在 @iconify/json 中找到（请检查拼写或已下架）：\n  ` +
    missing.join('\n  '),
  );
}
process.exit(0);
