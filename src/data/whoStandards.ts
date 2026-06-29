export interface WHOGrowthStandardPoint {
  ageInMonths: number;
  weightMin: number; // -2SD
  weightMedian: number; // Median
  weightMax: number; // +2SD
  heightMin: number; // -2SD
  heightMedian: number; // Median
  heightMax: number; // +2SD
  headMin?: number; // -2SD (Head circumference)
  headMedian?: number; // Median
  headMax?: number; // +2SD
}

export const WHO_STANDARDS: {
  boy: WHOGrowthStandardPoint[];
  girl: WHOGrowthStandardPoint[];
} = {
  boy: [
    { ageInMonths: 0, weightMin: 2.5, weightMedian: 3.3, weightMax: 4.4, heightMin: 46.1, heightMedian: 49.9, heightMax: 53.7, headMin: 32.1, headMedian: 34.5, headMax: 36.9 },
    { ageInMonths: 1, weightMin: 3.4, weightMedian: 4.5, weightMax: 5.8, heightMin: 50.8, heightMedian: 54.7, heightMax: 58.6, headMin: 35.1, headMedian: 37.3, headMax: 39.5 },
    { ageInMonths: 2, weightMin: 4.3, weightMedian: 5.6, weightMax: 7.1, heightMin: 54.4, heightMedian: 58.4, heightMax: 62.4, headMin: 36.9, headMedian: 39.1, headMax: 41.3 },
    { ageInMonths: 3, weightMin: 5.0, weightMedian: 6.4, weightMax: 8.0, heightMin: 57.3, heightMedian: 61.4, heightMax: 65.5, headMin: 38.3, headMedian: 40.5, headMax: 42.7 },
    { ageInMonths: 4, weightMin: 5.6, weightMedian: 7.0, weightMax: 8.7, heightMin: 59.7, heightMedian: 63.9, heightMax: 68.0, headMin: 39.4, headMedian: 41.6, headMax: 43.8 },
    { ageInMonths: 5, weightMin: 6.0, weightMedian: 7.5, weightMax: 9.3, heightMin: 61.7, heightMedian: 65.9, heightMax: 70.1, headMin: 40.3, headMedian: 42.6, headMax: 44.9 },
    { ageInMonths: 6, weightMin: 6.4, weightMedian: 7.9, weightMax: 9.8, heightMin: 63.3, heightMedian: 67.6, heightMax: 71.9, headMin: 41.1, headMedian: 43.3, headMax: 45.5 },
    { ageInMonths: 7, weightMin: 6.7, weightMedian: 8.3, weightMax: 10.3, heightMin: 64.8, heightMedian: 69.2, heightMax: 73.5, headMin: 41.7, headMedian: 44.0, headMax: 46.3 },
    { ageInMonths: 8, weightMin: 6.9, weightMedian: 8.6, weightMax: 10.7, heightMin: 66.2, heightMedian: 70.6, heightMax: 75.0, headMin: 42.2, headMedian: 44.5, headMax: 46.8 },
    { ageInMonths: 9, weightMin: 7.1, weightMedian: 8.9, weightMax: 11.0, heightMin: 67.5, heightMedian: 72.0, heightMax: 76.5, headMin: 42.6, headMedian: 45.0, headMax: 47.4 },
    { ageInMonths: 10, weightMin: 7.4, weightMedian: 9.2, weightMax: 11.4, heightMin: 68.7, heightMedian: 73.3, heightMax: 77.9, headMin: 43.0, headMedian: 45.4, headMax: 47.8 },
    { ageInMonths: 11, weightMin: 7.6, weightMedian: 9.4, weightMax: 11.7, heightMin: 69.9, heightMedian: 74.5, heightMax: 79.2, headMin: 43.4, headMedian: 45.8, headMax: 48.2 },
    { ageInMonths: 12, weightMin: 7.8, weightMedian: 9.6, weightMax: 12.0, heightMin: 71.0, heightMedian: 75.7, heightMax: 80.5, headMin: 43.8, headMedian: 46.1, headMax: 48.4 }
  ],
  girl: [
    { ageInMonths: 0, weightMin: 2.4, weightMedian: 3.2, weightMax: 4.2, heightMin: 45.4, heightMedian: 49.1, heightMax: 52.9, headMin: 31.7, headMedian: 33.9, headMax: 36.1 },
    { ageInMonths: 1, weightMin: 3.2, weightMedian: 4.2, weightMax: 5.5, heightMin: 49.8, heightMedian: 53.7, heightMax: 57.6, headMin: 34.3, headMedian: 36.5, headMax: 38.7 },
    { ageInMonths: 2, weightMin: 4.0, weightMedian: 5.1, weightMax: 6.6, heightMin: 53.0, heightMedian: 57.1, heightMax: 61.1, headMin: 35.8, headMedian: 38.0, headMax: 40.2 },
    { ageInMonths: 3, weightMin: 4.6, weightMedian: 5.8, weightMax: 7.5, heightMin: 55.6, heightMedian: 59.8, heightMax: 64.0, headMin: 37.1, headMedian: 39.3, headMax: 41.5 },
    { ageInMonths: 4, weightMin: 5.0, weightMedian: 6.4, weightMax: 8.2, heightMin: 57.8, heightMedian: 62.1, heightMax: 66.4, headMin: 38.2, headMedian: 40.3, headMax: 42.4 },
    { ageInMonths: 5, weightMin: 5.4, weightMedian: 6.9, weightMax: 8.8, heightMin: 59.6, heightMedian: 64.0, heightMax: 68.5, headMin: 39.0, headMedian: 41.2, headMax: 43.4 },
    { ageInMonths: 6, weightMin: 5.7, weightMedian: 7.3, weightMax: 9.3, heightMin: 61.2, heightMedian: 65.7, heightMax: 70.3, headMin: 39.7, headMedian: 41.9, headMax: 44.1 },
    { ageInMonths: 7, weightMin: 6.0, weightMedian: 7.6, weightMax: 9.8, heightMin: 62.7, heightMedian: 67.3, heightMax: 71.9, headMin: 40.3, headMedian: 42.5, headMax: 44.7 },
    { ageInMonths: 8, weightMin: 6.3, weightMedian: 7.9, weightMax: 10.2, heightMin: 64.0, heightMedian: 68.8, heightMax: 73.5, headMin: 40.9, headMedian: 43.1, headMax: 45.3 },
    { ageInMonths: 9, weightMin: 6.5, weightMedian: 8.2, weightMax: 10.5, heightMin: 65.3, heightMedian: 70.1, heightMax: 75.0, headMin: 41.3, headMedian: 43.5, headMax: 45.7 },
    { ageInMonths: 10, weightMin: 6.7, weightMedian: 8.5, weightMax: 10.9, heightMin: 66.5, heightMedian: 71.5, heightMax: 76.4, headMin: 41.7, headMedian: 44.0, headMax: 46.3 },
    { ageInMonths: 11, weightMin: 6.9, weightMedian: 8.7, weightMax: 11.1, heightMin: 67.7, heightMedian: 72.8, heightMax: 77.8, headMin: 42.1, headMedian: 44.4, headMax: 46.7 },
    { ageInMonths: 12, weightMin: 7.0, weightMedian: 8.9, weightMax: 11.5, heightMin: 68.9, heightMedian: 74.0, heightMax: 79.2, headMin: 42.5, headMedian: 44.8, headMax: 47.1 }
  ]
};

