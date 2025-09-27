<script>
import { ElMessage } from 'element-plus'

export default {
  created () {
    const currentTime = Date.now()
    const expirationTime = 24 * 60 * 60 * 1000
    if (currentTime - this.$store.state.LoginTime > expirationTime) {
      ElMessage.error('请先登录')
      this.$router.push('/login')
    }
  }
}
</script>

<template>
  <router-view/>
</template>
