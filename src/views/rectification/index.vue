<script setup lang="ts">
import { MainContainer } from '#/components/main-container';

defineOptions({ name: 'Rectification' });
</script>

<template>
  <MainContainer title="整改工单">
    <el-empty description="页面骨架已就绪，待接入下发、核查、回传、复核和销号流程" />
  </MainContainer>
</template>
