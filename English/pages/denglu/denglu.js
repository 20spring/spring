// login.js
// 初始化数据库（使用全局云开发配置）
const db = wx.cloud.database();
const userCollection = db.collection('users');

Page({
  data: {
    zhanghao: '', // 账号
    mima: '', // 密码
    querenmima: '', // 确认密码
    isRegister: false, // 是否为注册模式
    isLoading: false, // 加载状态
    pageLoaded: false // 页面加载完成状态
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // 页面加载时不立即检查登录状态，避免阻塞页面渲染
    this.setData({ pageLoaded: true });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    setTimeout(() => {
      const isLogin = wx.getStorageSync('isLogin');
      const userInfo = wx.getStorageSync('userInfo');
      if (isLogin && userInfo) {
        if (userInfo.isAdmin) {
          wx.redirectTo({ url: '/pages/admin/admin' });
        } else {
          wx.switchTab({ url: '/pages/shouye/shouye' });
        }
      }
    }, 100);
  },

  /**
   * 切换到登录模式
   */
  switchToLogin: function () {
    this.setData({
      isRegister: false,
      querenmima: ''
    });
  },

  /**
   * 切换到注册模式
   */
  switchToRegister: function () {
    this.setData({
      isRegister: true
    });
  },

  /**
   * 账号输入事件
   */
  zhanghaoInput: function (e) {
    let value = e.detail.value;
    // 只允许输入英文字母
    value = value.replace(/[^a-zA-Z]/g, '');
    this.setData({
      zhanghao: value
    });
  },

  /**
   * 密码输入事件
   */
  mimaInput: function (e) {
    this.setData({
      mima: e.detail.value
    });
  },

  /**
   * 确认密码输入事件
   */
  querenmimaInput: function (e) {
    this.setData({
      querenmima: e.detail.value
    });
  },

  /**
   * 验证表单数据
   */
  validateForm: function () {
    const { zhanghao, mima, querenmima, isRegister } = this.data;
    
    // 验证账号
    if (!zhanghao.trim()) {
      wx.showToast({
        title: '请输入账号',
        icon: 'none',
        duration: 1500,
        mask: true
      });
      return false;
    }
    
    // 注册时验证账号格式
    if (isRegister) {
      const accountRegex = /^[a-zA-Z]+$/;
      if (!accountRegex.test(zhanghao)) {
        wx.showToast({
          title: '账号只能使用英文字母',
          icon: 'none',
          duration: 1500,
          mask: true
        });
        return false;
      }
      // 验证账号前四位必须为qxzz
      if (!zhanghao.startsWith('qxzz')) {
        wx.showToast({
          title: '请了解注册规则',
          icon: 'none',
          duration: 1500,
          mask: true
        });
        return false;
      }
      if (zhanghao.length > 20) {
        wx.showToast({
          title: '账号长度不能超过20位',
          icon: 'none',
          duration: 1500,
          mask: true
        });
        return false;
      }
    }
    
    // 验证密码
    if (!mima) {
      wx.showToast({
        title: '请输入密码',
        icon: 'none',
        duration: 1500,
        mask: true
      });
      return false;
    }
    
    // 注册时验证密码长度
    if (isRegister) {
      if (mima.length < 6) {
        wx.showToast({
          title: '密码长度至少6位',
          icon: 'none',
          duration: 1500,
          mask: true
        });
        return false;
      }
      if (mima.length > 20) {
        wx.showToast({
          title: '密码长度不能超过20位',
          icon: 'none',
          duration: 1500,
          mask: true
        });
        return false;
      }
    }
    
    // 注册时验证确认密码
    if (isRegister && mima !== querenmima) {
      wx.showToast({
        title: '两次输入的密码不一致',
        icon: 'none',
        duration: 1500,
        mask: true
      });
      return false;
    }
    
    return true;
  },

  /**
   * 登录事件
   */
  denglu: function (e) {
    // 验证表单
    if (!this.validateForm()) {
      return;
    }

    const { zhanghao, mima } = this.data;

    // 设置加载状态
    this.setData({
      isLoading: true
    });

    // 管理员登录验证
    if (zhanghao.trim() === 'admin' && mima.trim() === 'admin123') {
      // 管理员登录成功
      wx.setStorageSync('isLogin', true);
      wx.setStorageSync('userInfo', {
        zhanghao: 'admin',
        mima: 'admin123',
        isAdmin: true
      });

      wx.showToast({
        title: '管理员登录成功',
        icon: 'none',
        duration: 1500,
        mask: true,
        success: () => {
          // 登录成功后跳转到后台管理页面
          setTimeout(() => {
            wx.navigateTo({
              url: '/pages/admin/admin'
            });
          }, 1500);
        }
      });
    } else {
      // 普通用户登录验证
      userCollection.where({
        username: zhanghao.trim()
      }).get()
      .then(res => {
        if (res.data.length > 0) {
          const user = res.data[0];
          // 验证密码
          if (user.password === mima.trim()) {
            // 登录成功，保存登录状态
          wx.setStorageSync('isLogin', true);
          wx.setStorageSync('userInfo', {
            zhanghao: user.username,
            mima: user.password
          });

            // 使用符合UI风格的自定义提示
            wx.showToast({
              title: '登录成功',
              icon: 'none',
              duration: 1500,
              mask: true,
              success: () => {
                setTimeout(() => {
                  wx.switchTab({ url: '/pages/shouye/shouye' });
                }, 1500);
              }
            });
          } else {
            // 密码错误
            wx.showToast({
              title: '登录失败，密码错误',
              icon: 'none',
              duration: 1500,
              mask: true
            });
            
            // 恢复按钮状态
            this.setData({
              isLoading: false
            });
          }
        } else {
          // 登录失败
          wx.showToast({
            title: '登录失败，请检查账号密码',
            icon: 'none',
            duration: 1500,
            mask: true
          });
          
          // 恢复按钮状态
          this.setData({
            isLoading: false
          });
        }
      })
      .catch(err => {
        // 如果是集合不存在的错误，提示用户先注册
        if (err.errCode === -501007) {
          wx.showToast({
            title: '账号不存在，请先注册',
            icon: 'none',
            duration: 1500
          });
        } else {
          wx.showToast({
            title: '登录失败，请稍后重试',
            icon: 'none',
            duration: 1500
          });
        }
        
        // 恢复按钮状态
        this.setData({
          isLoading: false
        });
      });
    }
  },

  /**
   * 注册事件
   */
  zhuce: function (e) {
    // 验证表单
    if (!this.validateForm()) {
      return;
    }

    const { zhanghao, mima, querenmima } = this.data;

    // 设置加载状态
    this.setData({
      isLoading: true
    });

    // 检查账号是否已存在
    userCollection.where({
      username: zhanghao.trim()
    }).get()
    .then(res => {
      if (res.data.length > 0) {
        // 账号已存在
        wx.showToast({
          title: '注册失败，账号已存在',
          icon: 'none',
          duration: 1500
        });
        
        // 恢复按钮状态
        this.setData({
          isLoading: false
        });
      } else {
        // 账号不存在，创建新用户
        userCollection.add({
          data: {
            username: zhanghao.trim(),
            password: mima.trim(),
            createdAt: new Date(),
            updatedAt: new Date()
          }
        })
        .then(res => {
          // 注册成功
          wx.showToast({
            title: '注册成功',
            icon: 'success',
            duration: 1500,
            success: () => {
              // 注册成功后自动登录
              setTimeout(() => {
                wx.setStorageSync('isLogin', true);
                wx.setStorageSync('userInfo', {
                  zhanghao: zhanghao.trim(),
                  mima: mima.trim()
                });
                
                // 跳转到首页
                wx.switchTab({ url: '/pages/shouye/shouye' });
              }, 1500);
            }
          });
        })
        .catch(err => {
          // 尝试使用不同的方式创建用户，不使用serverDate
          try {
            userCollection.add({
              data: {
                username: zhanghao.trim(),
                password: mima.trim()
              }
            })
            .then(res => {
              wx.showToast({
                title: '注册成功',
                icon: 'success',
                duration: 1500,
                success: () => {
                  setTimeout(() => {
                    wx.setStorageSync('isLogin', true);
                    wx.setStorageSync('userInfo', {
                      zhanghao: zhanghao.trim(),
                      mima: mima.trim()
                    });
                    wx.switchTab({ url: '/pages/shouye/shouye' });
                  }, 1500);
                }
              });
            })
            .catch(err2 => {
              wx.showToast({
                title: '注册失败，请稍后重试',
                icon: 'none',
                duration: 1500
              });
              this.setData({ isLoading: false });
            });
          } catch (e) {
            wx.showToast({
              title: '注册失败，请稍后重试',
              icon: 'none',
              duration: 1500
            });
            this.setData({ isLoading: false });
          }
        });
      }
    })
    .catch(err => {
      try {
        userCollection.add({
          data: {
            username: zhanghao.trim(),
            password: mima.trim()
          }
        })
        .then(res => {
          wx.showToast({
            title: '注册成功',
            icon: 'success',
            duration: 1500,
            success: () => {
              setTimeout(() => {
                wx.setStorageSync('isLogin', true);
                wx.setStorageSync('userInfo', {
                  zhanghao: zhanghao.trim(),
                  mima: mima.trim()
                });
                wx.switchTab({ url: '/pages/shouye/shouye' });
              }, 1500);
            }
          });
        })
        .catch(err2 => {
          wx.showToast({
            title: '注册失败，请检查数据库权限',
            icon: 'none',
            duration: 2000
          });
          this.setData({ isLoading: false });
        });
      } catch (e) {
        wx.showToast({
          title: '注册失败，请稍后重试',
          icon: 'none',
          duration: 1500
        });
        this.setData({ isLoading: false });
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
