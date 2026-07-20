<script setup lang="ts">
const treeProps = {
  label: 'label',
  children: 'children',
  isLeaf: 'leaf',
};

const loadNode = (node: any, resolve: any) => {
  switch (node.level) {
    case 0: {
      resolve([
        { label: '应用1', leaf: true },
        { label: '应用2', leaf: true },
        { label: '应用3', leaf: true },
      ]);

      break;
    }
    case 1: {
      resolve([
        { label: 'web端', leaf: true },
        { label: '移动端', leaf: true },
      ]);

      break;
    }
    case 2: {
      resolve([
        { label: '菜单1', leaf: true },
        { label: '菜单2', leaf: true },
        { label: '菜单3', leaf: true },
      ]);

      break;
    }
    // No default
  }
};
</script>

<template>
  <div>
    <el-tree :load="loadNode" lazy :props="treeProps" />
  </div>
</template>

<style scoped lang="scss"></style>
