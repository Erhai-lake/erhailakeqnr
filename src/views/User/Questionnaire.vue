<script>
import { ElMessage } from 'element-plus'
import '@/assets/developer'
import dayjs from 'dayjs'

export default {
  data () {
    return {
      Loading: false,
      QuestionBankNewTopic: {
        Id: '',
        Type: '',
        Index: '',
        Score: '',
        Topic: '',
        Option: [],
        Answer: [],
        Answerarr: {}
      },
      Time: {
        Start: ''
      },
      EndTime: 999999999999999,
      Page: 1,
      Total: 1,
      Display: true,
      Focus: false,
      Violation: 0,
      Violationfw: 0,
      Lockfw: 0,
      state: true
    }
  },
  mounted () {
    window.addEventListener('focus', this.handleWindowFocus)
    window.addEventListener('blur', this.handleWindowBlur)
  },
  unmounted () {
    window.removeEventListener('focus', this.handleWindowFocus)
    window.removeEventListener('blur', this.handleWindowBlur)
  },
  methods: {
    // 获取每题的数据
    async FetchData () {
      const response = await this.$axios(`${this.$APIUrl}List/Topic.php`, {
        id: this.$route.params.id,
        page: this.Page,
        pagesize: 1
      }, '题目列表获取失败')
      if (response && response.code === 0) {
        ElMessage.success('题目获取成功')
        this.QuestionBankNewTopic.Id = response.data[0].id
        this.QuestionBankNewTopic.Type = response.data[0].type
        this.QuestionBankNewTopic.Index = response.data[0].index
        this.QuestionBankNewTopic.Score = response.data[0].score
        this.QuestionBankNewTopic.Topic = response.data[0].topic
        this.QuestionBankNewTopic.Option = response.data[0].option.split(',').map(item => {
          return item.split('|:|')
        })
        this.Total = response.total
      } else {
        ElMessage.error(response.message)
      }
      this.QuestionBankNewTopic.Answer = []
      if (response.data[0].type === '填空题') {
        if (this.QuestionBankNewTopic.Answerarr[response.data[0].id]) {
          this.QuestionBankNewTopic.Answer = this.QuestionBankNewTopic.Answerarr[response.data[0].id].split('||')
        }
      } else {
        if (this.QuestionBankNewTopic.Answerarr[response.data[0].id]) {
          this.QuestionBankNewTopic.Answer = this.QuestionBankNewTopic.Answerarr[response.data[0].id].split(',')
        }
      }
    },
    // 下/上一题
    async handleCurrentChange () {
      await this.FetchData()
    },
    // 提交问卷
    async Submit () {
      if (!this.state) {
        ElMessage.warning('非法请求!')
        this.$router.push('/')
        return
      }
      this.Loading = true
      const response = await this.$axios(`${this.$APIUrl}New/QuestionnaireSubmit.php`, {
        questionnaireid: this.$route.params.id,
        users: this.$store.state.UserName,
        groups: this.$store.state.UserGroups.join(','),
        startingtime: this.Time.Start,
        submissiontime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        violation: this.Violation,
        content: btoa(encodeURIComponent(JSON.stringify(this.QuestionBankNewTopic.Answerarr)))
      }, '提交失败')
      if (response && response.code === 0) {
        ElMessage.success(response.data)
        ElMessage.warning('成绩和解析将会在考试结束后,显示在历史记录中')
        this.$router.push('/')
      } else {
        if (response.code === 2) {
          this.$router.push('/')
          ElMessage.error(response.message)
        } else {
          ElMessage.error(response.message)
        }
      }
      this.Loading = false
    },
    // 编织答案
    Input (id) {
      this.QuestionBankNewTopic.Answerarr[id] = this.QuestionBankNewTopic.Answer.join(',')
    },
    Input2 (id) {
      this.QuestionBankNewTopic.Answerarr[id] = this.QuestionBankNewTopic.Answer.join('||')
    },
    // 锁定
    Lock () {
      this.Display = !this.Display
      if (this.Display) {
        this.Lockfw -= 1
      }
    },
    // 焦点
    handleWindowFocus () {
      if (!this.Display) {
        this.Focus = false
        ElMessage.error('考试时禁止切屏,如有需要,请先锁定问卷')
        if (this.Violationfw <= 0) {
          ElMessage.error('违规次数到底上限,自动提交!')
          this.Submit()
        } else {
          ElMessage.error('自动提交次数:' + this.Violationfw + '次')
        }
      }
    },
    handleWindowBlur () {
      if (!this.Display) {
        this.Focus = true
        this.Violation += 1
        this.Violationfw -= 1
      }
    },
    async Countdown () {
      const response = await this.$axios(`${this.$APIUrl}Num/Questionnaire.php`, {
        id: this.$route.params.id
      }, '计时获取失败')
      if (response && response.code === 0) {
        if (response.data.state !== '正常') {
          this.state = false
          ElMessage.warning('非法请求!')
          this.$router.push('/')
        }
        this.Time.Start = dayjs().format('YYYY-MM-DD HH:mm:ss')
        this.Lock()
        await this.FetchData()
        this.EndTime = dayjs.unix(response.data.endDate).toDate()
        this.Violationfw = response.data.violation
        this.Lockfw = response.data.lock
      } else {
        ElMessage.error(response.message)
      }
    }
  },
  async created () {
    await this.Countdown()
  }
}
</script>

