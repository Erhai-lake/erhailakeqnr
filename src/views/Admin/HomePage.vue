<script>
import QuickJump from '@/components/QuickJump.vue'
import { ElMessage } from 'element-plus'
import AdminFramework from '@/components/AdminFramework.vue'

export default {
  components: {
    AdminFramework,
    QuickJump
  },
  data () {
    return {
      Name: this.$store.state.UserName,
      questionnaire: '',
      questionbank: ''
    }
  },
  methods: {
    // 获取数据
    async FetchData () {
      const response = await this.$axios(`${this.$APIUrl}Num/Home.php`, {}, '数据获取失败')
      if (response && response.code === 0) {
        ElMessage.success('数据获取成功')
        this.questionnaire = response.data.questionnaire
        this.questionbank = response.data.questionbank
      } else {
        ElMessage.error(response.message)
      }
    }
  },
  async created () {
    await this.FetchData()
  }
}
</script>

<template>
  <AdminFramework>
    <div class="Information">
      <div class="HeadSculpture"></div>
      <div>你好 {{ Name }} Bug修完了么！</div>
      <div></div>
      <div class="Item">
        <div>问卷数</div>
        <div>{{ questionnaire }}</div>
      </div>
      <div class="Item">
        <div>题库数</div>
        <div>{{ questionbank }}</div>
      </div>
    </div>
    <!--快速跳转-->
    <QuickJump v-if="this.QuickJump"/>
  </AdminFramework>
</template>

<style scoped lang="less">
.Information {
  padding: 20px;
  display: grid;
  grid-template-columns: 72px auto 1fr auto auto;
  grid-column-gap: 20px;
  align-items: center;

  .HeadSculpture {
    width: 72px;
    height: 72px;
    border-radius: 100px;
    background: url("@/assets/Erhai_lake.jpg") no-repeat 100% 100%/100% 100%;
  }

  .Item {
    color: #747475;
    display: flex;
    flex-direction: column;
    align-items: center;
  }
}
</style>
