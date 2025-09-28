const BMI_CATEGORIES = {
  UNDERWEIGHT: { max: 18.5, label: '偏瘦', color: '#FFA500' },
  NORMAL: { max: 24.9, label: '正常', color: '#1AAD19' },
  OVERWEIGHT: { max: 29.9, label: '超重', color: '#FFA500' },
  OBESE: { max: Infinity, label: '肥胖', color: '#FF4D4F' }
};

const WHR_THRESHOLDS = {
  female: 0.85,
  male: 0.9
};

// BMI计算
const calculateBMI = (weight, height) => {
  if (!weight || !height) return null;
  const heightInMeters = height / 100;
  return (weight / (heightInMeters * heightInMeters)).toFixed(1);
};

// 获取BMI分类
const getBMICategory = (bmi) => {
  if (!bmi) return null;
  const numBMI = parseFloat(bmi);
  
  for (const [category, { max, label, color }] of Object.entries(BMI_CATEGORIES)) {
    if (numBMI <= max) {
      return { category, label, color };
    }
  }
};

// 计算腰臀比
const calculateWHR = (waist, hip) => {
  if (!waist || !hip) return null;
  return (waist / hip).toFixed(2);
};

// 获取腰臀比健康提示
const getWHRWarning = (whr, gender) => {
  if (!whr || !gender) return null;
  const threshold = WHR_THRESHOLDS[gender.toLowerCase()];
  if (!threshold) return null;
  
  return parseFloat(whr) > threshold ? '内脏脂肪风险较高' : null;
};

// 单位转换：kg to lb
const kgToLb = (kg) => {
  return (kg * 2.20462).toFixed(2);
};

// 单位转换：lb to kg
const lbToKg = (lb) => {
  return (lb / 2.20462).toFixed(2);
};

// 单位转换：cm to inch
const cmToInch = (cm) => {
  return (cm / 2.54).toFixed(2);
};

// 单位转换：inch to cm
const inchToCm = (inch) => {
  return (inch * 2.54).toFixed(2);
};

// 计算变化百分比
const calculateChangePercentage = (current, previous) => {
  if (!current || !previous) return null;
  const change = ((current - previous) / previous * 100).toFixed(1);
  return {
    value: Math.abs(change),
    direction: change > 0 ? 'up' : change < 0 ? 'down' : 'same'
  };
};

module.exports = {
  calculateBMI,
  getBMICategory,
  calculateWHR,
  getWHRWarning,
  kgToLb,
  lbToKg,
  cmToInch,
  inchToCm,
  calculateChangePercentage,
  BMI_CATEGORIES,
  WHR_THRESHOLDS
}; 