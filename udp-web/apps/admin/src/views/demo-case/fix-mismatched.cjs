const fs = require('fs');
const path = require('path');

const dirs = fs.readdirSync('.', { withFileTypes: true })
  .filter(dirent => dirent.isDirectory())
  .map(dirent => dirent.name);

let totalFixed = 0;

dirs.forEach(dir => {
  const indexPath = path.join(dir, 'index.vue');
  if (!fs.existsSync(indexPath)) return;

  let content = fs.readFileSync(indexPath, 'utf8');
  const original = content;

  // Fix pattern: </ElXxx> when preceded by <UdpXxx>
  // We need to find cases where <UdpXxx> opens but </ElXxx> closes

  const patterns = [
    ['UdpBadge', 'ElBadge'],
    ['UdpButton', 'ElButton'],
    ['UdpCard', 'ElCard'],
    ['UdpAvatar', 'ElAvatar'],
    ['UdpDialog', 'ElDialog'],
    ['UdpDrawer', 'ElDrawer'],
    ['UdpTag', 'ElTag'],
    ['UdpInput', 'ElInput'],
  ];

  patterns.forEach(([udp, el]) => {
    // Look for patterns like: <UdpBadge ...> ... </ElBadge>
    // But NOT: <ElBadge ...> ... </ElBadge>
    const regex = new RegExp(`<${udp}([^>]*)>[\\s\\S]*?</${el}>`, 'g');
    content = content.replace(regex, (match) => {
      return match.replace(`</${el}>`, `</${udp}>`);
    });
  });

  if (content !== original) {
    fs.writeFileSync(indexPath, content);
    const changes = (content.match(/<\/(Udp[A-Z][a-zA-Z]+)>/g) || []).length -
                    (original.match(/<\/(Udp[A-Z][a-zA-Z]+)>/g) || []).length;
    console.log(`✓ ${dir}/index.vue`);
    totalFixed += Math.abs(changes);
  }
});

console.log(`\n总共修复了 ${totalFixed} 处标签不匹配！`);
