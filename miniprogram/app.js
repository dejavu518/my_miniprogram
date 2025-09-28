App({
  globalData: {
    userInfo: null,
    units: {
      weight: 'kg',  // 'kg' or 'lb'
      length: 'cm'   // 'cm' or 'inch'
    },
    settings: {
      autoBackup: true,
      dataRetentionDays: 365
    }
  },
  onLaunch() {
    // 初始化云开发
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        env: 'your-env-id',
        traceUser: true,
      });
    }

    // 获取本地存储的单位设置
    const units = wx.getStorageSync('units');
    if (units) {
      this.globalData.units = units;
    }

    // 获取设置
    const settings = wx.getStorageSync('settings');
    if (settings) {
      this.globalData.settings = settings;
    }
  },
  onShow() {
    // 检查并清理过期数据
    this.cleanExpiredData();
  },
  cleanExpiredData() {
    const now = new Date();
    const retentionDays = this.globalData.settings.dataRetentionDays;
    const retentionDate = new Date(now.setDate(now.getDate() - retentionDays));

    try {
      const records = wx.getStorageSync('healthRecords') || [];
      const filteredRecords = records.filter(record => 
        new Date(record.date) >= retentionDate
      );
      wx.setStorageSync('healthRecords', filteredRecords);
    } catch (e) {
      console.error('清理过期数据失败:', e);
    }
  }
}); 