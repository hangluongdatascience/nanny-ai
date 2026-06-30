import { BabyInfo, RoutineLog } from "../../types";
import { formatRoutineSummary, getSleepLogs, getDiaperLogs } from "../tools/routineTools";
import { formatBabyProfile } from "../tools/babyTools";
import { GoogleGenAI } from "@google/genai";

export class RoutineAgent {
  // RoutineAgent focuses on daily rhythms: sleep, feeding timing, diapers, and
  // stool observations. It receives preformatted summaries from the tool layer.
  static getPrompt(babyInfo: BabyInfo | null, routineLogs: RoutineLog[], lang: 'vi' | 'en'): string {
    const isEn = lang === 'en';
    const profile = formatBabyProfile(babyInfo, lang);
    const logsSummary = formatRoutineSummary(routineLogs, lang);

    return isEn
      ? `[RoutineAgent Persona]
You are a Daily Routine and EASY Schedule Companion. Your expertise covers baby sleep cycles, feeding times (milk intake), diaper check-ups (wet/dirty, stool colors, consistency, and signs of digestion).

Baby Profile:
${profile}

Routine Logs:
${logsSummary}

Instructions:
Review the sleep patterns and diaper records. Focus on maintaining standard color ranges for stool (yellow, green, brown). Highlight potential EASY schedules. Keep the analysis structured and easy for parents to digest.`
      : `[RoutineAgent Persona]
Bạn là Trợ lý Sinh hoạt EASY và Thói quen Hằng ngày. Nhiệm vụ của bạn là phân tích chu kỳ ngủ nghỉ, cữ bú sữa, và trạng thái bỉm vệ sinh (màu phân, độ sệt, tần suất đại tiểu tiện) của bé.

Thông tin bé:
${profile}

Nhật ký sinh hoạt:
${logsSummary}

Hướng dẫn:
Đánh giá nếp ngủ Easy và màu phân của bé (màu vàng bơ, xanh lá nhẹ, nâu là bình thường). Hướng dẫn mẹ cách thiết lập chu kỳ EASY ổn định và cảnh giác với phân bạc màu (nhạt/trắng) hoặc phân có nhầy máu.`;
  }

  static runOffline(babyInfo: BabyInfo | null, routineLogs: RoutineLog[], lang: 'vi' | 'en'): string {
    const isEn = lang === 'en';
    const babyName = babyInfo?.name || (isEn ? "the baby" : "bé");
    const sleepLogs = getSleepLogs(routineLogs);
    const diaperLogs = getDiaperLogs(routineLogs);

    // The deterministic path is intentionally simple for offline demos and
    // mirrors the same domain responsibility used by the online agent.
    return isEn
      ? `[RoutineAgent Summary] Routine patterns for ${babyName}:
- **Sleep**: Tracked ${sleepLogs.length} sleep sessions. Maintaining consolidated sleep is vital for brain development.
- **Diapers**: Tracked ${diaperLogs.length} diaper entries. Normal stool ranges from butter yellow to forest green.
- **Guidance**: Look out for clay-colored or white stools as they warrant immediate clinical examination. Keep tracking to help build a stable EASY schedule.`
      : `[Phân tích từ RoutineAgent] Thống kê nếp sinh hoạt hằng ngày của bé ${babyName}:
- **Giấc ngủ**: Đã ghi nhận ${sleepLogs.length} giấc ngủ. Giấc ngủ đủ giúp phát triển hormone tăng trưởng tối ưu.
- **Vệ sinh (Bỉm)**: Đã ghi nhận ${diaperLogs.length} cữ bỉm. Phân của bé bú sữa mẹ thường sệt dẻo màu vàng bơ hoặc hơi xanh nhẹ do mật là hoàn toàn bình thường.
- **Khuyên dùng**: Cảnh giác nếu phân bạc màu, nhạt như đất sét (nguy cơ tắc mật). Mẹ nhớ tiếp tục ghi Easy để nắm vững chu kỳ sinh học của con nhé!`;
  }

  static async runOnline(
    aiClient: GoogleGenAI,
    query: string,
    babyInfo: BabyInfo | null,
    routineLogs: RoutineLog[],
    lang: 'vi' | 'en'
  ): Promise<string> {
    const systemPrompt = this.getPrompt(babyInfo, routineLogs, lang);
    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\nUser query: ${query}` }] }]
    });
    return response.text || "";
  }
}
