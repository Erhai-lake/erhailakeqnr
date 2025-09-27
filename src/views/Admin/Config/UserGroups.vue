<script>
import { ElMessage } from 'element-plus'
import AdminFramework from '@/components/AdminFramework.vue'

export default {
  components: { AdminFramework },
  data () {
    return {
      UserGroupsNewForm: {
        Name: '',
        Tool: false
      },
      Operate: {
        ID: 0,
        Name: '',
        OperateTool: false
      },
      Retrieval: {
        Name: ''
      },
      UserGroupsList: [],
      NoData: false,
      Page: 1,
      PageSize: 10,
      Total: 10
    }
  },
  methods: {
    // 获取用户组列表
    async FetchData () {
      const response = await this.$axios(`${this.$APIUrl}List/Groups.php`, {
        name: this.Retrieval.Name,
        page: this.Page,
        pagesize: this.PageSize
      }, '用户组列表获取失败')
      if (response && response.code === 0) {
        this.NoData = false
        ElMessage.success('用户组列表获取成功')
        this.UserGroupsList = response.data
        this.Total = response.total
      } else {
        this.NoData = true
        this.UserGroupsList = []
        ElMessage.error(response.message)
      }
    },
    // 新建用户组
    async UserGroupsNew () {
      if (!this.UserGroupsNewForm.Name) {
        ElMessage.error('用户组组名不能为空')
        return
      }
      const response = await this.$axios(`${this.$APIUrl}New/Groups.php`, {
        name: this.UserGroupsNewForm.Name
      }, '用户组创建失败')
      if (response && response.code === 0) {
        ElMessage.success(response.data)
        this.UserGroupsNewForm.Name = ''
        await this.FetchData()
        this.UserGroupsNewForm.Tool = false
      } else {
        ElMessage.error(response.message)
      }
    },
    // 删除用户组
    async DeleteUserGroups () {
      const response = await this.$axios(`${this.$APIUrl}Delete/Groups.php`, {
        id: this.Operate.ID
      }, '用户组删除失败')
      if (response && response.code === 0) {
        ElMessage.success((response.data))
        await this.FetchData()
        this.Operate.OperateTool = false
      } else {
        ElMessage.error(response.message)
      }
    },
    // 获取用户组信息
    async ShowToolOperate (ID) {
      this.Operate.OperateTool = true
      const response = await this.$axios(`${this.$APIUrl}Seek/Groups.php`, {
        id: ID
      }, '用户组信息获取失败')
      if (response && response.code === 0) {
        this.Operate.ID = response.data.id
        this.Operate.Name = response.data.name
      } else {
        ElMessage.error(response.message)
      }
    },
    // 修改用户组信息
    async UserGroupsModify () {
      if (!this.Operate.Name) {
        ElMessage.error('用户组组名不能为空')
        return
      }
      const response = await this.$axios(`${this.$APIUrl}Modify/Groups.php`, {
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
    <!--新建用户组-->
    <div class="Tool">
      <div style="display:flex;">
        <el-input
          style="margin-right: 10px;"
          v-model="Retrieval.Name"
          placeholder="输入用户名"/>
        <el-button style="margin-right: 10px;" type="primary" @click="FetchData">筛选</el-button>
      </div>
      <div></div>
      <div>
        <el-button type="primary" @click="this.UserGroupsNewForm.Tool = true">新建用户组</el-button>
        <el-drawer v-model="UserGroupsNewForm.Tool" title="新建用户组">
          <el-form label-position="top" :model="UserGroupsNewForm">
            <el-form-item label="用户组组名" prop="Name">
              <el-input v-model="UserGroupsNewForm.Name" placeholder="请输入用户组组名!"/>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="UserGroupsNew">新建用户组</el-button>
            </el-form-item>
          </el-form>
        </el-drawer>
      </div>
    </div>
    <!--用户组列表-->
    <div class="UserGroups">
      <!--表头-->
      <div class="Item Head">
        <div>编号</div>
        <div>用户组组名</div>
        <div>更多</div>
      </div>
      <!--表项-->
      <div>
        <div class="Item" v-for="UserGroups in UserGroupsList" :key="UserGroups.id">
          <div>{{ UserGroups.id }}</div>
          <div>{{ UserGroups.name }}</div>
          <div>
            <el-button type="primary" @click="ShowToolOperate(UserGroups.id)">更多操作</el-button>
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
      <!--用户组信息抽屉-->
      <el-drawer v-model="Operate.OperateTool" :title="'更多操作 用户组ID:' + Operate.ID">
        <el-form label-position="top" :model="Operate">
          <el-form-item label="用户组组名" prop="Name">
            <el-input v-model="Operate.Name" placeholder="请输入用户组组名!"/>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="UserGroupsModify">保存信息</el-button>
            <el-popconfirm
              title="该操作会将该用户组下的所有用户并为默认用户组!"
              confirm-button-text="我知道我在做什么!"
              confirm-button-type="danger"
              cancel-button-text="感谢开发者给的取消按钮"
              cancel-button-type="primary"
              icon="WarnTriangleFilled"
              width="400"
              @confirm="DeleteUserGroups">
              <template #reference>
                <el-button type="danger">删除用户组</el-button>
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
}

.UserGroups {
  margin: 20px;
  padding: 20px;
  background: #fff;

  .Item {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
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
