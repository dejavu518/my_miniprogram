const F2 = require('@antv/f2-wx');

// 体重趋势图配置
const getWeightChartConfig = (data, unit = 'kg') => {
  return {
    data,
    width: 'auto',
    height: 200,
    padding: [40, 20, 20, 40],
    pixelRatio: wx.getSystemInfoSync().pixelRatio,
    animate: true,
    scales: {
      date: {
        type: 'timeCat',
        range: [0, 1],
        tickCount: 5
      },
      weight: {
        min: Math.min(...data.map(d => d.weight)) * 0.95,
        max: Math.max(...data.map(d => d.weight)) * 1.05,
        tickCount: 5
      }
    },
    axis: {
      date: {
        label: function(text, index, total) {
          const date = new Date(text);
          return `${date.getMonth() + 1}/${date.getDate()}`;
        }
      },
      weight: {
        label: function(text) {
          return `${text}${unit}`;
        }
      }
    },
    line: {
      shape: 'smooth',
      color: '#1AAD19'
    },
    point: {
      size: 4,
      color: '#1AAD19'
    }
  };
};

// BMI趋势图配置
const getBMIChartConfig = (data) => {
  return {
    data,
    width: 'auto',
    height: 200,
    padding: [40, 20, 20, 40],
    pixelRatio: wx.getSystemInfoSync().pixelRatio,
    animate: true,
    scales: {
      date: {
        type: 'timeCat',
        range: [0, 1],
        tickCount: 5
      },
      bmi: {
        min: Math.min(...data.map(d => d.bmi)) * 0.95,
        max: Math.max(...data.map(d => d.bmi)) * 1.05,
        tickCount: 5
      }
    },
    axis: {
      date: {
        label: function(text, index, total) {
          const date = new Date(text);
          return `${date.getMonth() + 1}/${date.getDate()}`;
        }
      },
      bmi: {
        label: function(text) {
          return text;
        }
      }
    },
    line: {
      shape: 'smooth',
      color: '#1AAD19'
    },
    point: {
      size: 4,
      color: '#1AAD19'
    },
    guide: {
      line: [
        { start: ['min', 18.5], end: ['max', 18.5], style: { stroke: '#FFA500', lineDash: [4, 4] } },
        { start: ['min', 24.9], end: ['max', 24.9], style: { stroke: '#FFA500', lineDash: [4, 4] } }
      ]
    }
  };
};

// 围度对比柱状图配置
const getCircumferenceChartConfig = (data, unit = 'cm') => {
  return {
    data,
    width: 'auto',
    height: 200,
    padding: [40, 20, 20, 40],
    pixelRatio: wx.getSystemInfoSync().pixelRatio,
    animate: true,
    scales: {
      type: {
        range: [0.1, 0.9]
      },
      value: {
        min: 0,
        tickCount: 5
      }
    },
    axis: {
      value: {
        label: function(text) {
          return `${text}${unit}`;
        }
      }
    },
    interval: {
      color: ['#1AAD19', '#2B85E4']
    }
  };
};

module.exports = {
  getWeightChartConfig,
  getBMIChartConfig,
  getCircumferenceChartConfig
}; 