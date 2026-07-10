<script setup lang="ts">
// fjl modify
import { onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '#/store/auth';

const router = useRouter();
const authStore = useAuthStore();
const screenUrl = import.meta.env.VITE_SCREEN_URL;
const loading = ref(true);
const iframeRef = ref<HTMLIFrameElement>();

const handleMessage = (event: MessageEvent) => {
  if (event.data?.type === 'goBackstage') {
    router.push('/navHome');
  } else if (event.data?.type === 'logout') {
    authStore.logout();
  } else if (event.data?.type === 'screenReady') {
    loading.value = false;
  }
};

onMounted(() => {
  window.addEventListener('message', handleMessage);
});

onUnmounted(() => {
  window.removeEventListener('message', handleMessage);
});
</script>

<template>
  <div v-loading="loading" class="screen-container" element-loading-text="加载中..."
    element-loading-background="rgba(0, 0, 0, 0.8)">
    <iframe ref="iframeRef" :src="screenUrl" frameborder="0" class="screen-iframe" />
  </div>
</template>

<style scoped>
.screen-container {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.8);

  .screen-iframe {
    width: 100%;
    height: 100%;
    border: none;
    background: rgba(0, 0, 0, 0.8);
  }
}
</style>
