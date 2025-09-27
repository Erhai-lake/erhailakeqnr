import { createStore } from 'vuex'
import createPersistedState from 'vuex-persistedstate'

export default createStore({
  plugins: [createPersistedState()],
  state: {
    UserName: '',
    UserID: '',
    UserGroups: [],
    LoginTime: ''
  },
  getters: {},
  mutations: {
    setUserName (state, newName) {
      state.UserName = newName
    },
    setUserID (state, UserID) {
      state.UserID = UserID
    },
    setUserGroups (state, newUserGroups) {
      state.UserGroups = newUserGroups
    },
    setLoginTime (state, newLoginTime) {
      state.LoginTime = newLoginTime
    }
  },
  actions: {},
  modules: {}
})
