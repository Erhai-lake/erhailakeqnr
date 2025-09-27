<script>
import { ElMessage } from 'element-plus'

export default {
  name: 'QuickJump',
  data () {
    return {
      QuickJumpList: [],
      NoData: false
    }
  },
  async created () {
    const response = await this.$axios(`${this.$APIUrl}List/QuickJump.php`, {}, '快捷跳转列表获取失败')
    if (response && response.code === 0) {
      this.NoData = false
      ElMessage.success('快捷跳转列表获取成功')
      this.QuickJumpList = response.data
    } else {
      this.NoData = true
      this.QuickJumpList = []
      ElMessage.error(response.message)
    }
  }
}
</script>

<template>
  <el-card header="快速跳转" shadow="hover">
    <div class="QuickJump">
      <a v-for="{icon, id, text, url} in QuickJumpList" :key="id" :href="url" target="_blank">
        <el-card class="Item" shadow="hover">
          <icon :type="icon" class="Icon"></icon>
          <p>{{ text }}</p>
        </el-card>
      </a>
    </div>
    <el-empty description="无数据" v-if="NoData"/>
  </el-card>
</template>

<style scoped lang="less">
.QuickJump {
  padding: 20px;
  display: grid;
  grid-template-columns: repeat(5, 1fr);

  a {
    text-decoration: none;
    color: #000;

    .Item {
      text-align: center;
      font-size: 18px;
      font-weight: bold;
      cursor: pointer;

      .Icon {
        font-size: 64px;
      }

      p {
        margin-top: 10px;
      }
    }
  }
}
</style>
