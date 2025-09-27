<script>
import { ElMessage } from 'element-plus'
import SelectGroupsList from '@/components/SelectGroupsList.vue'
import AdminFramework from '@/components/AdminFramework.vue'
import SelectQuestionBank from '@/components/SelectQuestionBank.vue'

export default {
  components: {
    SelectQuestionBank,
    AdminFramework,
    SelectGroupsList
  },
  data () {
    return {
      QuestionBank: [],
      NoData: false,
      BatchID: [],
      Checked: {},
      QuestionBankList: [],
      QuestionBankNewFolderForm: {
        Name: '',
        Tool: false
      },
      QuestionBankNewTopicForm: {
        Tool: false
      },
      Operate: {
        ID: '',
        OperateTool: false
      },
      QuestionnaireNewForm: {
        Name: '',
        Time: [],
        Groups: [],
        Violation: 5,
        Lock: 3,
        State: '',
        Tool: false
      },
      Page: 1,
      PageSize: 10,
      Total: 10,
      Num: 0,
      Score: 0
    }
  },
  methods: {
    // 获取题库列表
    async FetchData () {
      const response = await this.$axios(`${this.$APIUrl}List/QuestionBank.php`, {
        page: this.Page,
        pagesize: this.PageSize
      }, '题库列表获取失败')
      if (response && response.code === 0) {
        this.NoData = false
        ElMessage.success('题库列表获取成功')
        this.QuestionBankList = response.data
        this.Total = response.total
      } else {
        this.NoData = true
        ElMessage.error(response.message)
      }
    },
    // 新建题库
    async QuestionBankNewFolder () {
      if (!this.QuestionBankNewFolderForm.Name) {
        ElMessage.error('题库名不能为空')
        return
      }
      const response = await this.$axios(`${this.$APIUrl}New/QuestionBank.php`, {
        name: this.QuestionBankNewFolderForm.Name
      }, '题库创建失败')
      if (response && response.code === 0) {
        ElMessage.success((response.data))
        this.QuestionBankNewFolderForm.Name = ''
        await this.FetchData()
        this.QuestionBankNewFolderForm.Tool = false
      } else {
        ElMessage.error(response.message)
      }
    },
    // 删除题库
    async DeleteQuestionBank () {
      const response = await this.$axios(`${this.$APIUrl}Delete/QuestionBank.php`, {
        id: this.Operate.ID
      }, '题库删除失败')
      if (response && response.code === 0) {
        ElMessage.success((response.data))
        await this.FetchData()
        this.Operate.OperateTool = false
      } else {
        ElMessage.error(response.message)
      }
    },
    // 获取题库信息
    async ShowToolQuestionnaire (id) {
      this.Operate.OperateTool = true
      const response = await this.$axios(`${this.$APIUrl}Seek/QuestionBank.php`, {
        id: id
      }, '题库信息获取失败')
      if (response && response.code === 0) {
        this.Operate.ID = response.data.id
        this.Operate.Name = response.data.name
      } else {
        ElMessage.error(response.message)
      }
    },
    // 修改题库信息
    async QuestionBankModify () {
      if (!this.Operate.Name) {
        ElMessage.error('题库不能为空')
        return
      }
      const response = await this.$axios(`${this.$APIUrl}Modify/QuestionBank.php`, {
        id: this.Operate.ID,
        name: this.Operate.Name
      }, '信息修改失败')
      if (response && response.code === 0) {
        ElMessage.success(response.data)
        this.Operate.Name = ''
        await this.FetchData()
        this.Operate.OperateTool = false
      } else {
        ElMessage.error(response.message)
      }
    },
    // 批量选中
    async BatchChecked (id) {
      if (this.Checked[id]) {
        const index = this.BatchID.indexOf(id)
        if (index > -1) {
          this.BatchID.splice(index, 1)
        }
      } else {
        this.BatchID.push(id)
      }
      const response = await this.$axios(`${this.$APIUrl}Num/Topic.php`, {
        id: this.BatchID.join(',')
      }, '题目列表获取失败')
      if (response && response.code === 0) {
        this.Num = response.data.num
        this.Score = response.data.score
      } else {
        if (response.code === 1) {
          this.Num = 0
          this.Score = 0
        } else {
          ElMessage.error(response.message)
        }
      }
    },
    // 批量删除
    async BatchDeleteL () {
      if (this.BatchID.length === 0) {
        ElMessage.error('你似乎没有选中任何题库,你想无中生有?那好吧.')
        setTimeout(() => ElMessage.success('删除成功了¿'), 1500)
        return
      }
      const response = await this.$axios(`${this.$APIUrl}Delete/QuestionBank.php`, {
        id: this.BatchID.join(',')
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
    // 新建问卷抽屉
    async QuestionnaireNewTool () {
      if (this.BatchID.length === 0) {
        ElMessage.error('请先选中题库!')
        return
      }
      this.QuestionnaireNewForm.Tool = true
    },
    // 新建问卷
    async QuestionnaireNew () {
      if (!this.QuestionnaireNewForm.Name) {
        ElMessage.error('问卷名不能为空')
        return
      }
      if (this.QuestionnaireNewForm.Time.length === 0) {
        ElMessage.error('时间不能为空')
        return
      }
      if (this.QuestionnaireNewForm.Groups.length === 0) {
        ElMessage.error('用户组不能为空')
        return
      }
      if (!this.QuestionnaireNewForm.State) {
        ElMessage.error('状态不能为空')
        return
      }
      const response = await this.$axios(`${this.$APIUrl}New/Questionnaire.php`, {
        name: this.QuestionnaireNewForm.Name,
        time: this.QuestionnaireNewForm.Time[0] + ',' + this.QuestionnaireNewForm.Time[1],
        groups: this.QuestionnaireNewForm.Groups.join(','),
        questionbank: this.BatchID.join(','),
        violation: this.QuestionnaireNewForm.Violation,
        lock: this.QuestionnaireNewForm.Lock,
        state: this.QuestionnaireNewForm.State
      }, '问卷创建失败')
      if (response && response.code === 0) {
        ElMessage.success((response.data))
        this.QuestionnaireNewForm.Name = ''
        this.QuestionnaireNewForm.Time = []
        this.QuestionnaireNewForm.Groups = []
        this.QuestionnaireNewForm.Violation = 5
        this.QuestionnaireNewForm.Lock = 3
        this.QuestionnaireNewForm.State = ''
        await this.FetchData()
        this.QuestionnaireNewForm.Tool = false
      } else {
        ElMessage.error(response.message)
      }
    },
    // 跳转到题库
    OpenQuestionBankItem (id) {
      this.$router.push(`/admin/questionbank/${id}`)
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
        <!--新建题库-->
        <el-button type="primary" @click="this.QuestionBankNewFolderForm.Tool = true">新建题库</el-button>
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
        <el-popover
          placement="top-start"
          title="创建问卷"
          :width="200"
          trigger="hover"
          content="从已选择的题库中创建问卷">
          <template #reference>
            <el-button type="success" @click="QuestionnaireNewTool">创建问卷</el-button>
          </template>
        </el-popover>
        <!--新建题库抽屉-->
        <el-drawer v-model="QuestionBankNewFolderForm.Tool" title="新建题库">
          <el-form label-position="top" :model="QuestionBankNewFolderForm">
            <el-form-item label="题库名称(不能有#号和+号还有单引号',可以替换成井 ＋)" prop="Name">
              <el-input v-model="QuestionBankNewFolderForm.Name" placeholder="请输入文件夹名称!"/>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="QuestionBankNewFolder">新建题库</el-button>
            </el-form-item>
          </el-form>
        </el-drawer>
        <!--新建问卷-->
        <el-drawer v-model="QuestionnaireNewForm.Tool" title="新建问卷">
          <el-form label-position="top" :model="QuestionnaireNewForm">
            <el-form-item label="问卷名" prop="Name">
              <el-input v-model="QuestionnaireNewForm.Name" placeholder="请输入问卷名!"/>
            </el-form-item>
            <el-form-item label="时间" prop="Time">
              <el-date-picker
                v-model="QuestionnaireNewForm.Time"
                type="datetimerange"/>
            </el-form-item>
            <el-form-item label="用户组" prop="UserGroups">
              <SelectGroupsList v-model="QuestionnaireNewForm.Groups"/>
            </el-form-item>
            <el-form-item label="题库" prop="QuestionBank">
              <SelectQuestionBank v-model="BatchID"/>
            </el-form-item>
            <el-form-item label="允许违规次数" prop="Violation">
              <el-input-number
                v-model="QuestionnaireNewForm.Violation"
                controls-position="right"
                :min="0"/>
            </el-form-item>
            <el-form-item label="问卷允许锁定次数" prop="Lock">
              <el-input-number
                v-model="QuestionnaireNewForm.Lock"
                controls-position="right"
                :min="0"/>
            </el-form-item>
            <el-form-item label="状态" prop="State">
              <el-select v-model="QuestionnaireNewForm.State" placeholder="请选择状态!">
                <el-option label="正常" value="正常"/>
                <el-option label="关闭" value="关闭"/>
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="QuestionnaireNew">新建问卷</el-button>
            </el-form-item>
          </el-form>
        </el-drawer>
      </div>
    </div>

    <div class="QuestionBank">
      <!--表头-->
      <div class="Item Head">
        <div></div>
        <div>编号</div>
        <div>题库名</div>
        <div>更多</div>
      </div>
      <!--表项-->
      <div>
        <div class="Item" v-for="QuestionBank in QuestionBankList" :key="QuestionBank.id">
          <div>
            <el-checkbox v-model="Checked[QuestionBank.id]" @click="BatchChecked(QuestionBank.id)"/>
          </div>
          <div>{{ QuestionBank.id }}</div>
          <div>{{ QuestionBank.name }}</div>
          <div>
            <el-button type="success" @click="OpenQuestionBankItem(QuestionBank.id)">查看</el-button>
            <el-button type="primary" @click="ShowToolQuestionnaire(QuestionBank.id)">更多操作</el-button>
          </div>
        </div>
        <el-empty description="无数据" v-if="NoData"/>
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

    <!--用户信息抽屉-->
    <el-drawer v-model="Operate.OperateTool" :title="'更多操作 题库ID:' + Operate.ID">
      <el-form label-position="top" :model="Operate">
        <el-form-item label="问卷名" prop="Name">
          <el-input v-model="Operate.Name" placeholder="请输入问卷名!"/>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="QuestionBankModify">保存信息</el-button>
          <el-popconfirm
            title="该操作会删除题库下的所有题目?"
            confirm-button-text="我知道我在做什么!"
            confirm-button-type="danger"
            cancel-button-text="感谢开发者给的取消按钮"
            cancel-button-type="primary"
            icon="WarnTriangleFilled"
            width="400"
            @confirm="DeleteQuestionBank">
            <template #reference>
              <el-button type="danger">删除题库</el-button>
            </template>
          </el-popconfirm>
        </el-form-item>
      </el-form>
    </el-drawer>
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
    grid-template-columns: 20px repeat(3, 1fr);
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
