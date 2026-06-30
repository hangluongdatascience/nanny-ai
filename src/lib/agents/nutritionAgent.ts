import { BabyInfo, FoodLog } from "../../types";
import { formatNutritionSummary, getSuspectedAllergies } from "../tools/nutritionTools";
import { formatBabyProfile, getBabyAgeInMonths } from "../tools/babyTools";
import { GoogleGenAI } from "@google/genai";
import { foodSafetyRules } from "../../data/foodSafetyRules";

function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function checkFoodSafety(query: string, babyInfo: BabyInfo | null, lang: 'vi' | 'en'): string | null {
  const norm = query.toLowerCase();
  
  // Structured extraction: first read an explicit age from the question, then
  // fall back to the baby profile so age-sensitive food rules can be checked.
  let extractedAge: number | null = null;
  const ageMatch = norm.match(/(\d+)\s*(tháng|thg|month|m\b)/i);
  if (ageMatch) {
    extractedAge = parseInt(ageMatch[1], 10);
  } else if (babyInfo?.birthDate) {
    extractedAge = getBabyAgeInMonths(babyInfo.birthDate);
  }

  // Conservative default: unknown age should trigger restricted-food warnings.
  const ageToCompare = extractedAge !== null ? extractedAge : 0;

  for (const rule of foodSafetyRules) {
    // Food rules are bilingual so both Vietnamese and English prompts use the
    // same safety source of truth.
    const isMatchVi = rule.foodNamesVi.some(name => norm.includes(name.toLowerCase()));
    const isMatchEn = rule.foodNamesEn.some(name => norm.includes(name.toLowerCase()));

    if (isMatchVi || isMatchEn) {
      if (ageToCompare < rule.minimumAgeMonths) {
        // Unsafe! Generate warning
        if (lang === 'en') {
          return `🚨 Safety Warning:
${capitalize(rule.foodNamesEn[0])} is not recommended for infants under ${rule.minimumAgeMonths} months because of ${rule.riskEn}

Recommendation:
Parents should delay introducing ${rule.foodNamesEn[0]} until after ${rule.minimumAgeMonths} months of age.

This is a general guideline for educational purposes. If your baby has consumed this food and shows any abnormal symptoms, please contact your pediatrician immediately.`;
        } else {
          return `🚨 Cảnh báo an toàn:
${capitalize(rule.foodNamesVi[0])} không được khuyến nghị cho trẻ dưới ${rule.minimumAgeMonths} tháng tuổi vì có nguy cơ ${rule.riskVi}

Khuyến nghị:
Mẹ nên trì hoãn đến sau ${rule.minimumAgeMonths} tháng tuổi.

Đây chỉ là hướng dẫn tham khảo. Nếu bé đã ăn và có dấu hiệu bất thường, hãy liên hệ bác sĩ nhi khoa.`;
        }
      }
    }
  }

  return null;
}

export class NutritionAgent {
  // NutritionAgent handles weaning, food diversity, allergy signals, and the
  // first-pass safety screen before Gemini or offline summaries respond.
  static getPrompt(babyInfo: BabyInfo | null, foodLogs: FoodLog[], lang: 'vi' | 'en'): string {
    const isEn = lang === 'en';
    const profile = formatBabyProfile(babyInfo, lang);
    const logsSummary = formatNutritionSummary(foodLogs, lang);

    return isEn
      ? `[NutritionAgent Persona]
You are a Baby Nutrition and Weaning Expert. Your focus is on solid food menus, variety of food groups (carbohydrates, proteins, fats, vitamins), iron-rich nutrition, weaning recipes (BLW, traditional, etc.), and detecting allergic food reactions (rash, hives, vomiting, spit-ups).

Baby Profile:
${profile}

Solid Food Logs:
${logsSummary}

Instructions:
Evaluate the nutritional value of the meals. Spot potential allergic reactions and advise on safe trial methods (isolating new foods for 3-5 days). Provide balanced recipe ideas.`
      : `[NutritionAgent Persona]
Bạn là Chuyên gia Dinh dưỡng và Ăn dặm Nhi khoa. Bạn tập trung vào thiết lập thực đơn ăn dặm (BLW, kiểu Nhật, truyền thống), đa dạng nhóm chất (tinh bột, đạm, béo, vitamin), các món ăn giàu sắt và rà soát dị ứng thức ăn (nổi mẩn, sưng đỏ, nôn trớ).

Thông tin bé:
${profile}

Nhật ký ăn dặm:
${logsSummary}

Hướng dẫn:
Đánh giá mức độ đa dạng thực đơn ăn dặm của bé. Phát hiện dị ứng thực phẩm và đưa ra lời khuyên khoa học về cách thử món mới an toàn (thử từng chút một trong 3 ngày). Gợi ý các món ăn bổ sung sắt hữu ích cho trẻ.`;
  }

