<script>
export default {
  name: 'SelectGroupsList',
  data () {
    return {
      GroupsList: [],
      GroupsLoading: false
    }
  },
  methods: {
    async LoadGroups (query) {
      this.GroupsLoading = true
      const response = await this.$axios(`${this.$APIUrl}List/Groups.php`, {
        name: query
      }, '用户组获取失败')
      if (response && response.code === 0) {
        this.GroupsList = response.data.map(Item => ({
          id: Item.id,
          value: Item.name
        }))
      } else {
        this.$message.error(response.message)
      }
      this.GroupsLoading = false
    }
  },
  async created () {
    await this.LoadGroups()
  }
}
</script>

<template>
  <el-select
    style="width: 400px;"
    multiple
    filterable
    remote
    collapse-tags
    placeholder="请选择用户组"
    :remote-method="LoadGroups"
    :loading="GroupsLoading">
    <el-option
      v-for="item in GroupsList"
      :key="item.id"
      :label="item.value"
      :value="item.value"/>
  </el-select>
</template>
