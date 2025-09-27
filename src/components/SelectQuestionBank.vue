<script>
export default {
  name: 'SelectQuestionBank',
  data () {
    return {
      QuestionBank: [],
      QuestionBankLoading: false
    }
  },
  methods: {
    async LoadQuestionBank (query) {
      this.QuestionBankLoading = true
      const response = await this.$axios(`${this.$APIUrl}List/QuestionBank.php`, {
        name: query
      }, '题库获取失败')
      if (response && response.code === 0) {
        this.QuestionBank = response.data.map(Item => ({
          id: Item.id,
          value: Item.id,
          label: Item.name
        }))
      } else {
        this.$message.error(response.message)
      }
      this.QuestionBankLoading = false
    }
  },
  async created () {
    await this.LoadQuestionBank()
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
    placeholder="请选择题库"
    :remote-method="LoadQuestionBank"
    :loading="QuestionBankLoading">
    <el-option
      v-for="item in QuestionBank"
      :key="item.id"
      :label="item.label"
      :value="item.value"/>
  </el-select>
</template>
