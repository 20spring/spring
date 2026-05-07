// admin.js
// 初始化数据库（使用全局云开发配置）
const db = wx.cloud.database();
const userCollection = db.collection('users');
const recordCollection = db.collection('user_records');

Page({
  data: {
    userRecords: [], // 用户做题记录
    totalUsers: 0, // 总用户数
    totalRecords: 0, // 总记录数
    averageRate: 0, // 平均正确率
    selectedDate: '', // 选中的日期
    selectedGroup: '', // 选中的组号
    dateArray: [], // 日期数组
    groupArray: [], // 组号数组
    completedUsers: [], // 已做题的用户
    pageLoaded: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    // 检查登录状态
    const isLogin = wx.getStorageSync('isLogin');
    const userInfo = wx.getStorageSync('userInfo');
    
    if (!isLogin || !userInfo.isAdmin) {
      // 未登录或不是管理员，跳转到登录页面
      wx.redirectTo({
        url: '/pages/denglu/denglu'
      });
      return;
    }
    
    // 初始化数据
    this.initData();
    this.setData({ pageLoaded: true });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    // 页面显示时不立即重新加载数据，避免阻塞页面渲染
    // 数据已经在initData中加载
  },

  /**
   * 初始化数据
   */
  initData: function () {
    // 生成日期数组（寒假期间，从2026年1月15日到2026年2月25日）
    const dateArray = [];
    const startDate = new Date(2026, 0, 15); // 2026年1月15日
    const endDate = new Date(2026, 1, 25); // 2026年2月25日
    
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      dateArray.push(`${year}-${month}-${day}`);
    }
    
    // 生成组号数组（假设1-20组）
    const groupArray = [];
    for (let i = 1; i <= 20; i++) {
      groupArray.push(`第${i}组`);
    }
    
    this.setData({
      dateArray: dateArray,
      groupArray: groupArray
    });
    
    // 加载数据
    this.loadData();
  },

  /**
   * 加载数据
   */
  loadData: function () {
    const { selectedDate, selectedGroup } = this.data;
    
    // 先查询做题记录，再查询用户信息，减少初始加载时间
    this.getRecordQuery(selectedDate, selectedGroup).get()
    .then(recordsRes => {
      const userRecords = recordsRes.data;
      
      this.setData({
        userRecords: userRecords
      });
      
      // 计算已做题的用户（去重）
      const completedUsers = [...new Set(userRecords.map(record => record.username))];
      
      // 只查询必要的统计信息，不查询所有用户
      this.setData({
        totalUsers: completedUsers.length,
        totalRecords: userRecords.length,
        averageRate: userRecords.length > 0 ? Math.round(userRecords.reduce((sum, record) => sum + record.correctRate, 0) / userRecords.length) : 0,
        completedUsers: completedUsers
      });
    })
    .catch(err => {
      wx.showToast({
        title: '加载数据失败，请重试',
        icon: 'none',
        duration: 1500
      });
    });
  },

  /**
   * 构建记录查询
   */
  getRecordQuery: function (selectedDate, selectedGroup) {
    let query = recordCollection.orderBy('updatedAt', 'desc');
    
    if (selectedDate) {
      query = query.where({
        date: selectedDate
      });
    }
    
    if (selectedGroup) {
      const groupId = selectedGroup.replace('第', '').replace('组', '');
      query = query.where({
        groupId: parseInt(groupId)
      });
    }
    
    return query;
  },





  /**
   * 日期选择器变化
   */
  bindDateChange: function (e) {
    const index = e.detail.value;
    const selectedDate = this.data.dateArray[index];
    
    this.setData({
      selectedDate: selectedDate
    });
    
    // 重新加载数据
    this.loadData();
  },

  /**
   * 组号选择器变化
   */
  bindGroupChange: function (e) {
    const index = e.detail.value;
    const selectedGroup = this.data.groupArray[index];
    
    this.setData({
      selectedGroup: selectedGroup
    });
    
    // 重新加载数据
    this.loadData();
  },





  /**
   * 退出登录
   */
  goBack: function () {
    // 清除登录状态
    wx.removeStorageSync('isLogin');
    wx.removeStorageSync('userInfo');
    
    // 跳转到登录页面
    wx.reLaunch({
      url: '/pages/denglu/denglu'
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
