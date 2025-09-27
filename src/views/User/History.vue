<script>
import UserFramework from '@/components/UserFramework.vue'
import { ElMessage } from 'element-plus'

export default {
  components: { UserFramework },
  data () {
    return {
      HistoryList: [],
      Page: 1,
      PageSize: 10,
      Total: 10
    }
  },
  methods: {
    // 获取问卷列表
    async FetchData () {
      const response = await this.$axios(`${this.$APIUrl}List/History.php`, {
        name: this.$store.state.UserName,
        page: this.Page,
        pagesize: this.PageSize
      }, '历史列表获取失败')
      if (response && response.code === 0) {
        ElMessage.success('历史列表获取成功')
        this.HistoryList = response.data
        this.Total = response.total
      } else {
        ElMessage.error(response.message)
      }
    },
    // 分页
    async handleSizeChange () {
      await this.FetchData()
    },
    async handleCurrentChange () {
      await this.FetchData()
    },
    async Open (Id) {
      const response = await this.$axios(`${this.$APIUrl}Num/Questionnaire.php`, {
        id: Id.split('|')[0]
      }, '问卷列表获取失败')
      if (response && response.code === 0) {
        if (response.data.state === '过期') {
          this.$router.push(`/history/${Id}`)
        } else {
          ElMessage.error('还没到时间呢,咱不着急哈~')
        }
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
  <UserFramework>
    <div class="History">
      <!--表头-->
      <div class="Item Head">
        <div>名称</div>
        <div>提交时间</div>
        <div>违规次数</div>
        <div>分数</div>
        <div>更多</div>
      </div>
      <!--表项-->
      <div>
        <div class="Item" v-for="History in HistoryList" :key="History.id">
          <div>{{ History.name }}</div>
          <div>{{ History.time }}</div>
          <div>{{ History.violation }}</div>
          <div>{{ History.score }}</div>
          <div>
            <el-button type="primary" @click="Open(`${History.id}|${History.storageid}`)">查看</el-button>
          </div>
        </div>
        <el-pagination
          class="Pagination"
          v-model:current-page="Page"
          v-model:page-size="PageSize"
          :page-sizes="[10, 20, 30, 40, 50, 60, 70, 80, 90, 100]"
          background
          layout="sizes, prev, pager, next"
          :total="Total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"/>
      </div>
    </div>
  </UserFramework>
</template>

<style scoped lang="less">
.History {
  margin: 20px;
  padding: 20px;
  background: #fff;

  .Item {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    text-align: center;
    transition: all 0.15s;

    div {
      padding: 10px;
      border: 1px solid #F0F0F0;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }

  .Item:hover {
    background: #FAFAFA;
  }

  .Head {
    background: #FAFAFA;
  }

  .Pagination {
    margin-top: 20px;
    display: flex;
    justify-content: center;
  }
}
</style>
