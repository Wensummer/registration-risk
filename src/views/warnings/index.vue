<script setup lang="ts">
import { MainContainer } from '#/components/main-container';

defineOptions({ name: 'Warnings' });
</script>

<template>
  <MainContainer title="风险预警">
    <el-empty description="页面骨架已就绪，待接入预警列表、证据链和处置入口" />
  </MainContainer>
</template>
