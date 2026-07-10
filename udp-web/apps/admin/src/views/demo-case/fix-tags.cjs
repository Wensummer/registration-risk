const fs = require('fs');
const path = require('path');

// 遍历所有 demo-case 子目录
const demoDir = '.';
const dirs = fs.readdirSync(demoDir, { withFileTypes: true })
  .filter(dirent => dirent.isDirectory())
  .map(dirent => dirent.name);

let totalFixed = 0;

// 将开始标签压入栈（跳过同行自闭合的）
function pushOpenTags(line, lineIndex, stack) {
  const openTags = line.match(/<([UE]lp?[A-Z][a-zA-Z]+)/g);
  if (!openTags) return;
  for (const tag of openTags) {
    const tagName = tag.slice(1, -1);
    if (!line.includes(`</${tagName}`) && !line.includes('/>')) {
      stack.push({ tagName, line: lineIndex + 1 });
    }
  }
}

// 尝试匹配结束标签，如果 Udp/El 前缀不匹配则修正返回新行
function tryFixCloseTag(line, stack) {
  const closeTagMatch = line.match(/<\/([UE]lp?[A-Z][a-zA-Z]+)>/);
  if (!closeTagMatch) return { line, fixed: false };

  const closeTagName = closeTagMatch[1];

  // 从栈中找到完全匹配
  for (let j = stack.length - 1; j >= 0; j--) {
    if (stack[j].tagName === closeTagName) {
      stack.splice(j, 1);
      return { line, fixed: false };
    }
  }

  // 没有完全匹配，检查栈顶 Udp/El 前缀不匹配
  if (stack.length === 0) return { line, fixed: false };

  const topTag = stack[stack.length - 1];
  const baseName = topTag.tagName.replace(/^(Udp|El)/, '');
  const sameBase = (topTag.tagName.startsWith('Udp') && closeTagName.startsWith('El')) ||
    (topTag.tagName.startsWith('El') && closeTagName.startsWith('Udp'));

  if (!sameBase || !closeTagName.endsWith(baseName)) return { line, fixed: false };

  // 修复结束标签以匹配开始标签
  stack.pop();
  return {
    line: line.replace(`</${closeTagName}>`, `</${topTag.tagName}>`),
    fixed: true
  };
}

// 从栈中移除自闭合标签
function popSelfCloseTags(line, stack) {
  if (!line.includes('/>')) return;
  const selfCloseTags = line.match(/<([UE]lp?[A-Z][a-zA-Z]+[^>]*)\/>/g);
  if (!selfCloseTags) return;
  for (const tag of selfCloseTags) {
    const tagName = tag.match(/<([UE]lp?[A-Z][a-zA-Z]+)/)?.[1];
    if (!tagName) continue;
    const idx = stack.findIndex(t => t.tagName === tagName);
    if (idx !== -1) {
      stack.splice(idx, 1);
    }
  }
}

// 处理单个目录的 index.vue
function processFile(dir) {
  const indexPath = path.join(demoDir, dir, 'index.vue');
  if (!fs.existsSync(indexPath)) return 0;

  const original = fs.readFileSync(indexPath, 'utf8');
  const lines = original.split('\n');
  const stack = [];
  const newLines = [];
  let fixed = 0;

  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];

    pushOpenTags(line, i, stack);

    const result = tryFixCloseTag(line, stack);
    if (result.fixed) {
      line = result.line;
      fixed++;
    }

    popSelfCloseTags(line, stack);
    newLines.push(line);
  }

  const content = newLines.join('\n');
  if (content !== original) {
    fs.writeFileSync(indexPath, content);
    console.log(`✓ ${dir}/index.vue: 修正了 ${fixed} 处不匹配的标签`);
  }
  return fixed;
}

dirs.forEach(dir => {
  totalFixed += processFile(dir);
});

console.log(`\n总共修正了 ${totalFixed} 处不匹配的标签！`);