<template>
  <div
    v-if="Focus || Display"
    style="height: 100%;display:flex;justify-content:center;align-items: center;">
    <el-button type="primary" @click="Lock">解锁问卷</el-button>
  </div>
  <div class="Container" v-if="Focus || !Display">
    <div class="Header">
      <div></div>
      <div>
        <el-button text>
          <el-countdown
            title="离考试结束,还有"
            :value="EndTime"
            :displayValue="DisplayValue"
            @finish="Submit"/>
        </el-button>
        <el-popconfirm
          :title="'你确定要锁定问卷?剩余次数:' + Lockfw"
          confirm-button-text="我知道我在做什么!"
          confirm-button-type="danger"
          cancel-button-text="算了"
          cancel-button-type="primary"
          icon="WarnTriangleFilled"
          width="300"
          @confirm="Lock">
          <template #reference>
            <el-button type="danger" :disabled="this.Lockfw === 0">锁定问卷</el-button>
          </template>
        </el-popconfirm>
        <el-popconfirm
          title="你确定要提交问卷?"
          confirm-button-text="幸运女神保佑"
          confirm-button-type="danger"
          cancel-button-text="在检查检查"
          cancel-button-type="primary"
          icon="WarnTriangleFilled"
          width="250"
          @confirm="Submit">
          <template #reference>
            <el-button type="success" :loading="Loading">提交问卷</el-button>
          </template>
        </el-popconfirm>
      </div>
    </div>
    <div class="Aside" v-if="QuestionBankNewTopic.Type !== '填空题'">
      <el-card>
        <template #header>
          <div>
            <span>选项</span>
          </div>
        </template>
        <div>
          <el-watermark :gap="[20, 20]" :content="['Erhai_lake', '洱海考试系统']">
            <el-card
              style="margin: 5px 0;"
              v-for="(Item, index) in QuestionBankNewTopic.Option"
              :key="index">
              <template #header>{{ Item[0] }}</template>
              <div>
                <v-md-preview :text="Item[1]"/>
              </div>
            </el-card>
          </el-watermark>
        </div>
      </el-card>
    </div>
    <div class="Main">
      <el-watermark :gap="[20, 20]" :content="['Erhai_lake', '洱海考试系统']">
        <div>
          <el-card>
            <template #header>
              <div class="TopicHeader">
                <span>题目</span>
                <el-button type="success" text>[题型:{{ QuestionBankNewTopic.Type }}]</el-button>
                <div/>
                <el-button type="danger" text>[分值:{{ QuestionBankNewTopic.Score }}分]</el-button>
              </div>
            </template>
            <div>
              <v-md-preview :text="QuestionBankNewTopic.Topic"/>
            </div>
            <template #footer>
              <el-select
                v-if="QuestionBankNewTopic.Type !== '填空题'"
                v-model="QuestionBankNewTopic.Answer"
                placeholder="请选择答案!"
                multiple
                collapse-tags
                collapse-tags-tooltip
                @change="Input(QuestionBankNewTopic.Id)">
                <el-option
                  v-for="(Item, index) in QuestionBankNewTopic.Option"
                  :key="index"
                  :label="Item[0]"
                  :value="Item[0]"/>
              </el-select>
              <el-form
                v-if="QuestionBankNewTopic.Type === '填空题'"
                label-position="right">
                <el-form-item
                  v-for="(Item, index) in QuestionBankNewTopic.Option"
                  :key="index"
                  :label="'第' + Item + '个空:'">
                  <el-input
                    v-model="QuestionBankNewTopic.Answer[index]"
                    @input="Input2(QuestionBankNewTopic.Id)"/>
                </el-form-item>
              </el-form>
            </template>
          </el-card>
        </div>
      </el-watermark>
      <el-pagination
        class="Pagination"
        v-model:current-page="Page"
        :default-page-size="1"
        background
        layout="prev, next"
        :total="Total"
        @current-change="handleCurrentChange"/>
    </div>
  </div>
</template>

<style scoped lang="less">
* {
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
}

.Container {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-rows: auto 1fr;

  .Header {
    padding: 0 20px;
    box-sizing: border-box;
    width: 100%;
    height: 64px;
    grid-area: 1 / 2 / 2 / 3;
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
  }

  .Aside {
    padding: 10px 5px;
    box-sizing: border-box;
    width: 400px;
    height: 100%;
    grid-area: 1 / 1 / 3 / 2;
    overflow: auto;
  }

  .Main {
    padding: 20px;
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    grid-area: 2 / 2 / 3 / 3;
    overflow: auto;
    background-color: #F3F3F3;

    .TopicHeader {
      display: grid;
      grid-template-columns: auto auto 1fr auto;
      align-items: center;
      gap: 10px
    }

    .Pagination {
      padding: 20px;
      margin-top: 20px;
      display: flex;
      justify-content: center;
      background: #ffffff;
      border-radius: 10px;
      box-shadow: rgba(99, 99, 99, 0.2) 0 2px 8px 0;
    }
  }
}
</style>
