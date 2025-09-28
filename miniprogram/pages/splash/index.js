Page({
  data: {},

  onLoad() {
    // 延迟2秒以展示启动画面
    setTimeout(() => {
      this.checkUserInfo();
    }, 2000);
  },

  checkUserInfo() {
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo) {
      // 如果没有用户信息，跳转到用户信息页
      wx.redirectTo({
        url: '/pages/userInfo/index'
      });
    } else {
      // 如果有用户信息，直接跳转到主页
      wx.redirectTo({
        url: '/pages/record/index'
      });
    }
  }
}); 