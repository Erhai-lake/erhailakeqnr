<script>
import UserFramework from '@/components/UserFramework.vue'
import { ElMessage } from 'element-plus'
import dayjs from 'dayjs'

export default {
  components: { UserFramework },
  data () {
    return {
      Tab: '全部',
      Operate: {
        Name: '',
        Groups: '',
        Startingtime: '',
        Submissiontime: '',
        Time: '',
        Violation: '',
        Score: '',
        All: [],
        Correct: [],
        Error: []
      }
    }
  },
  methods: {
    // 获取数据
    async FetchData () {
      this.Operate.All = []
      this.Operate.Correct = []
      this.Operate.Error = []
      this.Operate.Artificial = []
      const response = await this.$axios(`${this.$APIUrl}Seek/Storage.php`, {
        id: this.$route.params.id.split('|')[1]
      }, '数据获取失败')
      if (response && response.code === 0) {
        if (response.data.state === '没到时间') {
          ElMessage.warning('非法请求!')
          this.$router.push('/history')
          return
        }
        ElMessage.success('数据获取成功')
        this.Operate.Name = response.data.name
        this.Operate.Groups = response.data.groups
        this.Operate.Startingtime = response.data.startingtime
        this.Operate.Submissiontime = response.data.submissiontime
        this.Operate.Violation = response.data.violation
        this.Operate.Score = response.data.score
        this.Operate.Time = dayjs(response.data.submissiontime).diff(dayjs(response.data.startingtime), 's')
        for (const QuestionNumber in response.data.content) {
          if (response.data.content[QuestionNumber].state === '正确') {
            this.Operate.Correct.push({
              Id: QuestionNumber,
              State: response.data.content[QuestionNumber].state,
              Type: response.data.content[QuestionNumber].type,
              Score: response.data.content[QuestionNumber].score,
              Topic: response.data.content[QuestionNumber].topic,
              Options: response.data.content[QuestionNumber].options,
              Answer: response.data.content[QuestionNumber].answer,
              Answer2: response.data.content[QuestionNumber].answer2,
              Analysis: response.data.content[QuestionNumber].analysis
            })
          } else if (response.data.content[QuestionNumber].state === '错误') {
            this.Operate.Error.push({
              Id: QuestionNumber,
              State: response.data.content[QuestionNumber].state,
              Type: response.data.content[QuestionNumber].type,
              Score: response.data.content[QuestionNumber].score,
              Topic: response.data.content[QuestionNumber].topic,
              Options: response.data.content[QuestionNumber].options,
              Answer: response.data.content[QuestionNumber].answer,
              Answer2: response.data.content[QuestionNumber].answer2,
              Analysis: response.data.content[QuestionNumber].analysis
            })
          }
          this.Operate.All.push({
            Id: QuestionNumber,
            State: response.data.content[QuestionNumber].state,
            Type: response.data.content[QuestionNumber].type,
            Score: response.data.content[QuestionNumber].score,
            Topic: response.data.content[QuestionNumber].topic,
            Options: response.data.content[QuestionNumber].options,
            Answer: response.data.content[QuestionNumber].answer,
            Answer2: response.data.content[QuestionNumber].answer2,
            Analysis: response.data.content[QuestionNumber].analysis
          })
        }
      } else {
        ElMessage.error(response.message)
      }
    }
  },
  async created () {
    const response = await this.$axios(`${this.$APIUrl}Num/Questionnaire.php`, {
      id: this.$route.params.id.split('|')[0]
    }, '问卷列表获取失败')
    if (response && response.code === 0) {
      if (response.data.state === '过期') {
        await this.FetchData()
        this.$router.push(`/history/${this.$route.params.id.split('|')[0]}`)
      } else {
        ElMessage.error('还没到时间呢,咱不着急哈~')
        this.$router.push('/history')
      }
    } else {
      ElMessage.error(response.message)
    }
  }
}
</script>

