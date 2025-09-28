Page({
  data: {
    nickname: '',
    gender: 'female',
    birthDate: '',
    height: '',
    weight: '',
    currentDate: new Date().toISOString().split('T')[0],
    isFormValid: false
  },

  onLoad() {
    this.checkFormValidity();
  },

  onNicknameInput(e) {
    this.setData({
      nickname: e.detail.value
    });
    this.checkFormValidity();
  },

  selectGender(e) {
    this.setData({
      gender: e.currentTarget.dataset.gender
    });
    this.checkFormValidity();
  },

  onBirthDateChange(e) {
    this.setData({
      birthDate: e.detail.value
    });
    this.checkFormValidity();
  },

  onHeightInput(e) {
    this.setData({
      height: e.detail.value
    });
    this.checkFormValidity();
  },

  onWeightInput(e) {
    this.setData({
      weight: e.detail.value
    });
    this.checkFormValidity();
  },

  checkFormValidity() {
    const { nickname, gender, birthDate, height, weight } = this.data;
    const isFormValid = 
      nickname.trim() !== '' && 
      gender !== '' && 
      birthDate !== '' && 
      height !== '' && 
      weight !== '' &&
      !isNaN(parseFloat(height)) &&
      !isNaN(parseFloat(weight));

    this.setData({ isFormValid });
  },

  calculateAge(birthDate) {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  },

  calculateBMI(weight, height) {
    const heightM = parseFloat(height) / 100;
    return (parseFloat(weight) / (heightM * heightM)).toFixed(1);
  },

  saveUserInfo() {
    const { nickname, gender, birthDate, height, weight } = this.data;
    
    const userInfo = {
      nickname,
      gender,
      birthDate,
      height: parseFloat(height),
      weight: parseFloat(weight),
      age: this.calculateAge(birthDate),
      bmi: this.calculateBMI(weight, height),
      createdAt: new Date().toISOString()
    };

    // 保存用户信息
    wx.setStorageSync('userInfo', userInfo);

    // 保存第一条体重记录
    const weightRecord = {
      date: new Date().toISOString().split('T')[0],
      weight: parseFloat(weight),
      weightUnit: 'kg'
    };

    let records = wx.getStorageSync('healthRecords') || [];
    records.push(weightRecord);
    wx.setStorageSync('healthRecords', records);

    // 跳转到主页
    wx.redirectTo({
      url: '/pages/record/index'
    });
  }
}); 