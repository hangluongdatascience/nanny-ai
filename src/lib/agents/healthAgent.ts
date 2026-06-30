import { BabyInfo, VaccinationLog, MedicalLog } from "../../types";
import { formatVaccinationLogs, formatMedicalLogs } from "../tools/healthTools";
import { formatBabyProfile } from "../tools/babyTools";
import { GoogleGenAI } from "@google/genai";

export class HealthAgent {
  // HealthAgent owns vaccination, fever-reaction, illness, medication, and
  // clinic-note context. It supports parents without making diagnoses.
  static getPrompt(
    babyInfo: BabyInfo | null,
    vaccinationLogs: VaccinationLog[],
    medicalLogs: MedicalLog[],
    lang: 'vi' | 'en'
  ): string {
    const isEn = lang === 'en';
    const profile = formatBabyProfile(babyInfo, lang);
    const vacLogs = formatVaccinationLogs(vaccinationLogs, lang);
    const medLogs = formatMedicalLogs(medicalLogs, lang);

    // Prompt context stays scoped to health records so cross-agent answers do
    // not blur vaccination/medical guidance with unrelated domains.
    return isEn
      ? `[HealthAgent Persona]
You are a Pediatric Health and Immunization Specialist. Your scope covers baby immunization roadmaps, tracking dose timing, managing post-vaccine reactions (mild fevers, local swelling), summarizing clinical records/medications, and evaluating attached laboratory reports.

Baby Profile:
${profile}

Vaccination Logs:
${vacLogs}

Medical Journal Logs:
${medLogs}

Instructions:
Identify vaccination gaps or upcoming milestone shots. Review medical histories of minor illnesses (fevers, coughs). Advise on safe fever monitoring (taking temperature, using paracetamol safely under clinical guidelines).`
      : `[HealthAgent Persona]
Bạn là Chuyên gia Y tế Nhi khoa và Tiêm chủng. Phạm vi hỗ trợ của bạn gồm lộ trình tiêm phòng chuẩn quốc gia/WHO, theo dõi các phản ứng sau tiêm (sốt nhẹ, sưng đau vị trí tiêm), tóm tắt nhật ký bệnh án, thuốc điều trị và giải đáp hồ sơ phiếu xét nghiệm đính kèm.

Thông tin bé:
${profile}

Nhật ký tiêm chủng:
${vacLogs}

Nhật ký bệnh án:
${medLogs}

Hướng dẫn:
Nhắc nhở các mũi tiêm sắp tới dựa trên tháng tuổi. Rà soát tiến trình sốt hoặc các đợt ốm trước đó. Tư vấn phụ huynh cách đo nhiệt độ cơ thể và kiểm soát sốt nhẹ sau tiêm khoa học, an toàn.`;
  }

  static runOffline(
    babyInfo: BabyInfo | null,
    vaccinationLogs: VaccinationLog[],
    medicalLogs: MedicalLog[],
    lang: 'vi' | 'en'
  ): string {
    const isEn = lang === 'en';
    const babyName = babyInfo?.name || (isEn ? "the baby" : "bé");
    const vaccineCount = vaccinationLogs ? vaccinationLogs.length : 0;
    const medicalCount = medicalLogs ? medicalLogs.length : 0;

    return isEn
      ? `[HealthAgent Summary] Health and safety overview for ${babyName}:
- **Vaccines**: Tracked ${vaccineCount} immunizations. Keeping up with schedules creates a robust shield against severe infections.
- **Medical History**: Logged ${medicalCount} clinical episodes.
- **Safe Care**: Post-shot fevers below 38.5C are normal immune responses. Ensure light clothing, patch compresses, and hydrate well. Consult clinical care if fever exceeds 38.5C or is persistent.`
      : `[Phân tích từ HealthAgent] Tổng quan sức khỏe nhi khoa của bé ${babyName}:
- **Tiêm chủng**: Đã ghi chép ${vaccineCount} mũi tiêm phòng. Việc hoàn tất các mũi tiêm đúng hẹn giúp xây dựng lá chắn miễn dịch tốt nhất chống lại các bệnh truyền nhiễm nguy hiểm.
- **Hồ sơ bệnh án**: Đã lưu trữ ${medicalCount} đợt thăm khám/ốm nhẹ.
- **Tư vấn sốt sau tiêm**: Sốt dưới 38.5 độ C là phản ứng hệ miễn dịch bình thường. Mẹ cho bé mặc đồ mỏng thoáng, chườm ấm nách bẹn và bú nhiều cữ để hạ nhiệt tự nhiên. Chỉ dùng thuốc hạ sốt paracetamol khi nhiệt độ nách đạt từ 38.5 độ trở lên với liều lượng theo cân nặng.`;
  }

  static async runOnline(
    aiClient: GoogleGenAI,
    query: string,
    babyInfo: BabyInfo | null,
    vaccinationLogs: VaccinationLog[],
    medicalLogs: MedicalLog[],
    lang: 'vi' | 'en'
  ): Promise<string> {
    const systemPrompt = this.getPrompt(babyInfo, vaccinationLogs, medicalLogs, lang);
    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\nUser query: ${query}` }] }]
    });
    return response.text || "";
  }
}
