App({
  onLaunch() {
    // 初始化云开发
    wx.cloud.init({
      env: 'spring20-2gbmy27y25236e47',
      traceUser: true
    });
  },
  globalData: {
    userInfo: null // 全局共享数据（可根据你的需求修改）
  }
})