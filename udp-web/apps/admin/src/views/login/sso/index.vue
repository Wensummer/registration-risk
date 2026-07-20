<script setup lang="ts">
import { ssoLoginAuthApi } from '#/api/login';
import { ElMessage } from 'element-plus';
import {onBeforeMount} from "vue";
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '#/store';
import { preferences } from '@udp/preferences';

const router = useRouter();
const route = useRoute();

const authStore = useAuthStore();

const ssoLoginAuth = async () => {
  try {
    const centerToken = route.query.centerToken as string;
    if (!centerToken) {
      router.replace('/auth/login');
      return
    }
    const res = await ssoLoginAuthApi({
      centerToken
    })
    authStore.authLogin(res, () => {
      router.replace(preferences.app.defaultHomePath)
    });
  } catch (err) {
    ElMessage.error(err?.msg || '登录失败');
    router.replace('/auth/login');
  }
}

onBeforeMount(() => {
  ssoLoginAuth();
})
</script>
