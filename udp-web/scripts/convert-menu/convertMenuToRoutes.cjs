const fs = require('fs');

// 读取 meunV2.json
const menuV2 = JSON.parse(fs.readFileSync('./meunV2.json', 'utf-8'));

// 构建 id -> item 映射
const itemMap = {};
menuV2.forEach(item => { itemMap[item.id] = item; });

// 找到顶级 menu1 祖先
function findRootAncestor(item) {
  let current = item;
  while (current.parentId !== '0') {
    const parent = itemMap[current.parentId];
    if (!parent) break;
    current = parent;
  }
  return current;
}

// 转换为 singleRoutes 格式
const routes = [];

menuV2.forEach(item => {
  // 跳过目录 (menu1) 和按钮 (button)
  if (item.type === 'menu1' || item.type === 'button') return;
  // 跳过没有 name 或 component 的项
  if (!item.name || !item.component) return;

  // 拼接路径：顶级祖先 url + 当前项 url
  const root = findRootAncestor(item);
  const basePath = root.url.startsWith('/') ? root.url : '/' + root.url;
  const path = basePath + '/' + item.url;

  const isNonMenu = item.type === 'non-menu';

  routes.push({
    path,
    name: item.name,
    meta: {
      title: item.title || '',
      ...(isNonMenu ? { hideInMenu: true, hideInTab: true } : {})
    },
    component: item.component
  });
});

// 按路径排序
routes.sort((a, b) => a.path.localeCompare(b.path));

// 生成 JS 文件内容
let routesStr = '';
routes.forEach((route, index) => {
  routesStr += '  {\n';
  routesStr += `    path: '${route.path}',\n`;
  routesStr += `    name: '${route.name}',\n`;
  routesStr += `    meta: {\n`;
  routesStr += `      title: '${route.meta.title}'`;
  if (route.meta.hideInMenu) {
    routesStr += `,\n      hideInMenu: true`;
  }
  if (route.meta.hideInTab) {
    routesStr += `,\n      hideInTab: true`;
  }
  routesStr += `\n    },\n`;
  routesStr += `    component: () => import('../${route.component}')\n`;
  routesStr += `  }${index < routes.length - 1 ? ',' : ''}\n`;
});

const fileContent = `const singleRoutes = [
${routesStr}];

export { singleRoutes };
`;

fs.writeFileSync('./singleRoutes_generated.js', fileContent, 'utf-8');
console.log(`转换完成！输出文件: singleRoutes_generated.js`);
console.log(`共生成 ${routes.length} 条路由`);
