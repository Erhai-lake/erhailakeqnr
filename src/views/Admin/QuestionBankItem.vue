<script>
import axios from 'axios'
import { ElMessage } from 'element-plus'
import AdminFramework from '@/components/AdminFramework.vue'

export default {
  components: { AdminFramework },
  data () {
    return {
      BatchID: [],
      Checked: {},
      QuestionBankNewTopicList: [],
      NoData: false,
      QuestionBankNewTopicForm: {
        Tabs: '单选题',
        Index: 0,
        Score: 2,
        Topic: '',
        OptionTool: false,
        OptionContents: [],
        Option: '',
        Options: [],
        Answer: '',
        Answerarr: [],
        Analysis: '',
        Ai: true,
        Tool: false
      },
      Operate: {
        Tabs: '',
        ID: '',
        Index: '',
        Score: '',
        Topic: '',
        OptionTool: false,
        OptionContents: [],
        Option: '',
        Options: [],
        Answer: '',
        Answerarr: [],
        Analysis: '',
        Ai: true,
        OperateTool: false
      },
      Page: 1,
      PageSize: 10,
      Total: 10,
      Num: 0,
      Score: 0
    }
  },
  methods: {
    // 获取题目列表
    async FetchData () {
      const response1 = await this.$axios(`${this.$APIUrl}List/Topic.php`, {
        id: this.$route.params.id,
        page: this.Page,
        pagesize: this.PageSize
      }, '题目列表获取失败')
      if (response1 && response1.code === 0) {
        this.NoData = false
        this.QuestionBankNewTopicList = response1.data
        this.Total = response1.total
        const response2 = await this.$axios(`${this.$APIUrl}Num/Topic.php`, {
          id: this.$route.params.id
        }, '题目列表获取失败')
        if (response2 && response2.code === 0) {
          ElMessage.success('题目列表获取成功')
          this.Num = response2.data.num
          this.Score = response2.data.score
        } else {
          ElMessage.error(response2.message)
        }
      } else {
        this.NoData = true
        ElMessage.error(response1.message)
      }
    },
    // 新建题目
    async TopicNew () {
      if (!this.QuestionBankNewTopicForm.Index) {
        ElMessage.error('排序不能为空')
        return
      }
      if (!this.QuestionBankNewTopicForm.Score) {
        ElMessage.error('分值不能为空')
        return
      }
      if (!this.QuestionBankNewTopicForm.Topic) {
        ElMessage.error('题目不能为空')
        return
      }
      const Id = this.$route.params.id
      const Index = this.QuestionBankNewTopicForm.Index
      const Score = this.QuestionBankNewTopicForm.Score
      let Option = []
      const Topic = btoa(encodeURIComponent(this.QuestionBankNewTopicForm.Topic))
      for (let i = 0; i < this.QuestionBankNewTopicForm.Options.length; i++) {
        Option.push(`${this.QuestionBankNewTopicForm.Options[i]}|:|${this.QuestionBankNewTopicForm.OptionContents[i]}`)
      }
      Option = btoa(encodeURIComponent(Option.join(',')))
      const Answer = btoa(encodeURIComponent(this.QuestionBankNewTopicForm.Answer))
      const Answerarr = btoa(encodeURIComponent(this.QuestionBankNewTopicForm.Answerarr.filter(function (element) {
        return element !== null && element !== undefined && element.trim() !== ''
      }).join(',')))
      const Analysis = btoa(encodeURIComponent(this.QuestionBankNewTopicForm.Analysis))
      let Ai = ''
      if (this.QuestionBankNewTopicForm.Ai) {
        Ai = '1'
      } else {
        Ai = '0'
      }
      let Params = {}
      switch (this.QuestionBankNewTopicForm.Tabs) {
        case '单选题':
          Params = {
            id: Id,
            type: '单选题',
            index: Index,
            score: Score,
            topic: Topic,
            option: Option,
            answer: Answer,
            analysis: Analysis,
            ai: Ai
          }
          break
        case '多选题':
          Params = {
            id: Id,
            type: '多选题',
            index: Index,
            score: Score,
            topic: Topic,
            option: Option,
            answer: Answerarr,
            analysis: Analysis,
            ai: Ai
          }
          break
        case '填空题':
          Params = {
            id: Id,
            type: '填空题',
            index: Index,
            score: Score,
            topic: Topic,
            option: Option,
            answer: Answer,
            analysis: Analysis,
            ai: Ai
          }
          break
      }
      if (URL.length > 2038) {
        ElMessage.error('传递长度限制2038,请尝试缩短题目或选项,或者直接使用图片')
        return
      }
      const response = await this.$axios(`${this.$APIUrl}New/Topic.php`, Params, '题目添加失败')
      if (response && response.code === 0) {
        ElMessage.success('题目添加成功')
        this.QuestionBankNewTopicForm.Index = 1
        this.QuestionBankNewTopicForm.Score = 2
        this.QuestionBankNewTopicForm.Topic = ''
        this.QuestionBankNewTopicForm.OptionContents = []
        this.QuestionBankNewTopicForm.Option = ''
        this.QuestionBankNewTopicForm.Options = []
        this.QuestionBankNewTopicForm.Answer = ''
        this.QuestionBankNewTopicForm.Answerarr = []
        this.QuestionBankNewTopicForm.Analysis = ''
        this.QuestionBankNewTopicForm.Ai = true
        await this.FetchData()
        this.QuestionBankNewTopicForm.Tool = false
      } else {
        ElMessage.error(response.message)
      }
    },
    // 获取题目信息
    async ShowToolOperate (id) {
      this.Operate.OperateTool = true
      const response = await this.$axios(`${this.$APIUrl}Seek/Topic.php`, {
        id: id
      }, '题目列表获取失败')
      if (response && response.code === 0) {
        this.Operate.ID = response.data.id
        this.Operate.Tabs = response.data.type
        this.Operate.Index = response.data.index
        this.Operate.Score = response.data.score
        this.Operate.Topic = response.data.topic
        this.Operate.Options = []
        this.Operate.OptionContents = []
        const Options = response.data.option.split(',')
        for (let i = 0; i < Options.length; i++) {
          const Option = Options[i].split('|:|')
          this.Operate.Options.push(Option[0])
          this.Operate.OptionContents.push(Option[1])
        }
        switch (response.data.type) {
          case '单选题':
            this.Operate.Answer = response.data.answer
            break
          case '多选题':
            this.Operate.Answerarr = []
            this.Operate.Answerarr = response.data.answer.split(',').filter(function (element) {
              return element !== null && element !== undefined && element.trim() !== ''
            })
            break
          case '填空题':
            this.Operate.Answer = response.data.answer
            break
        }
        this.Operate.Analysis = response.data.analysis
        this.Operate.Ai = response.data.ai === '1'
      }
    },
    // 修改题目
    async TopicModify () {
      if (!this.Operate.Index) {
        ElMessage.error('排序不能为空')
        return
      }
      if (!this.Operate.Score) {
        ElMessage.error('分值不能为空')
        return
      }
      if (!this.Operate.Topic) {
        ElMessage.error('题目不能为空')
        return
      }
      const Index = this.Operate.Index
      const Score = this.Operate.Score
      let Option = []
      const Topic = btoa(encodeURIComponent(this.Operate.Topic))
      for (let i = 0; i < this.Operate.Options.length; i++) {
        Option.push(`${this.Operate.Options[i]}|:|${this.Operate.OptionContents[i]}`)
      }
      Option = btoa(encodeURIComponent(Option.join(',')))
      const Answer = btoa(encodeURIComponent(this.Operate.Answer))
      const Answerarr = btoa(encodeURIComponent(this.Operate.Answerarr.join(',')))
      const Analysis = btoa(encodeURIComponent(this.Operate.Analysis))
      let Ai = ''
      if (this.Operate.Ai) {
        Ai = '1'
      } else {
        Ai = '0'
      }
      let Params = {}
      switch (this.Operate.Tabs) {
        case '单选题':
          Params = {
            id: this.Operate.ID,
            type: '单选题',
            index: Index,
            score: Score,
            topic: Topic,
            option: Option,
            answer: Answer,
            analysis: Analysis,
            ai: Ai
          }
          break
        case '多选题':
          Params = {
            id: this.Operate.ID,
            type: '多选题',
            index: Index,
            score: Score,
            topic: Topic,
            option: Option,
            answer: Answerarr,
            analysis: Analysis,
            ai: Ai
          }
          break
        case '填空题':
          Params = {
            id: this.Operate.ID,
            type: '填空题',
            index: Index,
            score: Score,
            topic: Topic,
            option: Option,
            answer: Answer,
            analysis: Analysis,
            ai: Ai
          }
          break
      }
      if (URL.length > 2038) {
        ElMessage.error('传递长度限制2038,请尝试缩短题目或选项,或者直接使用图片')
        return
      }
      const response = await this.$axios(`${this.$APIUrl}Modify/Topic.php`, Params, '题目修改失败')
      if (response && response.code === 0) {
        ElMessage.success(response.data)
        this.Operate.Index = 1
        this.Operate.Score = 2
        this.Operate.Topic = ''
        this.Operate.OptionContents = []
        this.Operate.Option = ''
        this.Operate.Options = []
        this.Operate.Answer = ''
        this.Operate.Answerarr = []
        this.Operate.Analysis = ''
        this.Operate.Ai = true
        await this.FetchData()
        this.Operate.OperateTool = false
      } else {
        ElMessage.error(response.message)
      }
    },
    // 删除题目
    async TopicDelete () {
      const response = await this.$axios(`${this.$APIUrl}Delete/Topic.php`, {
        id: this.Operate.ID,
        questionId: this.$route.params.id
      }, '题目删除失败')
      if (response && response.code === 0) {
        ElMessage.success((response.data))
        await this.FetchData()
        this.Operate.OperateTool = false
      } else {
        ElMessage.error(response.message)
      }
    },
    // Markdown上传图片
    MarkdownImage (event, insertImage, files) {
      const formData = new FormData()
      formData.append('image', files[0])
      axios.post(`${this.$APIUrl}/MarkdownImage.php`, formData)
        .then(response => {
          if (response && response.data && response.data.code === 0) {
            ElMessage.success('图片上传成功')
            insertImage({
              url: response.data.data,
              desc: files[0].name
            })
          } else {
            ElMessage.error(response.data.message)
          }
        })
        .catch(error => {
          ElMessage.error('图片上传失败:' + error)
        })
    },
    // 删除选项
    RemoveOption (index) {
      this.QuestionBankNewTopicForm.Options.splice(index, 1)
      this.QuestionBankNewTopicForm.OptionContents.splice(index, 1)
    },
    // 添加选项
    AddOption () {
      if (!this.QuestionBankNewTopicForm.Option) {
        ElMessage.error('选项名不能为空')
        return
      }
      if (this.QuestionBankNewTopicForm.Options.includes(this.QuestionBankNewTopicForm.Option)) {
        ElMessage.error('选项名已存在!')
        this.QuestionBankNewTopicForm.Option = ''
        return
      }
      this.QuestionBankNewTopicForm.Options.push(this.QuestionBankNewTopicForm.Option)
      this.QuestionBankNewTopicForm.OptionContents.push('')
      this.QuestionBankNewTopicForm.Option = ''
    },
    // 批量删除选中
    BatchDeleteLChecked (id) {
      if (this.Checked[id]) {
        const index = this.BatchID.indexOf(id)
        if (index > -1) {
          this.BatchID.splice(index, 1)
        }
      } else {
        this.BatchID.push(id)
      }
    },
    // 批量删除
    async BatchDeleteL () {
      if (this.BatchID.length === 0) {
        ElMessage.error('你似乎没有选中任何题库,你想无中生有?好吧.')
        setTimeout(() => ElMessage.success('删除成功了¿'), 1500)
        return
      }
      const response = await this.$axios(`${this.$APIUrl}Delete/Topic.php`, {
        id: this.BatchID.join(','),
        questionId: this.$route.params.id
      }, '题目删除失败')
      if (response && response.code === 0) {
        ElMessage.success((response.data))
        this.BatchID = []
        await this.FetchData()
        this.Operate.OperateTool = false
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
    <div class="Tool">
      <div style="display:flex;text-align: center;">
        <el-statistic title="题数" :value="Num" style="margin: 0 10px;"/>
        <el-statistic title="总分值" :value="Score" style="margin: 0 10px;"/>
      </div>
      <div></div>
      <div>
        <!--返回目录-->
        <router-link to="/admin/questionbank">
          <el-button type="success" style="margin: 0 10px;">返回目录</el-button>
        </router-link>
        <!--新建题目-->
        <el-button type="primary" style="margin: 0 10px;" @click="this.QuestionBankNewTopicForm.Tool = true">新建题目
        </el-button>
        <!--批量删除-->
        <el-popconfirm
          title="该操作会删除所选题库下的所有题目?"
          confirm-button-text="我知道我在做什么!"
          confirm-button-type="danger"
          cancel-button-text="感谢开发者给的取消按钮"
          cancel-button-type="primary"
          icon="WarnTriangleFilled"
          width="400"
          @confirm="BatchDeleteL">
          <template #reference>
            <el-button type="danger">批量删除题库</el-button>
          </template>
        </el-popconfirm>
        <!--新建题目-->
        <el-drawer
          v-model="QuestionBankNewTopicForm.Tool"
          size="80%"
          title="新建题目">
          <el-tabs type="border-card" v-model="QuestionBankNewTopicForm.Tabs">
            <el-tab-pane label="单选题" name="单选题">
              <el-form label-position="top" :model="QuestionBankNewTopicForm" ref="New">
                <el-form-item label="排序" prop="Index">
                  <el-input-number
                    v-model="QuestionBankNewTopicForm.Index"
                    controls-position="right"
                    :min="1"/>
                </el-form-item>
                <el-form-item label="分值" prop="Score">
                  <el-input-number
                    v-model="QuestionBankNewTopicForm.Score"
                    controls-position="right"
                    :min="1"/>
                </el-form-item>
                <el-divider/>
                <el-form-item label="题目" prop="Topic">
                  <v-md-editor
                    v-model="QuestionBankNewTopicForm.Topic"
                    :disabled-menus="[]"
                    @upload-image="MarkdownImage"
                    height="400px"/>
                </el-form-item>
                <el-divider/>
                <el-form-item label="选项列表" prop="Options">
                  <el-button type="primary" @click="this.QuestionBankNewTopicForm.OptionTool = true">选项列表
                  </el-button>
                </el-form-item>
                <el-divider/>
                <el-form-item label="参考答案" prop="Answer">
                  <el-select v-model="QuestionBankNewTopicForm.Answer" placeholder="请选择参考答案!">
                    <el-option
                      v-for="Item in QuestionBankNewTopicForm.Options"
                      :key="Item"
                      :label="Item"
                      :value="Item"/>
                  </el-select>
                </el-form-item>
                <el-form-item label="答案解析" prop="Analysis">
                  <v-md-editor
                    v-model="QuestionBankNewTopicForm.Analysis"
                    :disabled-menus="[]"
                    @upload-image="MarkdownImage"
                    height="400px"/>
                </el-form-item>
                <el-form-item label="自动批改" prop="Answer">
                  <el-switch
                    v-model="QuestionBankNewTopicForm.Ai"
                    inline-prompt
                    style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
                    active-text="启用"
                    inactive-text="关闭"/>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="TopicNew">新建题目</el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>
            <el-tab-pane label="多选题" name="多选题">
              <el-form label-position="top" :model="QuestionBankNewTopicForm" ref="New">
                <el-form-item label="排序" prop="Index">
                  <el-input-number
                    v-model="QuestionBankNewTopicForm.Index"
                    controls-position="right"
                    :min="1"/>
                </el-form-item>
                <el-form-item label="分值" prop="Score">
                  <el-input-number
                    v-model="QuestionBankNewTopicForm.Score"
                    controls-position="right"
                    :min="1"/>
                </el-form-item>
                <el-divider/>
                <el-form-item label="题目" prop="Topic">
                  <v-md-editor
                    v-model="QuestionBankNewTopicForm.Topic"
                    :disabled-menus="[]"
                    @upload-image="MarkdownImage"
                    height="400px"/>
                </el-form-item>
                <el-divider/>
                <el-form-item label="选项列表" prop="Options">
                  <el-button type="primary" @click="this.QuestionBankNewTopicForm.OptionTool = true">选项列表
                  </el-button>
                </el-form-item>
                <el-divider/>
                <el-form-item label="参考答案" prop="Answer">
                  <el-select
                    v-model="QuestionBankNewTopicForm.Answerarr"
                    placeholder="请选择参考答案!"
                    multiple
                    collapse-tags
                    collapse-tags-tooltip>
                    <el-option
                      v-for="Item in QuestionBankNewTopicForm.Options"
                      :key="Item"
                      :label="Item"
                      :value="Item"/>
                  </el-select>
                </el-form-item>
                <el-form-item label="答案解析" prop="Analysis">
                  <v-md-editor
                    v-model="QuestionBankNewTopicForm.Analysis"
                    :disabled-menus="[]"
                    @upload-image="MarkdownImage"
                    height="400px"/>
                </el-form-item>
                <el-form-item label="自动批改" prop="Answer">
                  <el-switch
                    v-model="QuestionBankNewTopicForm.Ai"
                    inline-prompt
                    style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
                    active-text="启用"
                    inactive-text="关闭"/>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="TopicNew">新建题目</el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>
            <el-tab-pane label="填空题" name="填空题">
              <el-form label-position="top" :model="QuestionBankNewTopicForm" ref="New">
                <el-form-item label="排序" prop="Index">
                  <el-input-number
                    v-model="QuestionBankNewTopicForm.Index"
                    controls-position="right"
                    :min="1"/>
                </el-form-item>
                <el-form-item label="分值" prop="Score">
                  <el-input-number
                    v-model="QuestionBankNewTopicForm.Score"
                    controls-position="right"
                    :min="1"/>
                </el-form-item>
                <el-divider/>
                <el-form-item label="题目" prop="Topic">
                  <v-md-editor
                    v-model="QuestionBankNewTopicForm.Topic"
                    :disabled-menus="[]"
                    @upload-image="MarkdownImage"
                    height="400px"/>
                </el-form-item>
                <el-divider/>
                <el-form-item label="查看答案" prop="Options">
                  <p>多个答案用 [ || ] 分割</p>
                  <el-input v-model="QuestionBankNewTopicForm.Answer"
                            placeholder="自动批改,请输入答案!有多个用 || 分割"/>
                </el-form-item>
                <el-divider/>
                <el-form-item label="答案解析" prop="Analysis">
                  <v-md-editor
                    v-model="QuestionBankNewTopicForm.Analysis"
                    :disabled-menus="[]"
                    @upload-image="MarkdownImage"
                    height="400px"/>
                </el-form-item>
                <el-form-item label="自动批改" prop="Answer">
                  <el-switch
                    v-model="QuestionBankNewTopicForm.Ai"
                    inline-prompt
                    style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
                    active-text="启用"
                    inactive-text="关闭"/>
                </el-form-item>
                <el-form-item>
                  <el-button type="primary" @click="TopicNew">新建题目</el-button>
                </el-form-item>
              </el-form>
            </el-tab-pane>
          </el-tabs>
        </el-drawer>
        <!--新建题目的选项管理-->
        <el-drawer
          v-model="QuestionBankNewTopicForm.OptionTool"
          size="80%"
          direction="btt"
          title="选项列表">
          <template v-for="(Option, Index) in QuestionBankNewTopicForm.Options" :key="Index">
            <el-card style="width: 100%;margin: 10px 0;">
              <template #header>
                <p>{{ Option }}</p>
              </template>
              <v-md-editor
                v-model="QuestionBankNewTopicForm.OptionContents[Index]"
                :disabled-menus="[]"
                @upload-image="MarkdownImage"
                height="200px"/>
              <el-button @click="RemoveOption(Index)" style="margin-top: 20px;" type="danger">删除选项</el-button>
            </el-card>
          </template>
          <el-form label-position="right">
            <el-form-item>
              <el-input v-model="QuestionBankNewTopicForm.Option" placeholder="请输入选项名称!" clearable
                        style="width: 500px;"/>
              <el-button @click="AddOption" type="primary">添加选项</el-button>
            </el-form-item>
          </el-form>
        </el-drawer>
      </div>
    </div>

    <!--表项-->
    <div class="QuestionBank">
      <!--表头-->
      <div class="Item Head">
        <div></div>
        <div>序号</div>
        <div>题目类型</div>
        <div>分值</div>
        <div>更多</div>
      </div>
      <!--表项-->
      <div>
        <div class="Item" v-for="Item in QuestionBankNewTopicList" :key="Item.id">
          <div>
            <el-checkbox v-model="Checked[Item.id]" @click="BatchDeleteLChecked(Item.id)"/>
          </div>
          <div>{{ Item.index }}</div>
          <div>{{ Item.type }}</div>
          <div>{{ Item.score }}</div>
          <div>
            <el-button type="primary" @click="ShowToolOperate(Item.id)">更多操作</el-button>
          </div>
        </div>
        <el-empty description="无数据" v-if="NoData"/>
      </div>
      <!--题目信息抽屉-->
      <el-drawer
        v-model="Operate.OperateTool"
        size="80%"
        :title="'更多操作 题目ID:' + Operate.ID">
        <el-tabs type="border-card" v-model="Operate.Tabs">
          <el-tab-pane label="单选题" name="单选题" v-if="this.Operate.Tabs === '单选题'">
            <el-form label-position="top" :model="Operate">
              <el-form-item label="排序" prop="Index">
                <el-input-number
                  v-model="Operate.Index"
                  controls-position="right"
                  :min="1"/>
              </el-form-item>
              <el-form-item label="分值" prop="Score">
                <el-input-number
                  v-model="Operate.Score"
                  controls-position="right"
                  :min="1"/>
              </el-form-item>
              <el-divider/>
              <el-form-item label="题目" prop="Topic">
                <v-md-editor
                  v-model="Operate.Topic"
                  :disabled-menus="[]"
                  @upload-image="MarkdownImage"
                  height="400px"/>
              </el-form-item>
              <el-divider/>
              <el-form-item label="选项列表" prop="Options">
                <el-button type="primary" @click="this.Operate.OptionTool = true">选项列表</el-button>
              </el-form-item>
              <el-divider/>
              <el-form-item label="参考答案" prop="Answer">
                <el-select v-model="Operate.Answer" placeholder="请选择参考答案!">
                  <el-option
                    v-for="Item in Operate.Options"
                    :key="Item"
                    :label="Item"
                    :value="Item"/>
                </el-select>
              </el-form-item>
              <el-form-item label="答案解析" prop="Analysis">
                <v-md-editor
                  v-model="Operate.Analysis"
                  :disabled-menus="[]"
                  @upload-image="MarkdownImage"
                  height="400px"/>
              </el-form-item>
              <el-form-item label="自动批改" prop="Answer">
                <el-switch
                  v-model="Operate.Ai"
                  inline-prompt
                  style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
                  active-text="启用"
                  inactive-text="关闭"/>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="TopicModify">修改题目</el-button>
                <el-popconfirm
                  title="您确定要删除该题目?"
                  confirm-button-text="我知道我在做什么!"
                  confirm-button-type="danger"
                  cancel-button-text="感谢开发者给的取消按钮"
                  cancel-button-type="primary"
                  icon="WarnTriangleFilled"
                  width="400"
                  @confirm="TopicDelete">
                  <template #reference>
                    <el-button type="danger">删除题目</el-button>
                  </template>
                </el-popconfirm>
              </el-form-item>
            </el-form>
          </el-tab-pane>
          <el-tab-pane label="多选题" name="多选题" v-if="this.Operate.Tabs === '多选题'">
            <el-form label-position="top" :model="Operate">
              <el-form-item label="排序" prop="Index">
                <el-input-number
                  v-model="Operate.Index"
                  controls-position="right"
                  :min="1"/>
              </el-form-item>
              <el-form-item label="分值" prop="Score">
                <el-input-number
                  v-model="Operate.Score"
                  controls-position="right"
                  :min="1"/>
              </el-form-item>
              <el-divider/>
              <el-form-item label="题目" prop="Topic">
                <v-md-editor
                  v-model="Operate.Topic"
                  :disabled-menus="[]"
                  @upload-image="MarkdownImage"
                  height="400px"/>
              </el-form-item>
              <el-divider/>
              <el-form-item label="选项列表" prop="Options">
                <el-button type="primary" @click="this.Operate.OptionTool = true">选项列表</el-button>
              </el-form-item>
              <el-divider/>
              <el-form-item label="参考答案" prop="Answer">
                <el-select
                  v-model="Operate.Answerarr"
                  placeholder="请选择参考答案!"
                  multiple
                  collapse-tags
                  collapse-tags-tooltip>
                  <el-option
                    v-for="Item in Operate.Options"
                    :key="Item"
                    :label="Item"
                    :value="Item"/>
                </el-select>
              </el-form-item>
              <el-form-item label="答案解析" prop="Analysis">
                <v-md-editor
                  v-model="Operate.Analysis"
                  :disabled-menus="[]"
                  @upload-image="MarkdownImage"
                  height="400px"/>
              </el-form-item>
              <el-form-item label="自动批改" prop="Answer">
                <el-switch
                  v-model="Operate.Ai"
                  inline-prompt
                  style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
                  active-text="启用"
                  inactive-text="关闭"/>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="TopicModify">修改题目</el-button>
                <el-popconfirm
                  title="您确定要删除该题目?"
                  confirm-button-text="我知道我在做什么!"
                  confirm-button-type="danger"
                  cancel-button-text="感谢开发者给的取消按钮"
                  cancel-button-type="primary"
                  icon="WarnTriangleFilled"
                  width="400"
                  @confirm="TopicDelete">
                  <template #reference>
                    <el-button type="danger">删除题目</el-button>
                  </template>
                </el-popconfirm>
              </el-form-item>
            </el-form>
          </el-tab-pane>
          <el-tab-pane label="填空题" name="填空题" v-if="this.Operate.Tabs === '填空题'">
            <el-form label-position="top" :model="Operate">
              <el-form-item label="排序" prop="Index">
                <el-input-number
                  v-model="Operate.Index"
                  controls-position="right"
                  :min="1"/>
              </el-form-item>
              <el-form-item label="分值" prop="Score">
                <el-input-number
                  v-model="Operate.Score"
                  controls-position="right"
                  :min="1"/>
              </el-form-item>
              <el-divider/>
              <el-form-item label="题目" prop="Topic">
                <v-md-editor
                  v-model="Operate.Topic"
                  :disabled-menus="[]"
                  @upload-image="MarkdownImage"
                  height="400px"/>
              </el-form-item>
              <el-divider/>
              <el-form-item label="查看答案" prop="Options">
                <p>多个答案用 [ || ] 分割</p>
                <el-input v-model="Operate.Answer" placeholder="自动批改,请输入答案!有多个用 || 分割"/>
              </el-form-item>
              <el-divider/>
              <el-form-item label="答案解析" prop="Analysis">
                <v-md-editor
                  v-model="Operate.Analysis"
                  :disabled-menus="[]"
                  @upload-image="MarkdownImage"
                  height="400px"/>
              </el-form-item>
              <el-form-item label="自动批改" prop="Answer">
                <el-switch
                  v-model="Operate.Ai"
                  inline-prompt
                  style="--el-switch-on-color: #13ce66; --el-switch-off-color: #ff4949"
                  active-text="启用"
                  inactive-text="关闭"/>
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="TopicModify">修改题目</el-button>
                <el-popconfirm
                  title="您确定要删除该题目?"
                  confirm-button-text="我知道我在做什么!"
                  confirm-button-type="danger"
                  cancel-button-text="感谢开发者给的取消按钮"
                  cancel-button-type="primary"
                  icon="WarnTriangleFilled"
                  width="400"
                  @confirm="TopicDelete">
                  <template #reference>
                    <el-button type="danger">删除题目</el-button>
                  </template>
                </el-popconfirm>
              </el-form-item>
            </el-form>
          </el-tab-pane>
        </el-tabs>
      </el-drawer>
      <!--题目信息的选项管理-->
      <el-drawer
        v-model="Operate.OptionTool"
        size="80%"
        direction="btt"
        title="选项列表">
        <template v-for="(Option, Index) in Operate.Options" :key="Index">
          <el-card style="width: 100%;margin: 10px 0;">
            <template #header>
              <p>{{ Option }}</p>
            </template>
            <v-md-editor
              v-model="Operate.OptionContents[Index]"
              :disabled-menus="[]"
              @upload-image="MarkdownImage"
              height="200px"/>
            <el-button @click="RemoveOption(Index)" style="margin-top: 20px;" type="danger">删除选项</el-button>
          </el-card>
        </template>
        <el-form label-position="top">
          <el-form-item>
            <el-input v-model="Operate.Option" placeholder="请输入选项名称!" clearable/>
            <el-button @click="AddOption" type="primary">添加选项</el-button>
          </el-form-item>
        </el-form>
      </el-drawer>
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
  </AdminFramework>
</template>

<style scoped lang="less">
.Tool {
  margin-top: 20px;
  padding: 0 20px;
  display: grid;
  grid-template-columns: auto 1fr auto;
}

.QuestionBank {
  margin: 20px;
  padding: 20px;
  background: #fff;

  .Item {
    display: grid;
    grid-template-columns: 20px repeat(4, 1fr);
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

  .Pagination {
    margin-top: 20px;
    display: flex;
    justify-content: center;
  }
}
</style>
