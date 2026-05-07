Page({
  data: {
    userInfo: null,
    pageLoaded: false,
    tuijianDanci: [
      { word: 'abandon', phonetic: '/əˈbændən/', meaning: 'v. 放弃；遗弃' },
      { word: 'brilliant', phonetic: '/ˈbrɪliənt/', meaning: 'adj. 杰出的；灿烂的' },
      { word: 'challenge', phonetic: '/ˈtʃælɪndʒ/', meaning: 'n. 挑战；质疑' },
      { word: 'determine', phonetic: '/dɪˈtɜːrmɪn/', meaning: 'v. 决定；确定' },
      { word: 'efficient', phonetic: '/ɪˈfɪʃənt/', meaning: 'adj. 高效的；有能力的' }
    ]
  },
  
  onLoad: function(options) {
    const isLogin = wx.getStorageSync('isLogin');
    if (!isLogin) {
      wx.redirectTo({ url: '/pages/denglu/denglu' });
      return;
    }
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo) {
      this.setData({ userInfo });
    }
    this.setData({ pageLoaded: true });
  },

  onShow: function () {
    if (!this.data.userInfo) {
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo) {
        this.setData({ userInfo });
      }
    }
  },

  toDanxuan() {
    wx.navigateTo({ url: '/pages/danxuan/danxuan' });
  },

  toErrorBook() {
    wx.navigateTo({ url: '/pages/errorbook/errorbook' });
  },

  toAI() {
    wx.switchTab({ url: '/pages/ai/ai' });
  }
});
