<script>
import { ElMessage } from 'element-plus'
import SelectGroupsList from '@/components/SelectGroupsList.vue'
import AdminFramework from '@/components/AdminFramework.vue'

export default {
  components: {
    AdminFramework,
    SelectGroupsList
  },
  data () {
    return {
      ExcelSpinning: false,
      Retrieval: {
        Name: '',
        UserGroups: ''
      },
      UserNewForm: {
        Name: '',
        Password: '',
        UserGroups: [],
        Tool: false,
        ExcelDialog: false
      },
      Operate: {
        ID: 0,
        Name: '',
        Password: '',
        UserGroups: [],
        OperateTool: false
      },
      UserList: [],
      NoData: false,
      Page: 1,
      PageSize: 10,
      Total: 10
    }
  },
  computed: {
    // 用户状态
    UserStates () {
      return this.UserList.reduce((states, user) => {
        states[user.id] = user.state === '1'
        return states
      }, {})
    }
  },
  methods: {
    // 获取用户列表
    async FetchData () {
      if (this.Retrieval.UserGroups === undefined) {
        this.Retrieval.UserGroups = ''
      }
      const response = await this.$axios(`${this.$APIUrl}List/Users.php`, {
        name: this.Retrieval.Name,
        group: this.Retrieval.UserGroups,
        page: this.Page,
        pagesize: this.PageSize
      }, '用户列表获取失败')
      if (response && response.code === 0) {
        this.NoData = false
        ElMessage.success('用户列表获取成功')
        this.UserList = response.data
        this.Total = response.total
      } else {
        this.NoData = true
        this.UserList = []
        ElMessage.error(response.message)
      }
    },
    // 新建用户
    async UserNew () {
      if (!this.UserNewForm.Name) {
        ElMessage.error('用户名不能为空')
        return
      }
      if (!this.UserNewForm.Password) {
        ElMessage.error('密码不能为空')
        return
      }
      if (this.UserNewForm.UserGroups.length === 0) {
        ElMessage.error('用户组不能为空')
        return
      }
      const response = await this.$axios(`${this.$APIUrl}New/User.php`, {
        name: this.UserNewForm.Name,
        password: this.UserNewForm.Password,
        groups: this.UserNewForm.UserGroups.join(',')
      }, '用户创建失败')
      if (response && response.code === 0) {
        ElMessage.success((response.data))
        this.UserNewForm.Name = ''
        this.UserNewForm.Password = ''
        this.UserNewForm.UserGroups = []
        await this.FetchData()
        this.UserNewForm.Tool = false
      } else {
        ElMessage.error(response.message)
      }
    },
    // Excel批量新建用户
    beforeUpload (file) {
      this.ExcelSpinning = true
      const isExcel = file.type === 'application/vnd.ms-excel' || file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      if (!isExcel) {
        this.$message.error('只允许上传Excel文件')
        this.ExcelSpinning = false
      }
      return isExcel
    },
    // Excel批量新建用户成功返回
    async handleUploadSuccess (response) {
      if (response.code === 0) {
        ElMessage.success(response.data)
        await this.FetchData()
        this.UserNewForm.ExcelDialog = false
        this.ExcelSpinning = false
      } else {
        ElMessage.error(response.message)
      }
    },
    // Excel批量新建用户错误返回
    handleUploadError (error) {
      ElMessage.error('上传文件时发生错误:', error)
      this.ExcelSpinning = false
    },
    // 获取用户信息
    async ShowToolOperate (ID) {
      this.Operate.OperateTool = true
      const response = await this.$axios(`${this.$APIUrl}Seek/User.php`, {
        id: ID
      }, '用户信息获取失败')
      if (response && response.code === 0) {
        this.Operate.ID = response.data.id
        this.Operate.Name = response.data.name
        this.Operate.Password = response.data.password
        this.Operate.UserGroups = response.data.groups
      } else {
        ElMessage.error(response.message)
      }
    },
    // 修改用户信息
    async UserModify () {
      if (!this.Operate.Name) {
        ElMessage.error('用户名不能为空')
        return
      }
      if (!this.Operate.Password) {
        ElMessage.error('密码不能为空')
        return
      }
      if (this.Operate.UserGroups.length === 0) {
        ElMessage.error('用户组不能为空')
        return
      }
      const response = await this.$axios(`${this.$APIUrl}Modify/User.php`, {
        id: this.Operate.ID,
        name: this.Operate.Name,
        password: this.Operate.Password,
        groups: this.Operate.UserGroups.join(',')
      }, '信息修改失败')
      if (response && response.code === 0) {
        ElMessage.success(response.data)
        this.Operate.Name = ''
        this.Operate.Password = ''
        this.Operate.UserGroups = []
        await this.FetchData()
        this.Operate.OperateTool = false
      } else {
        ElMessage.error(response.message)
      }
    },
    // 切换状态
    async ToggleState (event, userId) {
      const response = await this.$axios(`${this.$APIUrl}State/User.php`, {
        id: userId
      }, '状态切换失败')
      if (response && response.code === 0) {
        ElMessage.success((response.data))
        await this.FetchData()
      } else {
        ElMessage.error(response.message)
      }
    },
    // 删除用户
    async DeleteUser () {
      const response = await this.$axios(`${this.$APIUrl}Delete/User.php`, {
        id: this.Operate.ID
      }, '用户删除失败')
      if (response && response.code === 0) {
        ElMessage.success((response.data))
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
      <!--筛选用户-->
      <div style="display:flex;">
        <SelectGroupsList v-model="Retrieval.UserGroups" style="margin-right: 10px;"/>
        <el-input
          style="margin-right: 10px;"
          v-model="Retrieval.Name"
          placeholder="输入用户名"/>
        <el-button style="margin-right: 10px;" type="primary" @click="FetchData">筛选</el-button>
      </div>
      <div></div>
      <!--新建用户-->
      <div>
        <el-dropdown trigger="click">
          <el-button type="primary">新建用户</el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="this.UserNewForm.Tool = true">在系统创建</el-dropdown-item>
              <el-dropdown-item @click="this.UserNewForm.ExcelDialog = true">Excel表格批量创建</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <!--系统创建用户-->
        <el-drawer v-model="UserNewForm.Tool" title="新建用户">
          <el-form label-position="top" :model="UserNewForm">
            <el-form-item label="用户名" prop="Name">
              <el-input v-model="UserNewForm.Name" placeholder="请输入用户名!"/>
            </el-form-item>
            <el-form-item label="密码" prop="Password">
              <el-input v-model="UserNewForm.Password" placeholder="请输入密码!"/>
            </el-form-item>
            <el-form-item label="用户组" prop="UserGroups">
              <SelectGroupsList v-model="UserNewForm.UserGroups" style="margin-right: 10px;"/>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="UserNew">新建用户</el-button>
            </el-form-item>
          </el-form>
        </el-drawer>
        <!--Excel表格创建-->
        <el-dialog v-model="UserNewForm.ExcelDialog" title="Excel表格批量创建" width="30%" center>
          <p style="text-align: center;">自动创建用户组 规避已存在用户</p>
          <el-upload
            v-loading="ExcelSpinning"
            element-loading-text="上传中..."
            drag
            :before-upload="beforeUpload"
            :action="`${this.$APIUrl}New/UserExcel.php`"
            @success="handleUploadSuccess"
            @error="handleUploadError"
            :show-file-list="false">
            <icon type="Upload" style="font-size: 80px;margin-bottom: 20px;"></icon>
            <div>点击或者拖拽Excel文件到此处</div>
          </el-upload>
          <ol class="Bo">
            <li>Excel A列 会被解析为用户组</li>
            <li>Excel B列 会被解析为用户名</li>
            <li>Excel C列 会被解析为登入密码</li>
          </ol>
        </el-dialog>
      </div>
    </div>
    <!--用户列表-->
    <div class="User">
      <!--表头-->
      <div class="Item Head">
        <div>编号</div>
        <div>用户名</div>
        <div>用户组</div>
        <div>状态</div>
        <div>更多</div>
      </div>
      <!--表项-->
      <div>
        <div class="Item" v-for="user in UserList" :key="user.id">
          <div>{{ user.id }}</div>
          <div>{{ user.name }}</div>
          <div>{{ user.groups }}</div>
          <div>
            <label class="switch">
              <input type="checkbox" :checked="UserStates[user.id]" @change="ToggleState($event, user.id)">
              <div class="slider round"></div>
            </label>
          </div>
          <div>
            <el-button type="primary" @click="ShowToolOperate(user.id)">更多操作</el-button>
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
      <!--用户信息抽屉-->
      <el-drawer v-model="Operate.OperateTool" :title="'更多操作 用户ID:' + Operate.ID">
        <el-form label-position="top" :model="Operate">
          <el-form-item label="用户名" prop="Name">
            <el-input v-model="Operate.Name" placeholder="请输入用户名!"/>
          </el-form-item>
          <el-form-item label="密码" prop="Password">
            <el-input v-model="Operate.Password" placeholder="请输入密码!"/>
          </el-form-item>
          <el-form-item label="用户组" prop="UserGroups">
            <SelectGroupsList v-model="Operate.UserGroups" style="margin-right: 10px;"/>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="UserModify">保存信息</el-button>
            <el-popconfirm
              title="您确定要删除该用户?"
              confirm-button-text="我知道我在做什么!"
              confirm-button-type="danger"
              cancel-button-text="感谢开发者给的取消按钮"
              cancel-button-type="primary"
              icon="WarnTriangleFilled"
              width="400"
              @confirm="DeleteUser">
              <template #reference>
                <el-button type="danger">删除用户</el-button>
              </template>
            </el-popconfirm>
          </el-form-item>
        </el-form>
      </el-drawer>
    </div>
  </AdminFramework>
</template>

<style scoped lang="less">
.Tool {
  margin-top: 20px;
  padding: 0 20px;
  display: grid;
  grid-template-columns: auto 1fr auto;

  .Bo {
    padding: 20px;
    box-sizing: border-box;
    background: #80CEFF49;
    border: 1px solid #80ceff;
  }
}

.User {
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

      .More {
        padding: 10px 50px;
      }
    }

    .switch {
      position: relative;
      display: inline-block;
      width: 60px;
      height: 24px;
    }

    .switch input {
      display: none;
    }

    .slider {
      position: absolute;
      cursor: pointer;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: #ccc;
      transition: .4s;
      border-radius: 34px;
    }

    .slider:before {
      position: absolute;
      content: "";
      height: 20px;
      width: 20px;
      left: 7px;
      bottom: 1px;
      background-color: white;
      transition: .4s;
      border-radius: 50%;
    }

    input:checked + .slider {
      background-color: #2196F3;
    }

    input:focus + .slider {
      box-shadow: 0 0 1px #2196F3;
    }

    input:checked + .slider:before {
      transform: translateX(26px);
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
