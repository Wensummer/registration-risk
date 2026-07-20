const fs = require('fs');

const files = ['badge/index.vue', 'card/index.vue', 'dialog/index.vue', 'drawer/index.vue', 'tag/index.vue'];

files.forEach(file => {
  const filePath = `./${file}`;
  if (!fs.existsSync(filePath)) return;

  let content = fs.readFileSync(filePath, 'utf8');
  const original = content;
  let changes = 0;

  // Fix pattern: <ElXxx> ... </UdpYyy> should be </ElXxx>
  // We need to properly match opening and closing tags

  // Simple approach: fix specific mismatches based on the opening tag
  const patterns = [
    { opening: '<ElCard', closing: '</UdpCard>', correct: '</ElCard>' },
    { opening: '<UdpCard', closing: '</ElCard>', correct: '</UdpCard>' },
    { opening: '<ElBadge', closing: '</UdpBadge>', correct: '</ElBadge>' },
    { opening: '<UdpBadge', closing: '</ElBadge>', correct: '</UdpBadge>' },
    { opening: '<ElButton', closing: '</UdpButton>', correct: '</ElButton>' },
    { opening: '<UdpButton', closing: '</ElButton>', correct: '</UdpButton>' },
    { opening: '<ElDialog', closing: '</UdpDialog>', correct: '</ElDialog>' },
    { opening: '<UdpDialog', closing: '</ElDialog>', correct: '</UdpDialog>' },
    { opening: '<ElDrawer', closing: '</UdpDrawer>', correct: '</ElDrawer>' },
    { opening: '<UdpDrawer', closing: '</ElDrawer>', correct: '</UdpDrawer>' },
  ];

  patterns.forEach(pattern => {
    // Find all cases where <opening> ... </closing>
    const regex = new RegExp(`${pattern.opening}([^>]*)>[\\s\\S]*?${pattern.closing}`, 'g');
    content = content.replace(regex, (match) => {
      return match.replace(pattern.closing, pattern.correct);
    });
  });

  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log(`✓ Fixed ${file}`);
  }
});

console.log('Done!');
