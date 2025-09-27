import axios from 'axios'
import { ElMessage } from 'element-plus'

const AxiosPlugin = {
  install (Vue) {
    Vue.config.globalProperties.$axios = async function (url, params, errorMessage) {
      try {
        const text = `${Date.now()}||${this.$store.state.UserGroups.join(',')}||${this.$store.state.LoginTime}`
        const response = await axios.get(url, {
          params: params,
          headers: {
            Authorization: `Basic ${btoa(encodeURIComponent(text))}`
          }
        })
        return response.data
      } catch (error) {
        if (error.response) {
          ElMessage.error(errorMessage + ': ' + error.response.data)
        } else if (error.request) {
          ElMessage.error(errorMessage + ': ' + '请求没有收到响应.')
        } else {
          ElMessage.error(errorMessage + ': ' + '请求出现错误.')
        }
        throw error
      }
    }
  }
}
export default AxiosPlugin