export interface WHONutritionRecommendation {
  ageLabel: string;
  calories: number; // kcal
  protein: number;  // g
  fat: number;      // g
  carbs: number;    // g
  milkVolumeMin: number; // ml
  milkVolumeMax: number; // ml
  sleepHoursMin: number; // hours
  sleepHoursMax: number; // hours
  solidsMeals: number;   // number of meals/day
  guidance: string;
}

export const WHO_NUTRITION_RECOMMENDATIONS: { [key: string]: WHONutritionRecommendation } = {
  '0_3': {
    ageLabel: '0 - 3 tháng',
    calories: 520,
    protein: 9,
    fat: 31,
    carbs: 50,
    milkVolumeMin: 600,
    milkVolumeMax: 900,
    sleepHoursMin: 14,
    sleepHoursMax: 17,
    solidsMeals: 0,
    guidance: 'Dinh dưỡng hoàn toàn từ sữa mẹ hoặc sữa công thức. Chưa cho bé ăn dặm. Bé bú theo nhu cầu, khoảng 2-3 tiếng/cữ.'
  },
  '4_5': {
    ageLabel: '4 - 5 tháng',
    calories: 580,
    protein: 10,
    fat: 32,
    carbs: 60,
    milkVolumeMin: 750,
    milkVolumeMax: 1000,
    sleepHoursMin: 13,
    sleepHoursMax: 15,
    solidsMeals: 0,
    guidance: 'Vẫn ưu tiên sữa mẹ hoặc sữa công thức là chính. Có thể bắt đầu tìm hiểu về ăn dặm nhưng chưa nên cho ăn dặm chính thức trừ khi có chỉ định bác sĩ.'
  },
  '6_8': {
    ageLabel: '6 - 8 tháng',
    calories: 650,
    protein: 11,
    fat: 30,
    carbs: 85,
    milkVolumeMin: 700,
    milkVolumeMax: 900,
    sleepHoursMin: 12,
    sleepHoursMax: 14,
    solidsMeals: 1, // 1 cữ ăn dặm ngọt hoặc mặn loãng
    guidance: 'Bắt đầu ăn dặm với cháo rây, bột lỏng hoặc rau củ nghiền mịn. Sữa vẫn chiếm 70-80% tổng năng lượng.'
  },
  '9_11': {
    ageLabel: '9 - 11 tháng',
    calories: 720,
    protein: 12,
    fat: 32,
    carbs: 95,
    milkVolumeMin: 600,
    milkVolumeMax: 800,
    sleepHoursMin: 11,
    sleepHoursMax: 14,
    solidsMeals: 2, // 2 cữ ăn dặm cháo đặc/băm nhỏ
    guidance: 'Tăng lên 2-3 bữa ăn dặm/ngày. Bé có thể ăn cháo hạt, thức ăn băm nhỏ, rèn luyện cầm nắm (BLW).'
  },
  '12_plus': {
    ageLabel: 'Trên 12 tháng',
    calories: 900,
    protein: 15,
    fat: 35,
    carbs: 120,
    milkVolumeMin: 400,
    milkVolumeMax: 600,
    sleepHoursMin: 11,
    sleepHoursMax: 13,
    solidsMeals: 3, // 3 bữa chính cùng gia đình
    guidance: 'Ăn 3 bữa chính với cháo đặc, cơm nát, thức ăn cắt nhỏ. Sữa trở thành bữa phụ bổ trợ dồi dào canxi.'
  }
};

