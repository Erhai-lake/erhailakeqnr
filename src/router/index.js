import { createRouter, createWebHashHistory } from 'vue-router'
import { isAsync } from '@babel/core/lib/gensync-utils/async'
import store from '@/store'

const routes = [
  // 用户端
  {
    path: '/',
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        component: () => import('@/views/User/HomePage.vue')
      },
      {
        path: ':id',
        component: () => import('@/views/User/Questionnaire.vue')
      },
      {
        path: 'history',
        children: [
          {
            path: '',
            component: () => import('@/views/User/History.vue')
          },
          {
            path: ':id',
            component: () => import('@/views/User/HistoryItem.vue')
          }
        ]
      }
    ]
  },
  // 登录页
  {
    path: '/login',
    component: () => import('@/views/Login.vue')
  },
  // 后台管理页面
  {
    path: '/admin',
    meta: { requiresAdmin: true },
    children: [
      {
        path: '',
        component: () => import('@/views/Admin/HomePage.vue')
      },
      {
        path: 'questionnaire',
        children: [
          {
            path: '',
            component: () => import('@/views/Admin/QuestionnaireCenter.vue')
          },
          {
            path: ':QuestionnaireID',
            children: [
              {
                path: '',
                component: () => import('@/views/Admin/Browse.vue')
              },
              {
                path: ':StorageID',
                component: () => import('@/views/Admin/BrowseItem.vue')
              }
            ]
          }
        ]
      },
      {
        path: 'questionbank',
        children: [
          {
            path: '',
            component: () => import('@/views/Admin/QuestionBank.vue')
          },
          {
            path: ':id',
            component: () => import('@/views/Admin/QuestionBankItem.vue')
          }
        ]
      },
      {
        path: 'config',
        children: [
          {
            path: '',
            component: () => import('@/views/Admin/Config/User.vue')
          },
          {
            path: 'usergroups',
            component: () => import('@/views/Admin/Config/UserGroups.vue')
          }
        ]
      },
      {
        path: 'updatelog',
        component: () => import('@/views/Admin/Update.vue')
      }
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  // 访问的是用户端
  if (to.meta.requiresAuth) {
    // 判断是否登入
    if (isAsync(store.state.UserGroups)) {
      // 放行
      next()
    } else {
      // 没登入还想访问?滚去登入
      next('/login')
    }
    return
  }

  // 访问的是后台
  if (to.meta.requiresAdmin) {
    // 判断是否登入
    if (isAsync(store.state.UserGroups)) {
      // 判断是否有管理员权限
      if (store.state.UserGroups.includes('admin')) {
        // 放行
        next()
      } else {
        // 没权限给访问后台,给老子滚
        next('/')
      }
    } else {
      // 滚去登入
      next('/login')
    }
    return
  }

  // 其他情况,正常放行
  next()
})

export default router
