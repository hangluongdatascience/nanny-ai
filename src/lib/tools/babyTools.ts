import { BabyInfo } from "../../types";

// Tool helpers keep profile calculations reusable across agents and prevent
// each prompt from reimplementing LocalStorage data shaping.

/**
 * Calculates baby's age in months based on birthDate.
 */
export function getBabyAgeInMonths(birthDate: string, targetDateStr?: string): number {
  const birth = new Date(birthDate);
  const target = targetDateStr ? new Date(targetDateStr) : new Date();
  
  if (isNaN(birth.getTime()) || isNaN(target.getTime())) return 0;
  
  let months = (target.getFullYear() - birth.getFullYear()) * 12 + (target.getMonth() - birth.getMonth());
  if (target.getDate() < birth.getDate()) {
    months--;
  }
  return Math.max(0, months);
}

/**
 * Formats baby's basic profile description.
 */
export function formatBabyProfile(babyInfo: BabyInfo | null, lang: 'vi' | 'en' = 'vi'): string {
  if (!babyInfo) {
    return lang === 'en' ? "Baby profile not set" : "Chưa thiết lập thông tin bé";
  }
  const isEn = lang === 'en';
  const genderLabel = babyInfo.gender === 'boy' 
    ? (isEn ? "Boy" : "Nam (Bé trai)") 
    : (isEn ? "Girl" : "Nữ (Bé gái)");
  
  const birthWeightStr = babyInfo.birthWeight ? `${babyInfo.birthWeight} kg` : (isEn ? "unrecorded" : "chưa ghi nhận");
  const birthHeightStr = babyInfo.birthHeight ? `${babyInfo.birthHeight} cm` : (isEn ? "unrecorded" : "chưa ghi nhận");
  
  return isEn 
    ? `Name: ${babyInfo.name}\nBirth Date: ${babyInfo.birthDate}\nGender: ${genderLabel}\nBirth Weight: ${birthWeightStr}\nBirth Height: ${birthHeightStr}`
    : `Tên bé: ${babyInfo.name}\nNgày sinh: ${babyInfo.birthDate}\nGiới tính: ${genderLabel}\nCân nặng lúc sinh: ${birthWeightStr}\nChiều cao lúc sinh: ${birthHeightStr}`;
}