// Help helper to estimate child age in months
export function calculateAgeInMonths(birthDateStr: string, currentTargetStr: string): number {
  if (!birthDateStr) return 0;
  const start = new Date(birthDateStr);
  const end = new Date(currentTargetStr);
  
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  // Convert days to months precisely
  const months = parseFloat((diffDays / 30.437).toFixed(1));
  return Math.min(Math.max(months, 0), 12); // Limit to index up to 12 for the scope of 1 year growth
}

// Subordinate list of nutritious popular foods for infants for quick pick list
export interface DefaultFoodItem {
  mealName: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export const COMMONLY_USED_BABY_FOODS: DefaultFoodItem[] = [
  { mealName: 'Cháo rây tỉ lệ 1:10 (bột gạo)', calories: 35, protein: 0.7, fat: 0.1, carbs: 7.8 },
  { mealName: 'Rau củ hấp nghiền (khoai tây, bí đỏ)', calories: 50, protein: 1.2, fat: 0.2, carbs: 11.5 },
  { mealName: 'Cháo gà cà rốt nhuyễn (chén 100ml)', calories: 75, protein: 4.5, fat: 1.8, carbs: 10.2 },
  { mealName: 'Cháo thịt bò rau bó xôi (chén 100ml)', calories: 88, protein: 5.2, fat: 2.2, carbs: 11.0 },
  { mealName: 'Cháo cá hồi súp lơ xanh (chén 100ml)', calories: 95, protein: 5.8, fat: 2.9, carbs: 10.5 },
  { mealName: 'Bơ nghiền sữa mẹ (với 1/4 quả bơ)', calories: 80, protein: 1.1, fat: 7.2, carbs: 4.3 },
  { mealName: 'Sữa chua trẻ em (hộp nhỏ 50g)', calories: 48, protein: 1.8, fat: 1.5, carbs: 6.8 },
  { mealName: 'Trái cây nghiền (chuối, táo)', calories: 60, protein: 0.6, fat: 0.1, carbs: 14.2 },
  { mealName: 'Bột súp tôm bí đỏ (chén 100ml)', calories: 82, protein: 4.8, fat: 2.0, carbs: 11.2 }
];
