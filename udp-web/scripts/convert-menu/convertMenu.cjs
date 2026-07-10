const fs = require('fs');

// 读取 meunV2.json
const menuV2 = JSON.parse(fs.readFileSync('./meunV2.json', 'utf-8'));

// type 映射到 menuType
// button -> 2 (按钮)
// menu1 -> 0 (目录)
// menu2 -> 1 (菜单)
// non-menu -> 1 (隐藏菜单)
function mapTypeToMenuType(type) {
  const typeMap = {
    'button': 2,
    'menu1': 0,
    'menu2': 1,
    'non-menu': 1
  };
  return typeMap[type] ?? 1;
}

// 根据 menuType 生成默认 target
function getDefaultTarget(menuType) {
  return '主窗口';
}

// 生成 parentCodes
function generateParentCodes(item, parentMap) {
  if (item.parentId === '0') {
    return '0';
  }
  const parent = parentMap[item.parentId];
  if (!parent) {
    return '0';
  }
  const parentCodes = generateParentCodes(parent, parentMap);
  return `${parentCodes},${item.parentId}`;
}

// 转换单个菜单项
function convertItem(item, parentMap) {
  const menuType = mapTypeToMenuType(item.type);
  const isNonMenu = item.type === 'non-menu';
  let menuName = item.title || item.name || '';
  // 详情页（non-menu）menuName 后面加"详情"
  if (isNonMenu) {
    menuName = menuName + '详情';
  }
  return {
    id: item.id,
    menuName: menuName,
    icon: item.icon || '',
    url: menuType === 0 ? '' : (item.url || ''),  // menuType=0 (目录) 不需要 url
    target: getDefaultTarget(item.type),
    parentId: item.parentId,
    menuType: menuType,
    permissionCode: item.permissionCode || null,
    permissionType: item.type === 'button' ? (item.permissionCode?.split('.').pop() || '') : '',
    orderBy: item.orderby || 1,
    visual: item.type === 'non-menu' ? 1 : 0,
    menuStyle: 0,
    remarks: '',
    stopUse: 0,
    parentCodes: generateParentCodes(item, parentMap),
    applicationId: null,
    createUser: '1',
    updateUser: null,
    createTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
    updateTime: new Date().toISOString().replace('T', ' ').slice(0, 19),
    tenantId: '901476427991265281',
    children: [],
    hasChildren: false,
    businessPermission: null,
    labels: []
  };
}

// 将扁平数组转换为树形结构
function buildTree(flatList) {
  // 先创建 id -> item 的映射
  const parentMap = {};
  flatList.forEach(item => {
    parentMap[item.id] = item;
  });

  // 转换所有项
  const convertedMap = {};
  flatList.forEach(item => {
    convertedMap[item.id] = convertItem(item, parentMap);
  });

  // 构建树形结构
  const rootItems = [];
  flatList.forEach(item => {
    const converted = convertedMap[item.id];
    if (item.parentId === '0' || !convertedMap[item.parentId]) {
      // 根节点
      rootItems.push(converted);
    } else {
      // 添加到父节点的 children
      const parent = convertedMap[item.parentId];
      if (!parent.children) {
        parent.children = [];
      }
      parent.children.push(converted);
      parent.hasChildren = true;
    }
  });

  // 按 orderBy 排序
  function sortByOrder(arr) {
    arr.sort((a, b) => (a.orderBy || 0) - (b.orderBy || 0));
    arr.forEach(item => {
      if (item.children && item.children.length > 0) {
        sortByOrder(item.children);
      }
    });
  }
  sortByOrder(rootItems);

  // 处理 URL：子菜单拼接父菜单路径
  function processUrl(items, parentUrl = '') {
    items.forEach(item => {
      // 如果 url 不是以 / 开头且有父路径，则拼接
      if (item.url && !item.url.startsWith('/')) {
        if (parentUrl) {
          const cleanParentUrl = parentUrl.endsWith('/') ? parentUrl.slice(0, -1) : parentUrl;
          item.url = cleanParentUrl + '/' + item.url;
        }
      }
      // 递归处理子菜单
      if (item.children && item.children.length > 0) {
        // 使用原始 url 作为子菜单的父路径（拼接前）
        const childParentUrl = item.url.startsWith('/') ? item.url : (parentUrl ? (parentUrl.endsWith('/') ? parentUrl.slice(0, -1) : parentUrl) + '/' + item.url : '');
        processUrl(item.children, childParentUrl);
      }
    });
  }
  processUrl(rootItems);

  // 将 visual=1 (non-menu) 的菜单移到顶级目录的 children 最后，并拉平嵌套结构
  function moveVisual1ToRoot(rootItem) {
    const visual1Items = [];

    // 递归收集 visual=1 的菜单项，并拉平嵌套
    function collectVisual1(items, parentItem) {
      const toRemove = [];
      items.forEach((item, index) => {
        if (item.visual === 1 && item.menuType !== 0) {
          visual1Items.push(item);
          toRemove.push(index);
        } else if (item.children && item.children.length > 0) {
          collectVisual1(item.children, item);
        }
      });
      // 从后往前删除，避免索引问题
      toRemove.reverse().forEach(index => {
        items.splice(index, 1);
      });
      // 更新 hasChildren
      if (parentItem && items.length === 0) {
        parentItem.hasChildren = false;
      }
    }

    // 收集所有子菜单中的 visual=1 项
    if (rootItem.children && rootItem.children.length > 0) {
      rootItem.children.forEach(child => {
        if (child.children && child.children.length > 0) {
          collectVisual1(child.children, child);
        }
      });
    }

    // 将 visual=1 的项添加到顶级目录的 children 最后
    visual1Items.forEach(item => {
      // 更新 parentId 和 parentCodes
      item.parentId = rootItem.id;
      item.parentCodes = '0,' + rootItem.id;
      // 清空 children，拉平结构
      item.children = [];
      item.hasChildren = false;
      rootItem.children.push(item);
    });

    // 更新顶级目录的 hasChildren
    if (rootItem.children.length > 0) {
      rootItem.hasChildren = true;
    }
  }

  // 对每个顶级目录执行移动操作
  rootItems.forEach(rootItem => {
    if (rootItem.menuType === 0) {
      moveVisual1ToRoot(rootItem);
    }
  });

  return rootItems;
}

// 执行转换
const menuV3 = buildTree(menuV2);

// 写入 meunV3_converted.json
fs.writeFileSync('./meunV3_converted.json', JSON.stringify(menuV3, null, 4), 'utf-8');

console.log('转换完成！输出文件: meunV3_converted.json');
console.log(`原始菜单项数量: ${menuV2.length}`);
console.log(`根菜单数量: ${menuV3.length}`);
