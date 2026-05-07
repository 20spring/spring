// changepassword.js
// 初始化数据库（使用全局云开发配置）
const db = wx.cloud.database();
const userCollection = db.collection('users');

Page({
  data: {
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
    errorMessage: '',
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
    this.setData({ pageLoaded: true });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    // 页面显示时的操作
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
   * 绑定旧密码输入
   */
  bindOldPasswordInput: function(e) {
    this.setData({
      oldPassword: e.detail.value,
      errorMessage: ''
    });
  },

  /**
   * 绑定新密码输入
   */
  bindNewPasswordInput: function(e) {
    this.setData({
      newPassword: e.detail.value,
      errorMessage: ''
    });
  },

  /**
   * 绑定确认密码输入
   */
  bindConfirmPasswordInput: function(e) {
    this.setData({
      confirmPassword: e.detail.value,
      errorMessage: ''
    });
  },

  /**
   * 确认修改密码
   */
  confirmChangePassword: function() {
    const { oldPassword, newPassword, confirmPassword } = this.data;
    
    // 验证输入
    if (!oldPassword) {
      this.setData({
        errorMessage: '请输入旧密码'
      });
      return;
    }
    
    if (!newPassword) {
      this.setData({
        errorMessage: '请输入新密码'
      });
      return;
    }
    
    if (newPassword.length < 6) {
      this.setData({
        errorMessage: '新密码长度至少6位'
      });
      return;
    }
    
    if (newPassword !== confirmPassword) {
      this.setData({
        errorMessage: '两次输入的新密码不一致'
      });
      return;
    }
    
    // 获取当前用户信息
    const userInfo = wx.getStorageSync('userInfo');
    
    // 验证旧密码
    if (oldPassword !== userInfo.mima) {
      this.setData({
        errorMessage: '旧密码输入错误'
      });
      return;
    }
    
    // 更新密码
    userInfo.mima = newPassword;
    wx.setStorageSync('userInfo', userInfo);
    
    // 如果不是管理员，更新数据库中的密码
    if (!userInfo.isAdmin) {
      userCollection.where({
        username: userInfo.zhanghao
      }).update({
        data: {
          password: newPassword,
          updatedAt: new Date()
        }
      }).catch(err => {
        console.log('更新数据库密码失败:', err);
      });
    }
    
    // 显示成功提示
    wx.showToast({
      title: '密码修改成功',
      icon: 'success',
      duration: 1500,
      success: () => {
        // 延迟后返回个人中心页面
        setTimeout(() => {
          wx.navigateBack({
            delta: 1
          });
        }, 1500);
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