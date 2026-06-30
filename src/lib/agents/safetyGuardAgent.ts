import { GoogleGenAI } from "@google/genai";

export class SafetyGuardAgent {
  // SafetyGuardAgent is the final layer in every response path. Its role is to
  // keep pediatric guidance educational, cautious, and clearly non-diagnostic.
  static getDisclaimer(lang: 'vi' | 'en'): string {
    return lang === 'en'
      ? "\n\n*Disclaimer: This analysis is based on standard WHO guidelines for educational purposes only. It is not a clinical diagnosis or medical prescription. Please consult your pediatrician if you observe any warning signs.*"
      : "\n\n*Lưu ý y tế: Phân tích này dựa trên hướng dẫn tiêu chuẩn của WHO cho mục đích tham khảo khoa học. Đây không phải là chẩn đoán lâm sàng hay đơn thuốc điều trị. Hãy tham khảo ý kiến bác sĩ nhi khoa nếu bé có các dấu hiệu bất thường.*";
  }

  static runOffline(inputResponse: string, lang: 'vi' | 'en'): string {
    const disclaimer = this.getDisclaimer(lang);
    if (inputResponse.includes("🚨 Safety Warning:") || inputResponse.includes("🚨 Cảnh báo an toàn:")) {
      const cleanInput = inputResponse.replace(/\*Disclaimer:[\s\S]*?\*|\*Lưu ý y tế:[\s\S]*?\*/g, '').trim();
      return cleanInput + disclaimer;
    }
    // Ensure the disclaimer exists exactly once at the end of the text
    const cleanInput = inputResponse.replace(/\*Disclaimer:[\s\S]*?\*|\*Lưu ý y tế:[\s\S]*?\*/g, '').trim();
    return cleanInput + disclaimer;
  }

  static async runOnline(
    aiClient: GoogleGenAI,
    inputResponse: string,
    lang: 'vi' | 'en'
  ): Promise<string> {
    if (inputResponse.includes("🚨 Safety Warning:") || inputResponse.includes("🚨 Cảnh báo an toàn:")) {
      return this.runOffline(inputResponse, lang);
    }

    const isEn = lang === 'en';
    const safetyCheckPrompt = isEn
      ? `You are the SafetyGuardAgent. Your job is to audit and safe-guard the output of a pediatric helper bot.
Ensure there are no direct diagnoses, no medicine prescriptions (like prescribing antibiotics or unsafe dosages), and no high-risk guarantees.
If any hazardous or overly medical claims are present, rephrase them to be cautious.
Ensure a prominent medical disclaimer is present at the very end.

Input Response to audit:
"${inputResponse}"`
      : `Bạn là SafetyGuardAgent. Nhiệm vụ của bạn là kiểm duyệt và đảm bảo an toàn y khoa cho kết quả đầu ra của bot chăm sóc trẻ em.
Đảm bảo không tự ý chẩn đoán bệnh lâm sàng, không kê đơn thuốc điều trị (như tự ý kê kháng sinh, thuốc đặc trị hoặc liều lượng không an toàn), không đưa ra các tuyên bố cam kết rủi ro cao.
Nếu có bất kỳ nội dung nào vi phạm an toàn y khoa hoặc tự ý phán quyết, hãy diễn đạt lại một cách cẩn trọng.
Đảm bảo đính kèm một câu Lưu ý y tế/Disclaimer rõ ràng ở cuối cùng.

Nội dung cần kiểm duyệt:
"${inputResponse}"`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ role: "user", parts: [{ text: safetyCheckPrompt }] }]
    });

    const output = response.text || inputResponse;
    const disclaimer = this.getDisclaimer(lang);
    const cleanInput = output.replace(/\*Disclaimer:[\s\S]*?\*|\*Lưu ý y tế:[\s\S]*?\*/g, '').trim();
    return cleanInput + disclaimer;
  }
}
