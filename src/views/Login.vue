<script>
import { ElMessage } from 'element-plus'
import axios from 'axios'

export default {
  data () {
    return {
      Login: {
        Name: '',
        Password: ''
      }
    }
  },
  methods: {
    ForgotPassword () {
      ElMessage.error('密码都能忘记,找管理员要重置吧,默认是123456')
    },
    async LoginFunction () {
      if (!this.Login.Name) {
        ElMessage.error('用户名不能为空')
        return
      }
      if (!this.Login.Password) {
        ElMessage.error('密码不能为空')
        return
      }
      // const response = await this.$axios(`${this.$APIUrl}Login.php`, {
      //   name: this.Login.Name,
      //   password: this.Login.Password
      // }, '登入失败')
      const response = await axios.get(`${this.$APIUrl}Login.php?name=${this.Login.Name}&password=${this.Login.Password}`)
      if (response && response.data.code === 0) {
        ElMessage.success('登入成功')
        this.$store.commit('setUserName', this.Login.Name)
        this.$store.commit('setUserID', response.data.data.id)
        this.$store.commit('setUserGroups', response.data.data.groups)
        this.$store.commit('setLoginTime', Date.now())
        if (response.data.data.groups.includes('admin')) {
          this.$router.push('/admin')
        } else {
          this.$router.push('/')
        }
      } else {
        ElMessage.error(response.data.message)
      }
    }
  }
}
</script>

<template>
  <div class="Login">
    <div class="Main">
      <div class="left"></div>
      <div class="Right">
        <el-form label-position="top" :model="Login" class="Form">
          <el-form-item>
            <h1>登录</h1>
          </el-form-item>
          <el-form-item label="用户名">
            <el-input v-model="Login.Name"/>
          </el-form-item>
          <el-form-item label="密码">
            <el-input v-model="Login.Password" show-password @keyup.enter="LoginFunction"/>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" text class="But" @click="ForgotPassword">忘记密码</el-button>
            <el-button type="primary" class="But" @click="LoginFunction">登录</el-button>
          </el-form-item>
        </el-form>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.Login {
  width: 100%;
  height: 100vh;
  background-image: linear-gradient(to left, #9c88ff, #3cadeb);
  display: flex;
  justify-content: center;
  align-items: center;

  .Main {
    width: 1100px;
    height: 550px;
    box-shadow: 0 5px 15px rgba(0, 0, 0, .8);
    display: grid;
    grid-template-columns: 2fr 1fr;

    .left {
      width: 800px;
      height: 550px;
      background-image: url("//api.elake.top/api/bing?type=img");
      background-size: cover;
    }

    .Right {
      width: 300px;
      height: 550px;
      background-color: white;
      display: flex;
      justify-content: center;
      align-items: center;

      .Form {
        margin: 10px;
        width: 100%;

        h1 {
          text-align: center;
          font: bold 30px '';
        }

        .But {
          margin: 0 auto;
          width: 200px;
        }
      }
    }
  }
}
</style>
