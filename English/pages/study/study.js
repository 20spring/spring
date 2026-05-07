Page({
  data: {
    pageLoaded: false
  },
  onLoad() {
    this.setData({ pageLoaded: true });
  },
  toDanxuan() {
    wx.navigateTo({ url: '/pages/danxuan/danxuan' });
  },
  toDanci() {
    wx.showToast({ title: '即将上线', icon: 'none' });
  },
  toYuedu() {
    wx.showToast({ title: '即将上线', icon: 'none' });
  }
});