<template>
  <UserFramework>
    <el-card>
      <template #header>
        <div>
          <span>成绩详细</span>
        </div>
      </template>
      <div class="Information">
        <div>
          <p>用户名:<span>{{ Operate.Name }}</span></p>
          <p>开始时间:<span>{{ Operate.Startingtime }}</span></p>
          <p>正确题数:<span>{{ Operate.Correct.length }}</span>道</p>
        </div>
        <div>
          <p>用户组:<span>{{ Operate.Groups }}</span></p>
          <p>结束时间:<span>{{ Operate.Submissiontime }}</span></p>
          <p>错误题数:<span>{{ Operate.Error.length }}</span>道</p>
        </div>
        <div>
          <p>分数:<span>{{ Operate.Score }}</span>分</p>
          <p>耗时:<span>{{ Operate.Time }}</span>秒</p>
          <p>违规次数:<span>{{ Operate.Violation }}</span>次</p>
        </div>
      </div>
    </el-card>
    <el-card style="margin-top: 20px;">
      <template #header>
        <div>
          <span>提交详细</span>
        </div>
      </template>
      <div class="Topic">
        <el-tabs v-model="Tab" style="padding: 10px;">
          <el-tab-pane label="全部" name="全部">
            <el-card
              class="TopicItme"
              v-for="(Item, Index) in Operate.All"
              :key="Item.Id">
              <template #header>
                <div class="TopicHeader">
                  <span>题目 {{ Index + 1 }}</span>
                  <el-button type="success" text>[题型:{{ Item.Type }}]</el-button>
                  <div/>
                  <el-button type="danger" text>[分值:{{ Item.Score }}分]</el-button>
                </div>
              </template>
              <div>
                <v-md-preview :text="Item.Topic"/>
                <div v-if="Item.Type !== '填空题'">
                  <el-card
                    style="margin: 20px 0;"
                    v-for="(Item2, Index1) in Item.Options"
                    :key="Index1"
                    :header="Item2[0]">
                    <v-md-preview :text="Item2[1]"/>
                  </el-card>
                </div>
              </div>
              <template #footer>
                <p>输入:<span>{{ Item.Answer }}</span></p>
                <p>参考答案:<span>{{ Item.Answer2 }}</span></p>
                <p>状态:<span>{{ Item.State }}</span></p>
                <el-card header="解析">
                  <v-md-preview :text="Item.Analysis"/>
                </el-card>
              </template>
            </el-card>
          </el-tab-pane>
          <el-tab-pane label="错题" name="错题">
            <el-card
              class="TopicItme"
              v-for="(Item, Index) in Operate.Error"
              :key="Item.Id">
              <template #header>
                <div class="TopicHeader">
                  <span>题目 {{ Index + 1 }}</span>
                  <el-button type="success" text>[题型:{{ Item.Type }}]</el-button>
                  <div/>
                  <el-button type="danger" text>[分值:{{ Item.Score }}分]</el-button>
                </div>
              </template>
              <div>
                <v-md-preview :text="Item.Topic"/>
                <div v-if="Item.Type !== '填空题'">
                  <el-card
                    style="margin: 20px 0;"
                    v-for="(Item2, Index1) in Item.Options"
                    :key="Index1"
                    :header="Item2[0]">
                    <v-md-preview :text="Item2[1]"/>
                  </el-card>
                </div>
              </div>
              <template #footer>
                <p>输入:<span>{{ Item.Answer }}</span></p>
                <p>参考答案:<span>{{ Item.Answer2 }}</span></p>
                <p>状态:<span>{{ Item.State }}</span></p>
              </template>
            </el-card>
          </el-tab-pane>
          <el-tab-pane label="正确" name="正确">
            <el-card
              class="TopicItme"
              v-for="(Item, Index) in Operate.Correct"
              :key="Item.Id">
              <template #header>
                <div class="TopicHeader">
                  <span>题目 {{ Index + 1 }}</span>
                  <el-button type="success" text>[题型:{{ Item.Type }}]</el-button>
                  <div/>
                  <el-button type="danger" text>[分值:{{ Item.Score }}分]</el-button>
                </div>
              </template>
              <div>
                <v-md-preview :text="Item.Topic"/>
                <div v-if="Item.Type !== '填空题'">
                  <el-card
                    style="margin: 20px 0;"
                    v-for="(Item2, Index1) in Item.Options"
                    :key="Index1"
                    :header="Item2[0]">
                    <v-md-preview :text="Item2[1]"/>
                  </el-card>
                </div>
              </div>
              <template #footer>
                <p>输入:<span>{{ Item.Answer }}</span></p>
                <p>参考答案:<span>{{ Item.Answer2 }}</span></p>
                <p>状态:<span>{{ Item.State }}</span></p>
              </template>
            </el-card>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-card>
  </UserFramework>
</template>

<style scoped lang="less">
.Information {
  display: grid;
  grid-template-columns: repeat(3, 1fr);

  div {
    p {
      margin: 10px 0;
    }
  }
}

.Topic {
  .TopicItme {
    margin: 20px 0;
    height: fit-content;
    max-height: 500px;
    overflow: auto;

    .TopicHeader {
      display: grid;
      grid-template-columns: auto auto 1fr auto;
      align-items: center;
      gap: 10px
    }
  }
}
</style>
