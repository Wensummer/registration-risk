<script setup lang="tsx">
import { onMounted, ref } from 'vue'
import { getDigitalCaptcha } from '#/api/login'

defineProps<{
  width: string,
  type: string,
  value: string,
  biyiCaptchaKey: string
}>()

const emit = defineEmits(['update:biyiCaptchaKey', 'update:value'])

const imgUrl = ref('')
const securityCode = ref('')

const getSecurityCode = () => {
  getDigitalCaptcha().then((res) => {
    let key = res.captchaId
    imgUrl.value = res.imageBase64Data
    emit('update:biyiCaptchaKey', key)
  })
}

onMounted(() => {
  getSecurityCode()
})

defineExpose({
  init: getSecurityCode
})
</script>

<template>
  <div class="security-code-wrapper" :style="{ width: width }">
    <el-input
      v-model="securityCode"
      size="large"
      placeholder="请输入验证码"
      :style="{
        width: 'calc(100% - 150px)' ,
        height: '40px'
      }"
      @input="emit('update:value', securityCode)"
    />
    <img
      :style="{
        width:  '125px',
        height:  '40px'
      }"
      :src="imgUrl"
      alt="验证码图片加载错误"
      title="点击刷新验证码"
      @click="getSecurityCode"
    />
  </div>
</template>

<style scoped lang="scss">
.security-code-wrapper {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.security-code-wrapper > img {
  height: 36px;
  margin-left: 20px;
  cursor: pointer;
}
</style>
