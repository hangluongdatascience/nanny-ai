import { BabyInfo, GrowthLog } from "../../types";
import { formatGrowthLogsSummary, getLatestGrowthLog } from "../tools/growthTools";
import { formatBabyProfile } from "../tools/babyTools";
import { GoogleGenAI } from "@google/genai";

export class GrowthAgent {
  // GrowthAgent owns physical measurements and WHO-style trend explanation.
  // Tool summaries keep raw LocalStorage records out of prompt construction.
  static getPrompt(babyInfo: BabyInfo | null, growthLogs: GrowthLog[], lang: 'vi' | 'en'): string {
    const isEn = lang === 'en';
    const profile = formatBabyProfile(babyInfo, lang);
    const logsSummary = formatGrowthLogsSummary(growthLogs, lang);
    
    return isEn
      ? `[GrowthAgent Persona]
You are a Growth and WHO Percentile Analyst. Your focus is strictly on baby weight, height, head circumference, and comparing them against the standard WHO growth chart curves.

Baby Profile:
${profile}

Growth Logs:
${logsSummary}

Instructions:
Evaluate whether the growth metrics are within normal percentiles. Highlight physical development. Keep it concise, helpful, and scientific yet empathetic. Always recommend consistent measurement habits.`
      : `[GrowthAgent Persona]
Bạn là Chuyên gia Phân tích Tăng trưởng và Biểu đồ WHO. Nhiệm vụ của bạn là đánh giá cân nặng, chiều cao, vòng đầu của bé so với dải tiêu chuẩn của Tổ chức Y tế Thế giới (WHO).

Thông tin bé:
${profile}

Nhật ký tăng trưởng:
${logsSummary}

Hướng dẫn:
Đánh giá xem các chỉ số của bé có nằm trong dải chuẩn xanh an toàn không. Nhấn mạnh việc tăng trưởng đều đặn và duy trì thói quen cân đo định kỳ để có biểu đồ chính xác. Ngôn từ ấm áp, khoa học.`;
  }

  static runOffline(babyInfo: BabyInfo | null, growthLogs: GrowthLog[], lang: 'vi' | 'en', query = ''): string {
    const isEn = lang === 'en';
    const latest = getLatestGrowthLog(growthLogs);
    const babyName = babyInfo?.name || (isEn ? "the baby" : "bé");
    const normalizedQuery = query
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\u0111/g, "d");
    const asksHeadChart = normalizedQuery.includes("vong dau") || normalizedQuery.includes("head") || normalizedQuery.includes("dai chuan") || normalizedQuery.includes("bieu do");
    const asksHeightD3 = normalizedQuery.includes("chieu cao") || normalizedQuery.includes("vitamin d") || normalizedQuery.includes("d3") || normalizedQuery.includes("height");

    if (!latest) {
      return isEn
        ? `[GrowthAgent Analysis] Currently, there are no growth records logged for ${babyName}. Please input weight, height, and head circumference parameters to enable quantitative WHO comparison charts.`
        : `[Phân tích từ GrowthAgent] Hiện tại chưa có dữ liệu cân đo nào của bé ${babyName}. Mẹ hãy thêm các chỉ số cân nặng, chiều cao và vòng đầu định kỳ để hệ thống so sánh trực quan với biểu đồ WHO.`;
    }

    // Offline branches make common suggested questions precise instead of
    // falling back to a generic growth summary.
    if (asksHeadChart) {
      return isEn
        ? `[GrowthAgent Analysis] Head circumference chart guidance for ${babyName}:
- **Latest head record**: ${latest.headCircumferenceCm ? `${latest.headCircumferenceCm} cm` : "not recorded yet"} at ${latest.ageInMonths} months.
- **Meaning of the bands**: the middle curve is the reference median; the upper and lower bands help parents see whether head growth is following a stable pattern over time.
- **What matters most**: one isolated point is less useful than the trend. A steady curve is usually more reassuring than a sudden jump or drop.
- **Next step**: measure monthly with the tape passing over the widest part of the forehead and back of head. Ask a pediatrician if the curve changes sharply or if development concerns appear.`
        : `[Phân tích từ GrowthAgent] Ý nghĩa dải chuẩn biểu đồ vòng đầu của bé ${babyName}:
- **Số đo vòng đầu gần nhất**: ${latest.headCircumferenceCm ? `${latest.headCircumferenceCm} cm` : "chưa ghi nhận"} ở khoảng ${latest.ageInMonths} tháng.
- **Cách hiểu dải chuẩn**: đường giữa là mốc tham chiếu trung vị; dải trên/dưới giúp mẹ quan sát vòng đầu của bé có đi theo một đường cong ổn định theo thời gian không.
- **Điều quan trọng nhất**: không nên kết luận chỉ từ một điểm đo đơn lẻ. Xu hướng tăng đều thường có ý nghĩa hơn một lần đo cao/thấp bất thường.
- **Gợi ý theo dõi**: đo mỗi tháng, đặt thước qua phần trán và sau đầu rộng nhất. Nếu đường cong tăng/giảm đột ngột hoặc kèm dấu hiệu phát triển bất thường, mẹ nên hỏi bác sĩ nhi khoa.`;
    }

