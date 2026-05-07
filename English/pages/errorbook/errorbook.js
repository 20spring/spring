// errorbook.js
Page({
  data: {
    activeTab: 'danxuan', // 当前激活的标签，默认为单选题
    danxuanErrors: [], // 单选题错题
    yueduErrors: [], // 阅读理解错题
    pageLoaded: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function(options) {
    // 加载错题数据
    this.loadErrorData();
    this.setData({ pageLoaded: true });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    // 页面显示时重新加载错题数据
    this.loadErrorData();
  },

  /**
   * 加载错题数据
   */
  loadErrorData: function() {
    // 从本地存储中获取错题数据
    const danxuanErrors = wx.getStorageSync('danxuanErrors') || [];
    const yueduErrors = wx.getStorageSync('yueduErrors') || [];
    
    this.setData({
      danxuanErrors: danxuanErrors,
      yueduErrors: yueduErrors
    });
  },

  /**
   * 切换标签
   */
  switchTab: function(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({
      activeTab: tab
    });
  },

  /**
   * 删除错题
   */
  deleteError: function(e) {
    const type = e.currentTarget.dataset.type;
    const index = e.currentTarget.dataset.index;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这道错题吗？',
      success: (res) => {
        if (res.confirm) {
          let errors = [];
          if (type === 'danxuan') {
            errors = this.data.danxuanErrors;
            errors.splice(index, 1);
            wx.setStorageSync('danxuanErrors', errors);
          } else if (type === 'yuedu') {
            errors = this.data.yueduErrors;
            errors.splice(index, 1);
            wx.setStorageSync('yueduErrors', errors);
          }
          
          // 重新加载数据
          this.loadErrorData();
        }
      }
    });
  },

  /**
   * 返回上一页
   */
  goBack: function () {
    wx.navigateBack({
      delta: 1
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
