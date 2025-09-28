const calculator = require('../../utils/calculator');

Page({
  data: {
    nickname: '',
    gender: '',
    age: '',
    weight: '',
    height: '',
    bmi: '',
    bmiCategory: {
      label: '',
      color: ''
    },
    lastWeight: '',
    lastMeasureDate: '',
    inputWeight: '',
    waist: '',
    hip: '',
    thigh: '',
    calf: '',
    showWeightPopup: false,
    showMeasurementPopup: false,
    recentWeights: [],
    timeRanges: ['最近7天', '最近30天', '最近90天', '全部'],
    timeRangeIndex: 0,
    hasData: false,
    stats: {
      avgWeight: '--',
      maxWeight: '--',
      minWeight: '--'
    },
    currentTrend: 'weight',
    hasWeightData: false,
    hasMeasurementData: false,
    weightStats: {
      avgWeight: '--',
      maxWeight: '--',
      minWeight: '--'
    },
    measurementStats: [],
    measurementTypes: [
      { type: 'waist', label: '腰围', color: '#ff8eb4' },
      { type: 'hip', label: '臀围', color: '#7acbcb' },
      { type: 'thigh', label: '大腿围', color: '#ffb554' },
      { type: 'calf', label: '小腿围', color: '#b48aff' }
    ]
  },

  onLoad() {
    this.loadUserInfo();
    this.loadRecentData();
    this.loadTrendData();
  },

  onShow() {
    // 每次显示页面时重新加载数据
    this.loadRecentData();
    this.loadTrendData();
  },

  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo');
    if (!userInfo) {
      wx.redirectTo({
        url: '/pages/userInfo/index'
      });
      return;
    }

    this.setData({
      nickname: userInfo.nickname,
      gender: userInfo.gender,
      age: userInfo.age,
      height: userInfo.height,
      weight: userInfo.weight,
      bmi: userInfo.bmi,
      bmiCategory: this.getBMICategory(userInfo.bmi, userInfo.gender)
    });
  },

  loadRecentData() {
    const records = wx.getStorageSync('healthRecords') || [];
    if (records.length > 0) {
      // 获取最新的体重记录
      const lastWeightRecord = records.filter(r => r.weight).pop();
      if (lastWeightRecord) {
        this.setData({
          lastWeight: lastWeightRecord.weight
        });
      }

      // 获取最新的围度记录
      const lastMeasureRecord = records.filter(r => r.waist || r.hip || r.thigh || r.calf).pop();
      if (lastMeasureRecord) {
        this.setData({
          lastMeasureDate: lastMeasureRecord.date
        });
      }

      // 获取最近的体重记录用于快速填充
      const recentWeights = [...new Set(
        records.filter(r => r.weight)
          .slice(-5)
          .map(r => r.weight)
      )];
      this.setData({ recentWeights });
    }
  },

  loadTrendData() {
    const { timeRangeIndex, currentTrend } = this.data;
    const records = wx.getStorageSync('healthRecords') || [];

    if (records.length === 0) {
      this.setData({
        hasWeightData: false,
        hasMeasurementData: false
      });
      return;
    }

    // 获取日期范围
    const endDate = new Date();
    let startDate = new Date();
    switch (timeRangeIndex) {
      case 0: // 最近7天
        startDate.setDate(endDate.getDate() - 7);
        break;
      case 1: // 最近30天
        startDate.setDate(endDate.getDate() - 30);
        break;
      case 2: // 最近90天
        startDate.setDate(endDate.getDate() - 90);
        break;
      case 3: // 全部
        startDate = new Date(2020, 0, 1);
        break;
    }

    // 过滤日期范围内的数据
    const filteredRecords = records.filter(record => {
      const recordDate = new Date(record.date);
      return recordDate >= startDate && recordDate <= endDate;
    });

    if (currentTrend === 'weight') {
      this.renderWeightTrend(filteredRecords);
    } else {
      this.renderMeasurementTrend(filteredRecords);
    }
  },

  renderWeightTrend(records) {
    const weightRecords = records.filter(r => r.weight);
    
    if (weightRecords.length === 0) {
      this.setData({ hasWeightData: false });
      return;
    }

    this.setData({ hasWeightData: true });

    const weights = weightRecords.map(r => parseFloat(r.weight));
    const weightStats = {
      avgWeight: (weights.reduce((a, b) => a + b, 0) / weights.length).toFixed(1),
      maxWeight: Math.max(...weights).toFixed(1),
      minWeight: Math.min(...weights).toFixed(1)
    };

    this.setData({ weightStats });

    // 绘制体重趋势图
    const ctx = wx.createCanvasContext('weightChart');
    this.drawTrendChart(ctx, weightRecords, 'weight');
  },

  renderMeasurementTrend(records) {
    const measurementRecords = records.filter(r => r.waist || r.hip || r.thigh || r.calf);
    
    if (measurementRecords.length === 0) {
      this.setData({ hasMeasurementData: false });
      return;
    }

    this.setData({ hasMeasurementData: true });

    // 计算每种围度的最新值和变化量
    const latest = measurementRecords[measurementRecords.length - 1];
    const previous = measurementRecords.length > 1 ? measurementRecords[measurementRecords.length - 2] : null;
    
    const measurementStats = this.data.measurementTypes.map(type => {
      const current = latest[type.type];
      const change = previous ? (current - previous[type.type]).toFixed(1) : 0;
      return {
        label: type.label,
        current: current?.toFixed(1) || '--',
        change: change
      };
    });

    this.setData({ measurementStats });

    // 绘制围度趋势图
    const ctx = wx.createCanvasContext('measurementChart');
    this.drawMeasurementChart(ctx, measurementRecords);
  },

  drawTrendChart(ctx, records, type) {
    const chartWidth = 300;
    const chartHeight = 200;
    const padding = 30;
    const bottomPadding = 60; // 增加底部留白以显示日期

    // 清空画布
    ctx.clearRect(0, 0, chartWidth, chartHeight);

    // 绘制坐标轴
    ctx.beginPath();
    ctx.setStrokeStyle('#CCCCCC');
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, chartHeight - bottomPadding);
    ctx.lineTo(chartWidth - padding, chartHeight - bottomPadding);
    ctx.stroke();

    const values = records.map(r => parseFloat(r[type])).filter(v => !isNaN(v));
    const dates = records.map(r => r.date);

    if (values.length > 1) {
      // 计算比例
      const xStep = (chartWidth - 2 * padding) / (values.length - 1);
      const yScale = (chartHeight - padding - bottomPadding) / (Math.max(...values) - Math.min(...values));

      // 绘制日期
      ctx.setFontSize(20);
      ctx.setTextAlign('center');
      ctx.setTextBaseline('top');
      ctx.setFillStyle('#8e94b4');

      // 选择要显示的日期点（开始、结束和中间）
      const datePoints = [0, Math.floor(dates.length / 2), dates.length - 1];
      datePoints.forEach(i => {
        if (i < dates.length) {
          const x = padding + i * xStep;
          const date = new Date(dates[i]);
          const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;
          ctx.fillText(dateStr, x, chartHeight - bottomPadding + 10);
        }
      });

      // 绘制折线
      ctx.beginPath();
      ctx.setStrokeStyle('#ff8eb4');
      ctx.setLineWidth(2);

      values.forEach((value, index) => {
        const x = padding + index * xStep;
        const y = chartHeight - bottomPadding - (value - Math.min(...values)) * yScale;
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();

      // 绘制数据点和数值
      values.forEach((value, index) => {
        const x = padding + index * xStep;
        const y = chartHeight - bottomPadding - (value - Math.min(...values)) * yScale;
        
        // 绘制点
        ctx.beginPath();
        ctx.setFillStyle('#ff8eb4');
        ctx.arc(x, y, 3, 0, 2 * Math.PI);
        ctx.fill();

        // 在点上方显示数值
        ctx.setFontSize(20);
        ctx.setTextAlign('center');
        ctx.setTextBaseline('bottom');
        ctx.fillText(value.toFixed(1), x, y - 10);
      });
    }

    ctx.draw();
  },

  drawMeasurementChart(ctx, records) {
    const chartWidth = 300;
    const chartHeight = 200;
    const padding = 30;
    const bottomPadding = 60; // 增加底部留白以显示日期

    // 清空画布
    ctx.clearRect(0, 0, chartWidth, chartHeight);

    // 绘制坐标轴
    ctx.beginPath();
    ctx.setStrokeStyle('#CCCCCC');
    ctx.moveTo(padding, padding);
    ctx.lineTo(padding, chartHeight - bottomPadding);
    ctx.lineTo(chartWidth - padding, chartHeight - bottomPadding);
    ctx.stroke();

    // 绘制日期
    const dates = records.map(r => r.date);
    ctx.setFontSize(20);
    ctx.setTextAlign('center');
    ctx.setTextBaseline('top');
    ctx.setFillStyle('#8e94b4');

    // 选择要显示的日期点（开始、结束和中间）
    const datePoints = [0, Math.floor(dates.length / 2), dates.length - 1];
    datePoints.forEach(i => {
      if (i < dates.length) {
        const x = padding + i * ((chartWidth - 2 * padding) / (dates.length - 1));
        const date = new Date(dates[i]);
        const dateStr = `${date.getMonth() + 1}/${date.getDate()}`;
        ctx.fillText(dateStr, x, chartHeight - bottomPadding + 10);
      }
    });

    // 为每种围度绘制折线
    this.data.measurementTypes.forEach(measureType => {
      const values = records
        .map(r => parseFloat(r[measureType.type]))
        .filter(v => !isNaN(v));

      if (values.length > 1) {
        const xStep = (chartWidth - 2 * padding) / (values.length - 1);
        const yScale = (chartHeight - padding - bottomPadding) / (Math.max(...values) - Math.min(...values));

        // 绘制折线
        ctx.beginPath();
        ctx.setStrokeStyle(measureType.color);
        ctx.setLineWidth(2);

        values.forEach((value, index) => {
          const x = padding + index * xStep;
          const y = chartHeight - bottomPadding - (value - Math.min(...values)) * yScale;
          if (index === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        });

        ctx.stroke();

        // 绘制数据点和数值
        values.forEach((value, index) => {
          const x = padding + index * xStep;
          const y = chartHeight - bottomPadding - (value - Math.min(...values)) * yScale;
          
          ctx.beginPath();
          ctx.setFillStyle(measureType.color);
          ctx.arc(x, y, 3, 0, 2 * Math.PI);
          ctx.fill();

          // 在点上方显示数值
          ctx.setFontSize(20);
          ctx.setTextAlign('center');
          ctx.setTextBaseline('bottom');
          ctx.fillText(value.toFixed(1), x, y - 10);
        });
      }
    });

    ctx.draw();
  },

  getBMICategory(bmi, gender) {
    if (gender === 'female') {
      if (bmi < 18.5) {
        return { label: '偏瘦', color: '#FFC2D1' };
      } else if (bmi < 24) {
        return { label: '正常', color: '#FFB7C5' };
      } else if (bmi < 28) {
        return { label: '超重', color: '#FF8FAB' };
      } else {
        return { label: '肥胖', color: '#FF69B4' };
      }
    } else {
      if (bmi < 18.5) {
        return { label: '偏瘦', color: '#FFC2D1' };
      } else if (bmi < 25) {
        return { label: '正常', color: '#FFB7C5' };
      } else if (bmi < 30) {
        return { label: '超重', color: '#FF8FAB' };
      } else {
        return { label: '肥胖', color: '#FF69B4' };
      }
    }
  },

  showWeightInput() {
    this.setData({ showWeightPopup: true });
  },

  hideWeightPopup() {
    this.setData({ showWeightPopup: false });
  },

  showMeasurementInput() {
    this.setData({ showMeasurementPopup: true });
  },

  hideMeasurementPopup() {
    this.setData({ showMeasurementPopup: false });
  },

  onTimeRangeChange(e) {
    this.setData({
      timeRangeIndex: e.detail.value
    });
    this.loadTrendData();
  },

  onWeightInput(e) {
    this.setData({
      inputWeight: e.detail.value
    });
  },

  onWaistInput(e) {
    this.setData({
      waist: e.detail.value
    });
  },

  onHipInput(e) {
    this.setData({
      hip: e.detail.value
    });
  },

  onThighInput(e) {
    this.setData({
      thigh: e.detail.value
    });
  },

  onCalfInput(e) {
    this.setData({
      calf: e.detail.value
    });
  },

  fillWeight(e) {
    this.setData({
      inputWeight: e.currentTarget.dataset.value
    });
  },

  saveWeight() {
    const { inputWeight } = this.data;
    if (!inputWeight) {
      wx.showToast({
        title: '请输入体重',
        icon: 'none'
      });
      return;
    }

    const weight = parseFloat(inputWeight);
    if (isNaN(weight)) {
      wx.showToast({
        title: '请输入有效的体重数值',
        icon: 'none'
      });
      return;
    }

    // 保存到历史记录
    let records = wx.getStorageSync('healthRecords') || [];
    records.push({
      date: new Date().toISOString().split('T')[0],
      weight
    });
    wx.setStorageSync('healthRecords', records);

    // 更新用户信息中的体重
    let userInfo = wx.getStorageSync('userInfo');
    userInfo.weight = weight;
    userInfo.bmi = this.calculateBMI(weight, userInfo.height);
    wx.setStorageSync('userInfo', userInfo);

    this.setData({
      showWeightPopup: false,
      weight: weight,
      bmi: userInfo.bmi,
      bmiCategory: this.getBMICategory(userInfo.bmi, userInfo.gender),
      inputWeight: ''
    });

    this.loadRecentData();
    this.loadTrendData();

    wx.showToast({
      title: '体重记录已保存',
      icon: 'success'
    });
  },

  calculateBMI(weight, height) {
    const heightM = height / 100;
    return (weight / (heightM * heightM)).toFixed(1);
  },

  saveMeasurements() {
    const { waist, hip, thigh, calf } = this.data;
    if (!waist && !hip && !thigh && !calf) {
      wx.showToast({
        title: '请至少输入一项围度数据',
        icon: 'none'
      });
      return;
    }

    // 保存到历史记录
    let records = wx.getStorageSync('healthRecords') || [];
    records.push({
      date: new Date().toISOString().split('T')[0],
      waist: waist ? parseFloat(waist) : null,
      hip: hip ? parseFloat(hip) : null,
      thigh: thigh ? parseFloat(thigh) : null,
      calf: calf ? parseFloat(calf) : null
    });
    wx.setStorageSync('healthRecords', records);

    this.setData({
      showMeasurementPopup: false,
      waist: '',
      hip: '',
      thigh: '',
      calf: ''
    });

    this.loadRecentData();

    wx.showToast({
      title: '围度数据已保存',
      icon: 'success'
    });
  },

  switchTrend(e) {
    const trend = e.currentTarget.dataset.trend;
    this.setData({ currentTrend: trend });
    this.loadTrendData();
  }
}); 