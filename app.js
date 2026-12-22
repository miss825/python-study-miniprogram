// app.js
App({
  onLaunch() {
    // 微信小程序的 JS 环境里没有 window 对象；
    // 这里补一个指向全局对象的 window，供 Skulpt 运行库挂载 Sk 使用。
    if (typeof globalThis !== 'undefined' && typeof globalThis.window === 'undefined') {
      try { globalThis.window = globalThis; } catch (e) { /* ignore */ }
    }
  },
  globalData: {}
});