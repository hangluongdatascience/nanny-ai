import { FoodLog } from "../../types";

// Nutrition tools centralize food-log summaries and allergy filtering so the
// NutritionAgent can focus on guidance instead of raw record traversal.

export function getSuspectedAllergies(foodLogs: FoodLog[]): FoodLog[] {
  if (!foodLogs) return [];
  return foodLogs.filter(f => f.reaction === "suspect_allergy" || f.reaction === "severe_allergy");
}

export function formatNutritionSummary(foodLogs: FoodLog[], lang: 'vi' | 'en' = 'vi'): string {
  if (!foodLogs || foodLogs.length === 0) {
    return lang === 'en'
      ? "No solid food logs recorded yet."
      : "Chưa ghi nhận cữ ăn dặm nào.";
  }
  
  const isEn = lang === 'en';
  return foodLogs.map(log => {
    const reactionLabel = log.reaction ? ` (Reaction: ${log.reaction})` : '';
    return isEn
      ? `- Date: ${log.date}, Meal: ${log.mealName}, Amount: ${log.amountEaten}, Group: ${log.foodGroup || 'other'}${reactionLabel}`
      : `- Ngày: ${log.date}, Món ăn: ${log.mealName}, Lượng ăn: ${log.amountEaten}, Nhóm: ${log.foodGroup || 'khác'}${reactionLabel}`;
  }).join("\n");
}
