import { RoutineLog } from "../../types";

// Routine tools separate filtering/formatting from agent reasoning so sleep,
// feeding, and diaper records can be reused by multiple response paths.

export function getSleepLogs(routineLogs: RoutineLog[]): RoutineLog[] {
  return (routineLogs || []).filter(r => r.type === 'sleep');
}

export function getDiaperLogs(routineLogs: RoutineLog[]): RoutineLog[] {
  return (routineLogs || []).filter(r => r.type === 'diaper');
}

export function getMilkLogs(routineLogs: RoutineLog[]): RoutineLog[] {
  return (routineLogs || []).filter(r => r.type === 'feed_milk' || r.type === 'feed_solid');
}

export function formatRoutineSummary(routineLogs: RoutineLog[], lang: 'vi' | 'en' = 'vi'): string {
  if (!routineLogs || routineLogs.length === 0) {
    return lang === 'en'
      ? "No daily routine logs recorded yet."
      : "Chưa ghi nhận nếp sinh hoạt nào.";
  }

  const isEn = lang === 'en';
  return routineLogs.map(log => {
    let details = '';
    if (log.type === 'sleep') {
      details = isEn ? `Duration: ${log.duration} mins` : `Thời gian ngủ: ${log.duration} phút`;
    } else if (log.type === 'feed_milk') {
      details = isEn ? `Milk: ${log.amount} ml` : `Lượng sữa: ${log.amount} ml`;
    } else if (log.type === 'diaper') {
      details = isEn 
        ? `Diaper Type: ${log.diaperType}, Color: ${log.stoolColor || 'N/A'}, Condition: ${log.stoolCondition || 'N/A'}`
        : `Loại bỉm: ${log.diaperType}, Màu phân: ${log.stoolColor || 'Chưa rõ'}, Trạng thái: ${log.stoolCondition || 'Chưa rõ'}`;
    }
    
    return isEn
      ? `- Date: ${log.date} ${log.time}, Event: ${log.type}, ${details}`
      : `- Ngày: ${log.date} lúc ${log.time}, Hoạt động: ${log.type}, ${details}`;
  }).join("\n");
}
