// Vue
import { createApp } from 'vue'
import App from '@/App.vue'

// UI库 中文 图标
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import 'element-plus/dist/index.css'
import { createFromIconfontCN } from '@ant-design/icons-vue'

// Vue路由
import router from '@/router'

// Vuex状态管理
import store from '@/store'

// 状态指示器
import { Vue3StatusIndicator } from 'vue3-status-indicator'
import 'vue3-status-indicator/dist/style.css'

// markdown编辑器/预览器
import VMdEditor from '@kangc/v-md-editor'
import '@kangc/v-md-editor/lib/style/base-editor.css'
import VMdPreview from '@kangc/v-md-editor/lib/preview'
import '@kangc/v-md-editor/lib/style/preview.css'
import githubTheme from '@kangc/v-md-editor/lib/theme/github.js'
import '@kangc/v-md-editor/lib/theme/style/github.css'

// 代码高亮
import hljs from 'highlight.js'

// dayjs
import dayjs from 'dayjs'
import isLeapYear from 'dayjs/plugin/isLeapYear'
import 'dayjs/locale/zh-cn'

// axios
import Axios from '@/assets/axios.js'

dayjs.extend(isLeapYear)

const app = createApp(App)

app.use(Axios)

// 线上环境( ⚠ 注意 ⚠ )
// app.config.globalProperties.$APIUrl = 'https://ks.elake.top/API/'
// app.config.globalProperties.$ImgUrl = 'https://imgapi.cn/api.php?zd=pc&fl=fengjing&gs=images'
// const icon = createFromIconfontCN({
//   scriptUrl: '//ks.elake.top/API/icon.js'
// })

// 测试环境
app.config.globalProperties.$APIUrl = 'http://localhost/'
app.config.globalProperties.$ImgUrl = 'http://localhost/img.jpg'
const icon = createFromIconfontCN({
  scriptUrl: 'http://localhost/icon.js'
})

// 一言开关
app.config.globalProperties.$Hitokoto = true

// 快速跳转开关
app.config.globalProperties.QuickJump = true

app.use(ElementPlus, {
  size: 'large',
  zIndex: 3000,
  locale: zhCn
})
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
app.component('icon', icon)
app.component('status', Vue3StatusIndicator)
VMdEditor.use(githubTheme, {
  Hljs: hljs
})
VMdPreview.use(githubTheme, {
  Hljs: hljs
})
app.use(VMdEditor)
app.use(VMdPreview)
dayjs.extend(isLeapYear)
dayjs.locale('zh-cn')
app.use(router)
app.use(store)
app.mount('#app')
