<script>
import AdminFramework from '@/components/AdminFramework.vue'
import { ElMessage } from 'element-plus'
import SelectGroupsList from '@/components/SelectGroupsList.vue'

export default {
  components: {
    SelectGroupsList,
    AdminFramework
  },
  data () {
    return {
      UserList: [],
      NoData: false,
      Retrieval: {
        Groups: [],
        Name: ''
      },
      Page: 1,
      PageSize: 10,
      Total: 10
    }
  },
  methods: {
    // 获取列表
    async FetchData () {
      if (this.Retrieval.Groups === undefined) {
        this.Retrieval.Groups = ''
      }
      const response = await this.$axios(`${this.$APIUrl}List/Storage.php`, {
        questionnaireid: this.$route.params.QuestionnaireID,
        name: this.Retrieval.Name,
        group: this.Retrieval.Groups,
        page: this.Page,
        pagesize: this.PageSize
      }, '列表获取失败')
      if (response && response.code === 0) {
        this.NoData = false
        ElMessage.success('列表获取成功')
        this.UserList = response.data
        this.Total = response.total
      } else {
        this.NoData = true
        this.UserList = []
        ElMessage.error(response.message)
      }
    },
    Open (id) {
      this.$router.push(`/admin/questionnaire/${this.$route.params.QuestionnaireID}/${id}`)
    },
    // 分页
    async handleSizeChange () {
      await this.FetchData()
    },
    async handleCurrentChange () {
      await this.FetchData()
    }
  },
  async created () {
    await this.FetchData()
  }
}
</script>

<template>
  <AdminFramework>
    <div class="Tool">
      <!--筛选用户-->
      <div style="display:flex;">
        <SelectGroupsList v-model="Retrieval.Groups" style="margin-right: 20px;"/>
        <el-input
          style="margin-right: 10px;"
          v-model="Retrieval.Name"
          placeholder="输入用户名"/>
        <el-button style="margin-right: 10px;" type="primary" @click="FetchData">筛选</el-button>
      </div>
      <div></div>
      <div>
        <el-button
          type="primary"
          @click="this.$router.push('/admin/questionnaire')">返回
        </el-button>
      </div>
    </div>

    <div class="Browse">
      <!--表头-->
      <div class="Item Head">
        <div>编号</div>
        <div>用户名</div>
        <div>用户组</div>
        <div>分数</div>
        <div>更多</div>
      </div>
      <!--表项-->
      <div>
        <div class="Item" v-for="user in UserList" :key="user.id">
          <div>{{ user.id }}</div>
          <div>{{ user.users }}</div>
          <div>{{ user.groups }}</div>
          <div>{{ user.score }}</div>
          <div>
            <el-button type="primary" @click="Open(user.id)">查看</el-button>
          </div>
        </div>
        <el-empty description="无数据" v-if="NoData"/>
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
  </AdminFramework>
</template>

<style scoped lang="less">
.Tool {
  margin-top: 20px;
  padding: 0 20px;
  display: grid;
  grid-template-columns: auto 1fr auto;
}

.Browse {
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