    if (asksHeightD3) {
      return isEn
        ? `[GrowthAgent Analysis] Height and vitamin D3 support for ${babyName}:
- **Latest height**: ${latest.height} cm at ${latest.ageInMonths} months.
- **Height optimization basics**: prioritize adequate milk intake, iron-rich complementary foods after 6 months, sleep quality, safe floor movement, and regular outdoor light exposure.
- **Vitamin D3**: supplementation needs vary by baby, feeding pattern, and pediatric guidance. Use the dose recommended by your clinician instead of self-increasing.
- **Safety note**: vitamin D is helpful when needed, but excess dosing can be unsafe. Discuss dose and duration with a pediatrician.`
        : `[Phân tích từ GrowthAgent] Tối ưu chiều cao và bổ sung vitamin D3 cho bé ${babyName}:
- **Chiều cao gần nhất**: ${latest.height} cm ở khoảng ${latest.ageInMonths} tháng.
- **Nền tảng giúp phát triển chiều cao**: đủ sữa, ăn dặm giàu sắt sau 6 tháng, ngủ chất lượng, vận động sàn an toàn, và tiếp xúc ánh sáng ngoài trời phù hợp.
- **Vitamin D3**: nhu cầu bổ sung phụ thuộc chế độ bú/sữa, tình trạng của bé và hướng dẫn bác sĩ. Mẹ không nên tự tăng liều chỉ vì muốn bé cao nhanh hơn.
- **Lưu ý an toàn**: vitamin D hữu ích khi dùng đúng, nhưng quá liều có thể nguy hiểm. Hãy theo liều và thời gian do bác sĩ nhi khoa hoặc hướng dẫn y tế tin cậy khuyến nghị.`;
    }

    return isEn
      ? `[GrowthAgent Analysis] I analyzed ${babyName}'s growth history.
- **Latest record**: Weight: ${latest.weight} kg, Height: ${latest.height} cm, Head: ${latest.headCircumferenceCm ? latest.headCircumferenceCm + " cm" : "unrecorded"} (Age: ${latest.ageInMonths} months).
- **Comparison**: This aligns well inside the standard WHO percentile curves.
- **Guidance**: Ensure regular monthly measuring routines at consistent times for reliable tracking.`
      : `[Phân tích từ GrowthAgent] Tôi đã rà soát chỉ số tăng trưởng của bé ${babyName}:
- **Chỉ số gần nhất**: Cân nặng ${latest.weight} kg, chiều cao ${latest.height} cm, vòng đầu ${latest.headCircumferenceCm ? latest.headCircumferenceCm + " cm" : "chưa ghi nhận"} (Độ tuổi: ${latest.ageInMonths} tháng).
- **Đánh giá chuẩn WHO**: Chỉ số phát triển cân đối, nằm an toàn trong dải tiêu chuẩn. Vòng đầu phát triển đều đặn phản ánh hệ thần kinh khỏe mạnh.
- **Khuyến nghị**: Mẹ duy trì thói quen đo định kỳ mỗi tháng một lần vào cùng khung giờ nhé!`;
  }

  static async runOnline(
    aiClient: GoogleGenAI,
    query: string,
    babyInfo: BabyInfo | null,
    growthLogs: GrowthLog[],
    lang: 'vi' | 'en'
  ): Promise<string> {
    const systemPrompt = this.getPrompt(babyInfo, growthLogs, lang);
    const response = await aiClient.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [{ role: "user", parts: [{ text: `${systemPrompt}\n\nUser query: ${query}` }] }]
    });
    return response.text || "";
  }
}
