<script>
export default {
  name: 'UserFramework',
  data () {
    return {
      Name: this.$store.state.UserName,
      Groups: this.$store.state.UserGroups.join('/')
    }
  }
}
</script>

<template>
  <div class="Container">
    <div class="Header">
      <div class="Logo">
        <div class="Img"></div>
        <p>洱海考试</p>
      </div>
      <div></div>
      <div class="Navigation">
        <p>{{ Groups }}: {{ Name }}</p>
        <router-link to="/">
          <el-button type="primary" text>考试</el-button>
        </router-link>
        <router-link to="/history">
          <el-button type="primary" text>历史</el-button>
        </router-link>
        <router-link to="/Admin">
          <el-button type="primary" text>后台</el-button>
        </router-link>
        <router-link to="/Login">
          <el-button type="primary" text>登录</el-button>
        </router-link>
      </div>
      <div></div>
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
  grid-template-columns: 1fr;
  grid-template-rows: auto 1fr;

  .Header {
    width: 100%;
    height: 64px;
    grid-area: 1 / 1 / 2 / 2;
    display: grid;
    grid-template-columns: auto 1fr auto;

    .Logo {
      display: grid;
      grid-template-columns: repeat(2, auto);
      justify-content: center;
      align-items: center;

      .Img {
        margin: 0 10px;
        width: 60px;
        height: 60px;
        background: url("@/assets/logo.png") no-repeat 100% 100%/100% 100%;
      }

      p {
        font-size: 20px;
        font-weight: 600;
      }
    }

    .Navigation {
      display: grid;
      grid-template-columns: repeat(5, auto);
      align-items: center;

      a {
        margin: 0 10px;
        color: #000;
        text-decoration: none;
      }
    }
  }

  .Main {
    width: 100%;
    height: 100%;
    grid-area: 2 / 1 / 3 / 2;
    overflow: auto;
    box-sizing: border-box;
    background-color: #F3F3F3;
  }
}
</style>
