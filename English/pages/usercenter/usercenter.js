// usercenter.js
Page({
  data: {
    userInfo: null,
    pageLoaded: false
  },
  
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function(options) {
    // 页面加载时检查登录状态
    const isLogin = wx.getStorageSync('isLogin');
    if (!isLogin) {
      // 未登录，跳转到登录页面
      wx.redirectTo({
        url: '/pages/denglu/denglu'
      });
      return;
    }
    
    // 获取用户信息
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({
        userInfo: userInfo
      });
    }
    this.setData({ pageLoaded: true });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    // 页面显示时如果用户信息为空，再更新用户信息
    if (!this.data.userInfo) {
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo) {
        this.setData({
          userInfo: userInfo
        });
      }
    }
  },

  toChangePassword: function () {
    wx.navigateTo({ url: '/pages/changepassword/changepassword' });
  },

  toErrorBook: function () {
    wx.navigateTo({ url: '/pages/errorbook/errorbook' });
  },

  toFeedback: function () {
    wx.showToast({ title: '功能开发中', icon: 'none', duration: 1500 });
  },

  logout: function () {
    wx.showModal({
      title: '退出登录',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('isLogin');
          wx.removeStorageSync('userInfo');
          wx.reLaunch({ url: '/pages/denglu/denglu' });
        }
      }
    });
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    // 页面隐藏时的操作
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    // 页面卸载时的操作
  }
});