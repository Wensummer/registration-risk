/**
 * 过滤树形数据，保留符合条件的节点及其祖先节点
 * @param {Array} nodes - 树节点数组（每个节点应有 children 属性）
 * @param {Function} predicate - 判断函数，返回 true 表示节点符合条件
 * @returns {Array} 过滤后的新树
 */
export function filterTree(nodes: any[], predicate: (node: any) => boolean) {
  return nodes.reduce((acc, node) => {
    // 1. 递归过滤子节点
    const filteredChildren = node.children
      ? filterTree(node.children, predicate)
      : [];

    // 2. 判断当前节点是否应保留
    //    保留条件：节点本身符合条件，或其子节点中有保留的节点
    if (predicate(node) || filteredChildren.length > 0) {
      // 浅拷贝节点，避免修改原对象；同时更新 children 为过滤后的结果
      acc.push({
        ...node,
        children: filteredChildren
      });
    }

    return acc;
  }, []);
}

/**
 * 在树中查找指定节点，返回其浅拷贝
 * @param {Array} nodes - 树节点数组
 * @param {Function|*} predicate - 可以是判断函数，也可以是直接要匹配的 id（简化版）
 * @param {string} idField - 当 predicate 不是函数时，用于匹配的字段名
 * @returns {Object|null} 节点的浅拷贝，未找到则返回 null
 */
export function findNodeShallow(nodes: any[], predicate: (node: any) => boolean | string, idField = 'id') {
  // 统一处理 predicate：如果不是函数，则视为按 idField 匹配值
  const matcher = typeof predicate === 'function'
    ? predicate
    : (node: any) => node[idField] === predicate;

  for (const node of nodes) {
    if (matcher(node)) {
      // 返回浅拷贝：只拷贝对象自身可枚举属性
      return node;
    }
    if (node.children && node.children.length) {
      const found: any = findNodeShallow(node.children, matcher, idField);
      if (found) return found;
    }
  }
  return null;
}

/**
 * 检查 node 的直接子节点中是否包含目标 id，是则返回 node 作为父节点
 */
function findDirectParent(node: any, targetId: string, idField: string, childrenField: string): any {
  const children = node[childrenField];
  if (!children) return null;
  for (const child of children) {
    if (child[idField] === targetId) {
      return node;
    }
  }
  return null;
}

/**
 * 在树中查找指定节点的直接父节点
 * @param {Array} nodes - 树节点数组
 * @param {*} targetId - 目标节点 id
 * @param {string} idField - id 字段名，默认 'id'
 * @param {string} childrenField - 子节点字段名，默认 'children'
 * @returns {Object|null} 父节点对象，若未找到或为根节点则返回 null
 */
export function findParent(nodes: any[], targetId: string, idField = 'id', childrenField = 'children'): any {
  for (const node of nodes) {
    // 检查当前节点的子节点中是否包含目标节点
    const direct = findDirectParent(node, targetId, idField, childrenField);
    if (direct) return direct;
    // 递归在子节点中查找
    if (node[childrenField] && node[childrenField].length > 0) {
      const result = findParent(node[childrenField], targetId, idField, childrenField);
      if (result) return result;
    }
  }
  return null;
}

/**
 * 将树形数组数据扁平化为一维数组（递归深度优先）
 * @param {Array} tree - 树形数组数据，每个节点应包含 children 属性
 * @param {string} childrenField - 子节点字段名，默认为 'children'
 * @returns {Array} 扁平化后的节点数组（原节点引用，未拷贝）
 */
export function flattenTreeRecursive(tree: any[], childrenField = 'children'): any[] {
  const result: any[] = [];

  function traverse(nodes: any[]) {
    for (const node of nodes) {
      result.push(node); // 将当前节点加入结果
      if (node[childrenField] && node[childrenField].length) {
        traverse(node[childrenField]); // 递归处理子节点
      }
    }
  }

  traverse(tree);
  return result;
}
