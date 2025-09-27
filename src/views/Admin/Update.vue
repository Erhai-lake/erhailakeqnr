<script>
import AdminFramework from '@/components/AdminFramework.vue'
import { ElMessage } from 'element-plus'

export default {
  data () {
    return {
      Time: '',
      Item: [],
      Main: false,
      Page: 1,
      Total: 10
    }
  },
  components: { AdminFramework },
  methods: {
    async FetchData () {
      this.Main = false
      const response = await this.$axios(`${this.$APIUrl}List/UpdateLog.php`, {
        id: this.Page
      }, '更新日志获取失败')
      if (response && response.code === 0) {
        ElMessage.success('更新日志获取成功')
        this.Time = response.data.Time
        this.Item = response.data.Item
        if (response.data.Type === 'Main') {
          this.Main = true
        }
        this.Total = response.Total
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
    }
  },
  async created () {
    await this.FetchData()
  }
}
</script>

<template>
  <AdminFramework>
    <el-card>
      <template #header>
        <div>
          <span>更新日志</span>
          <el-button style="margin: 0 10px;" type="success" text>{{ Time }}</el-button>
          <el-button style="margin: 0 10px;" type="danger" text bg v-if="Main">重要</el-button>
          <el-button style="margin: 0 10px;" type="primary" text>{{ Item.length }} 条</el-button>
        </div>
      </template>
      <div>
        <div
          v-for="(I, Index) in Item"
          :key="Index">
          <el-text>
            <el-button type="success" text bg style="margin: 5px;" v-if="I.Type === '新增'">{{ I.Type }}</el-button>
            <el-button type="danger" text bg style="margin: 5px;" v-if="I.Type === '修复'">{{ I.Type }}</el-button>
            <el-button type="warning" text bg style="margin: 5px;" v-if="I.Type === '调整'">{{ I.Type }}</el-button>
            {{ I.Name }}
          </el-text>
        </div>
      </div>
      <template #footer>
        <div style="display:flex;justify-content:center;">
          <el-pagination
            v-model:current-page="Page"
            :page-size=1
            background
            layout="prev, pager, next"
            :total="Total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"/>
        </div>
      </template>
    </el-card>
  </AdminFramework>
</template>
