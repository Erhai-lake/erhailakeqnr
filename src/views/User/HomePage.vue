<script>
import UserFramework from '@/components/UserFramework.vue'
import { ElMessage } from 'element-plus'

export default {
  components: { UserFramework },
  data () {
    return {
      QuestionnaireList: [],
      Dialog: false,
      id: ''
    }
  },
  methods: {
    // 获取问卷列表
    async FetchData () {
      const response = await this.$axios(`${this.$APIUrl}List/UserQuestionnaire.php`, {
        groups: this.$store.state.UserGroups.join(',')
      }, '问卷列表获取失败')
      if (response && response.code === 0) {
        ElMessage.success('问卷列表获取成功')
        this.QuestionnaireList = response.data
      } else {
        ElMessage.error(response.message)
      }
    },
    async StartTheExam (id) {
      const response = await this.$axios(`${this.$APIUrl}Num/Questionnaire.php`, {
        id: id
      }, '问卷列表获取失败')
      if (response && response.code === 0) {
        if (response.data.state === '正常') {
          this.Dialog = true
          this.id = id
        } else {
          ElMessage.error('猴急啥,考试还没开始呢!')
        }
      } else {
        ElMessage.error(response.message)
      }
    },
    Confirm () {
      this.Dialog = false
      this.$router.push(`/${this.id}`)
    }
  },
  async created () {
    await this.FetchData()
  }
}
</script>

<template>
  <UserFramework>
    <!--问卷列表-->
    <div class="Main">
      <div
        class="Item"
        v-for="Questionnaire in QuestionnaireList"
        :key="Questionnaire.id"
        @click="StartTheExam(Questionnaire.id)">
        <el-image class="Img" :src="`${this.$ImgUrl}?id=${Questionnaire.id}`"/>
        <div class="Title">
          <el-text truncated>{{ Questionnaire.name }}</el-text>
        </div>
      </div>
      <el-dialog
        v-model="Dialog"
        title="确认进入考试么?"
        draggable
        center
        destroy-on-close>
        <p style="text-align: center;">在考试界面,禁止复制,切屏,打开控制台等操作,如需切屏,请先点击右上角锁定试卷</p>
        <template #footer>
          <el-button type="primary" @click="Dialog = false">取消</el-button>
          <el-button type="success" @click="Confirm">确认进入</el-button>
        </template>
      </el-dialog>
    </div>
  </UserFramework>
</template>

<style scoped lang="less">
.Main {
  padding: 30px;
  margin-top: 10px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
  gap: 10px;

  .Item:hover {
    box-shadow: rgba(0, 0, 0, 0.35) 0 5px 15px;
  }

  .Item {
    width: 300px;
    height: fit-content;
    border-radius: 10px;
    background: #fff;
    cursor: pointer;
    transition: all 0.5s;
    box-shadow: rgba(0, 0, 0, 0.35) 0 0 3px;

    .Img {
      width: 100%;
      height: 187px;
      border-radius: 10px 10px 0 0;
    }

    .Title {
      margin-top: 10px;
      padding: 0 10px;
      font-size: 20px;
      font-weight: bold;
      text-align: center;
    }
  }
}
</style>
