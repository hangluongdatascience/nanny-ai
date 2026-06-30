import { GrowthLog, BabyInfo } from "../../types";

// Growth tools abstract raw measurement logs into stable summaries that both
// online prompts and offline agents can consume consistently.

export function getLatestGrowthLog(growthLogs: GrowthLog[]): GrowthLog | null {
  if (!growthLogs || growthLogs.length === 0) return null;
  return [...growthLogs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
}

export function formatGrowthLogsSummary(growthLogs: GrowthLog[], lang: 'vi' | 'en' = 'vi'): string {
  if (!growthLogs || growthLogs.length === 0) {
    return lang === 'en' 
      ? "No growth logs recorded yet." 
      : "Chưa có dữ liệu theo dõi tăng trưởng.";
  }
  
  const isEn = lang === 'en';
  return growthLogs.map(log => {
    return isEn 
      ? `- Date: ${log.date} (Age: ${log.ageInMonths}M), Weight: ${log.weight} kg, Height: ${log.height} cm, Head: ${log.headCircumferenceCm ? log.headCircumferenceCm + " cm" : "N/A"}`
      : `- Ngày: ${log.date} (${log.ageInMonths} tháng tuổi), Cân nặng: ${log.weight} kg, Chiều cao: ${log.height} cm, Vòng đầu: ${log.headCircumferenceCm ? log.headCircumferenceCm + " cm" : "Chưa đo"}`;
  }).join("\n");
}
