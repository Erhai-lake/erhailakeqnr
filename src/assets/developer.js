// 禁用F12
window.addEventListener('keydown', function (event) {
  if (event.key === 'F12') {
    event.preventDefault()
    return false
  }
})
// 禁用调试工具
const threshold = 160
// eslint-disable-next-line no-unused-vars
let check
window.addEventListener('load', function () {
  check = setInterval(function () {
    if (window.outerWidth - window.innerWidth > threshold ||
      window.outerHeight - window.innerHeight > threshold) {
      // 如果打开控制台，则刷新页面
      window.location.reload()
    }
  }, 1000)
})

// 屏蔽右键菜单、选中、复制、剪贴、粘贴
document.addEventListener('contextmenu', function (event) {
  event.preventDefault()
})
document.addEventListener('selectstart', function (event) {
  event.preventDefault()
})
document.addEventListener('copy', function (event) {
  event.preventDefault()
})
document.addEventListener('cut', function (event) {
  event.preventDefault()
})
document.addEventListener('paste', function (event) {
  event.preventDefault()
})
