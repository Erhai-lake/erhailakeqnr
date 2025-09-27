<script>
import { ElMessage } from 'element-plus'

export default {
  name: 'AdminFramework',
  data () {
    return {
      isCollapse: false,
      Hitokoto: ':D 获取中...'
    }
  },
  methods: {
    async hitokoto () {
      if (this.$Hitokoto) {
        this.Hitokoto = ':D 获取中...'
        const response = await this.$axios('https://international.v1.hitokoto.cn?c=d&c=e&c=h&c=i', {}, '一言获取失败')
        if (response) {
          if (response.from_who === null) {
            this.Hitokoto = `${response.hitokoto} -- ${response.from}`
          } else {
            if (response.from === response.from_who) {
              this.Hitokoto = `${response.hitokoto} -- ${response.from}`
            } else {
              this.Hitokoto = `${response.hitokoto} -- ${response.from}[${response.from_who}]`
            }
          }
        } else {
          ElMessage.error(response.message)
        }
      } else {
        this.Hitokoto = ''
      }
    }
  },
  created () {
    this.hitokoto()
  }
}
</script>

<template>
  <div class="Container">
    <div class="Header">
      <p @click="hitokoto" class="Hitokoto">{{ Hitokoto }}</p>
      <div></div>
      <div>
        <router-link to="/">
          <el-button type="primary" text>用户页</el-button>
        </router-link>
        <router-link to="/login">
          <el-button type="primary" text>登入页</el-button>
        </router-link>
      </div>
    </div>
    <div class="Aside">
      <div class="Logo">
        <div class="Img"></div>
        <p>洱海考试</p>
      </div>
      <div class="Navigation">
        <router-link to="/admin">
          <div class="Item">
            <icon type="User" class="Icon"/>
            <p>首页</p>
          </div>
        </router-link>
        <router-link to="/admin/questionnaire">
          <div class="Item">
            <icon type="Questionnaire" class="Icon"/>
            <p>问卷</p>
          </div>
        </router-link>
        <router-link to="/admin/questionbank">
          <div class="Item">
            <icon type="QuestionBank" class="Icon"/>
            <p>题库</p>
          </div>
        </router-link>
        <div class="Span">
          <icon type="Config" class="Icon"/>
          <p>设置</p>
        </div>
        <router-link to="/admin/config">
          <div class="Item">
            <icon type="User" class="Icon"/>
            <p>用户设置</p>
          </div>
        </router-link>
        <router-link to="/admin/config/usergroups">
          <div class="Item">
            <icon type="UserGroups" class="Icon"/>
            <p>用户组设置</p>
          </div>
        </router-link>
        <router-link to="/admin/updatelog">
          <div class="Item">
            <icon type="Update" class="Icon"/>
            <p>更新日志</p>
          </div>
        </router-link>
      </div>
    </div>
    <div class="Main">
      <slot/>
    </div>
  </div>
</template>

<style scoped lang="less">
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
    grid-template-columns: auto 1fr auto;
    align-items: center;

    .Hitokoto {
      user-select: none;
      cursor: pointer;
    }
  }

  .Aside {
    padding: 20px;
    width: 200px;
    height: 100%;
    grid-area: 1 / 1 / 3 / 2;

    .Logo {
      display: grid;
      grid-template-rows: repeat(2, 1fr);
      justify-content: center;
      align-items: center;

      .Img {
        margin: 0 auto;
        width: 60px;
        height: 60px;
        background: url("@/assets/logo.png") no-repeat 100% 100%/100% 100%;
      }

      p {
        font-size: 20px;
        font-weight: 600;
      }
    }

    .Item,
    .Span {
      padding: 20px 10px;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      transition: all 0.3s;
      cursor: pointer;

      .Icon {
        margin-right: 10px;
        font-size: 25px;
      }
    }

    .Span {
      margin-top: 10px;
      padding: 0;
      color: #747475;
      cursor: auto;
    }

    .Item:hover {
      background: #ecf5ff;
    }

    a {
      text-decoration: none;
      color: #000000;
    }
  }

  .Main {
    padding: 20px;
    width: 100%;
    height: 100%;
    grid-area: 2 / 2 / 3 / 3;
    overflow: auto;
    box-sizing: border-box;
    background-color: #F3F3F3;
  }
}
</style>
