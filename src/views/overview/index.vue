<script setup lang="ts">
import { MainContainer } from '#/components/main-container';

defineOptions({ name: 'Overview' });
</script>

<template>
  <MainContainer title="监管总览">
    <el-empty description="页面骨架已就绪，待接入宏观、中观、微观分析接口" />
  </MainContainer>
</template>