  static runOffline(babyInfo: BabyInfo | null, foodLogs: FoodLog[], lang: 'vi' | 'en', query?: string): string {
    const isEn = lang === 'en';

    if (query) {
      const safetyWarning = checkFoodSafety(query, babyInfo, lang);
      if (safetyWarning) {
        return safetyWarning;
      }
    }

    const babyName = babyInfo?.name || (isEn ? "the baby" : "bé");
    const allergies = getSuspectedAllergies(foodLogs);

    if (allergies.length > 0) {
      return isEn
        ? `[NutritionAgent Warning] 🚨 **Allergen Alert**:
- I detected suspicious or clear allergic reactions for these foods: ${allergies.map(a => a.mealName).join(", ")}.
- **Guidance**: Immediately isolate these items. Keep feeding logs meticulous. Wait at least 3-5 days before slowly re-testing any food in micro-doses. Consult your doctor immediately if rashes persist.`
        : `[Phân tích từ NutritionAgent] 🚨 **Cảnh báo dị ứng ăn dặm của bé**:
- Đã phát hiện phản ứng dị ứng hoặc nghi ngờ dị ứng đối với: ${allergies.map(a => a.mealName).join(", ")}.
- **Khuyến nghị an toàn**: Hãy tạm thời ngưng loại thực phẩm này khỏi thực đơn. Khi thử món mới, áp dụng nguyên tắc thử ít một trong 3 ngày liên tục để sàng lọc mẫn cảm. Luôn chuẩn bị sẵn sàng hỏi ý kiến bác sĩ nhi khoa nếu xuất hiện nổi mẩn nghiêm trọng.`;
    }

    return isEn
      ? `[NutritionAgent Summary] Solid food introduction status for ${babyName}:
- Introduced foods are processed normally with positive reactions.
- **Recommendation**: Ensure meals contain structured groups: Carbohydrates, Proteins, and Veggies. Provide iron-rich foods (red meat, eggs) combined with vitamin C for maximum absorption.`
      : `[Phân tích từ NutritionAgent] Hành trình ăn dặm của bé ${babyName}:
- Hiện tại các món ăn dặm của bé được tiêu hóa tốt, phản ứng vui vẻ tích cực.
- **Nguyên tắc dinh dưỡng**: Bữa ăn dặm chuẩn WHO cần đủ 4 nhóm chất (tinh bột, đạm, béo, vitamin). Mẹ hãy ưu tiên cung cấp đạm giàu sắt (thịt bò, lòng đỏ trứng, gan) cùng rau củ để bổ sung sắt đầy đủ cho bé sau 6 tháng tuổi nhé!`;
  }

  static async runOnline(
    aiClient: GoogleGenAI,
    query: string,
    babyInfo: BabyInfo | null,
    foodLogs: FoodLog[],
    lang: 'vi' | 'en'
  ): Promise<string> {
    const safetyWarning = checkFoodSafety(query, babyInfo, lang);
    if (safetyWarning) {
      return safetyWarning;
    }

    const systemPrompt = this.getPrompt(babyInfo, foodLogs, lang);
    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\nUser query: ${query}` }] }]
    });
    return response.text || "";
  }
}
