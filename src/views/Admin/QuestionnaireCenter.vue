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
      QuestionnaireList: [],
      NoData: false,
      QuestionnaireNewForm: {
        Name: '',
        Time: [],
        Groups: [],
        QuestionBank: [],
        Violation: 5,
        Lock: 3,
        State: '',
        Tool: false
      },
      Operate: {
        ID: 0,
        Name: '',
        Time: [],
        Groups: [],
        QuestionBank: [],
        Violation: 0,
        Lock: 0,
        State: '',
        OperateTool: false
      }
    }
  },
  methods: {
    // 获取问卷状态
    QuestionnaireStatus (state) {
      if (state === '正常') {
        return 'success'
      } else if (state === '关闭') {
        return 'error'
      } else if (state === '过期') {
        return 'warning'
      } else {
        return 'primary'
      }
    },
    // 获取问卷列表
    async FetchData () {
      const response = await this.$axios(`${this.$APIUrl}List/Questionnaire.php`, {}, '问卷列表获取失败')
      if (response && response.code === 0) {
        this.NoData = false
        ElMessage.success('问卷列表获取成功')
        this.QuestionnaireList = response.data
      } else {
        this.NoData = true
        ElMessage.error(response.message)
      }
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
      if (this.QuestionnaireNewForm.QuestionBank.length === 0) {
        ElMessage.error('题库不能为空')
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
        questionbank: this.QuestionnaireNewForm.QuestionBank.join(','),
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
    // 删除问卷
    async DeleteQuestionnaire () {
      const response = await this.$axios(`${this.$APIUrl}Delete/Questionnaire.php`, {
        id: this.Operate.ID
      }, '问卷删除失败')
      if (response && response.code === 0) {
        ElMessage.success((response.data))
        await this.FetchData()
        this.Operate.OperateTool = false
      } else {
        ElMessage.error(response.message)
      }
    },
    // 获取问卷信息
    async ShowToolQuestionnaire (ID) {
      this.Operate.OperateTool = true
      const response = await this.$axios(`${this.$APIUrl}Seek/Questionnaire.php`, {
        id: ID
      }, '问卷信息获取失败')
      if (response && response.code === 0) {
        this.Operate.ID = response.data.id
        this.Operate.Name = response.data.name
        this.Operate.Time[0] = response.data.time[0]
        this.Operate.Time[1] = response.data.time[1]
        this.Operate.Groups = response.data.groups
        this.Operate.QuestionBank = response.data.questionbank
        this.Operate.Violation = response.data.violation
        this.Operate.Lock = response.data.lock
        this.Operate.State = response.data.state
      } else {
        ElMessage.error(response.message)
      }
    },
    // 修改问卷信息
    async QuestionnaireModify () {
      if (!this.Operate.Name) {
        ElMessage.error('问卷名不能为空')
        return
      }
      if (this.Operate.Time.length === 0) {
        ElMessage.error('时间不能为空')
        return
      }
      if (this.Operate.Groups.length === 0) {
        ElMessage.error('用户组不能为空')
        return
      }
      if (this.Operate.QuestionBank.length === 0) {
        ElMessage.error('题库不能为空')
        return
      }
      if (!this.Operate.State) {
        ElMessage.error('状态不能为空')
        return
      }
      const response = await this.$axios(`${this.$APIUrl}Modify/Questionnaire.php`, {
        id: this.Operate.ID,
        name: this.Operate.Name,
        time: this.Operate.Time[0] + ',' + this.Operate.Time[1],
        groups: this.Operate.Groups.join(','),
        questionbank: this.Operate.QuestionBank.join(','),
        violation: this.Operate.Violation,
        lock: this.Operate.Lock,
        state: this.Operate.State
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
    // 打开
    Open (id) {
      this.$router.push(`/admin/questionnaire/${id}`)
    }
  },
  async created () {
    await this.FetchData()
  }
}
</script>

<template>
  <AdminFramework>
    <!--新建问卷-->
    <div class="Tool">
      <div></div>
      <div>
        <el-button type="primary" @click="this.QuestionnaireNewForm.Tool = true">新建问卷</el-button>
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
              <SelectQuestionBank v-model="QuestionnaireNewForm.QuestionBank"/>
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
    <!--问卷列表-->
    <div class="Main">
      <div class="Item" v-for="Questionnaire in QuestionnaireList" :key="Questionnaire.id">
        <el-image class="Img" :src="`${this.$ImgUrl}?id=${Questionnaire.id}`"/>
        <div class="Title">
          <el-text truncated>{{ Questionnaire.name }}</el-text>
        </div>
        <div class="State">
          <p>{{ Questionnaire.state }}</p>
          <status :type="QuestionnaireStatus(Questionnaire.state)"/>
        </div>
        <div class="Toolbox">
          <div class="Item" @click="Open(Questionnaire.id)">
            <icon type="QuestionBank" class="icon"></icon>
          </div>
          <div class="Item" @click="ShowToolQuestionnaire(Questionnaire.id)">
            <icon type="Config" class="icon"></icon>
          </div>
        </div>
      </div>
      <!--问卷信息抽屉-->
      <el-drawer v-model="Operate.OperateTool" :title="'更多操作 问卷ID:' + Operate.ID">
        <el-form label-position="top" :model="Operate">
          <el-form-item label="问卷名" prop="Name">
            <el-input v-model="Operate.Name" placeholder="请输入问卷名!"/>
          </el-form-item>
          <el-form-item label="用户组" prop="UserGroups">
            <SelectGroupsList v-model="Operate.Groups"/>
          </el-form-item>
          <el-form-item label="时间" prop="Time">
            <el-date-picker
              v-model="Operate.Time"
              type="datetimerange"/>
          </el-form-item>
          <el-form-item label="题库" prop="QuestionBank">
            <SelectQuestionBank v-model="Operate.QuestionBank"/>
          </el-form-item>
          <el-form-item label="允许违规次数" prop="Violation">
            <el-input-number
              v-model="Operate.Violation"
              controls-position="right"
              :min="0"/>
          </el-form-item>
          <el-form-item label="问卷允许锁定次数" prop="Lock">
            <el-input-number
              v-model="Operate.Lock"
              controls-position="right"
              :min="0"/>
          </el-form-item>
          <el-form-item label="状态" prop="State">
            <el-select v-model="Operate.State" placeholder="请选择状态!">
              <el-option label="正常" value="正常"/>
              <el-option label="关闭" value="关闭"/>
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="QuestionnaireModify">保存信息</el-button>
            <el-popconfirm
              title="该操作会将该问卷已提交的数据一并删除!"
              confirm-button-text="我知道我在做什么!"
              confirm-button-type="danger"
              cancel-button-text="感谢开发者给的取消按钮"
              cancel-button-type="primary"
              icon="WarnTriangleFilled"
              width="400"
              @confirm="DeleteQuestionnaire">
              <template #reference>
                <el-button type="danger">删除问卷</el-button>
              </template>
            </el-popconfirm>
          </el-form-item>
        </el-form>
      </el-drawer>
    </div>
    <el-empty description="无数据" v-if="NoData"/>
  </AdminFramework>
</template>

<style scoped lang="less">
.Tool {
  margin-top: 20px;
  padding: 0 20px;
  display: grid;
  grid-template-columns: 1fr auto;
}

.Main {
  margin-top: 10px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 10px;

  .Item:hover {
    box-shadow: rgba(0, 0, 0, 0.35) 0 5px 15px;
  }

  .Item {
    width: 300px;
    height: fit-content;
    border-radius: 10px;
    background: #fff;
    cursor: pointer;
    transition: all 0.5s;
    box-shadow: rgba(0, 0, 0, 0.35) 0 0 3px;

    .Img {
      width: 100%;
      height: 187px;
      border-radius: 10px 10px 0 0;
    }

    .Title {
      margin-top: 10px;
      padding: 0 10px;
      font-size: 20px;
      font-weight: bold;
      text-align: center;
    }

    .State {
      margin: 10px;
      display: flex;
      justify-content: center;
      align-items: center;

      p {
        margin-right: 20px;
      }
    }

    .Toolbox {
      display: flex;

      .Item {
        height: 50px;
        border: 1px solid #CCBCBC9B;
        background: #FFFFFF6C;
        box-shadow: none;
        display: flex;
        justify-content: center;
        align-items: center;

        .icon {
          font-size: 20px;
          transition: all 0.5s;
        }
      }

      .Item:hover {
        .icon {
          font-size: 25px;
        }
      }

      .Item:nth-of-type(1) {
        border-radius: 0 0 0 5px;
      }

      .Item:nth-of-type(2) {
        border-radius: 0 0 5px 0;
      }
    }
  }
}
</style>
