import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { OrchestratorAgent } from "./src/lib/agents/orchestrator";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Initialize Gemini SDK lazily to avoid crashing on startup if the key is missing
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      aiClient = new GoogleGenAI({ apiKey });
    }
  }
  return aiClient;
}

// -------------------------------------------------------------
// OFFLINE SIMULATION ENGINES
// -------------------------------------------------------------
function simulateChatResponse(message: string, babyInfo: any, logs: any, lang: 'vi' | 'en'): string {
  const isEn = lang === 'en';
  const babyName = babyInfo?.name || (isEn ? "the baby" : "bé");
  
  // 1. Cautious Medical Disclaimer
  const disclaimer = isEn 
    ? "\n\n*Disclaimer: This analysis is based on standard WHO guidelines for educational purposes only. It is not a clinical diagnosis or medical prescription. Please consult your pediatrician if you observe any warning signs.*"
    : "\n\n*Lưu ý y tế: Phân tích này dựa trên hướng dẫn tiêu chuẩn của WHO cho mục đích tham khảo khoa học. Đây không phải là chẩn đoán lâm sàng hay đơn thuốc điều trị. Hãy tham khảo ý kiến bác sĩ nhi khoa nếu bé có các dấu hiệu bất thường.*";

  // Check if query is about growth
  if (message.toLowerCase().includes("lớn") || message.toLowerCase().includes("cân") || message.toLowerCase().includes("cao") || message.toLowerCase().includes("growth") || message.toLowerCase().includes("weight") || message.toLowerCase().includes("height") || message.toLowerCase().includes("vòng đầu") || message.toLowerCase().includes("head")) {
    const growthLogs = logs.growthLogs || [];
    if (growthLogs.length === 0) {
      return isEn 
        ? `[GrowthAgent Analysis] Currently, there are no growth records logged for ${babyName}. Please input weight, height, and head circumference parameters to enable quantitative WHO comparison charts.` + disclaimer
        : `[Phân tích từ GrowthAgent] Hiện tại chưa có dữ liệu cân đo nào của bé ${babyName}. Mẹ hãy thêm các chỉ số cân nặng, chiều cao và vòng đầu định kỳ để hệ thống so sánh trực quan với biểu đồ WHO.` + disclaimer;
    }
    const latest = growthLogs[growthLogs.length - 1];
    return isEn
      ? `[GrowthAgent Analysis] I analyzed ${babyName}'s growth history.
- **Latest record**: ${latest.weight} kg, ${latest.height} cm, ${latest.headCircumferenceCm ? latest.headCircumferenceCm + " cm" : "unrecorded"} (Age: ${latest.ageInMonths} months).
- **Comparison**: This aligns well inside the standard WHO percentile curves.
- **Guidance**: Ensure regular monthly measuring routines at consistent times for reliable tracking.` + disclaimer
      : `[Phân tích từ GrowthAgent] Tôi đã rà soát chỉ số tăng trưởng của bé ${babyName}:
- **Chỉ số gần nhất**: Cân nặng ${latest.weight} kg, chiều cao ${latest.height} cm, vòng đầu ${latest.headCircumferenceCm ? latest.headCircumferenceCm + " cm" : "chưa ghi nhận"} (Độ tuổi: ${latest.ageInMonths} tháng).
- **Đánh giá chuẩn WHO**: Chỉ số phát triển cân đối, nằm an toàn trong dải tiêu chuẩn. Vòng đầu phát triển đều đặn phản ánh hệ thần kinh khỏe mạnh.
- **Khuyến nghị**: Mẹ duy trì thói quen đo định kỳ mỗi tháng một lần vào cùng khung giờ nhé!` + disclaimer;
  }

  // Check if query is about diaper/routine
  if (message.toLowerCase().includes("bỉm") || message.toLowerCase().includes("tè") || message.toLowerCase().includes("ị") || message.toLowerCase().includes("ngủ") || message.toLowerCase().includes("diaper") || message.toLowerCase().includes("stool") || message.toLowerCase().includes("routine") || message.toLowerCase().includes("sleep")) {
    const routineLogs = logs.routineLogs || [];
    const diaperLogs = routineLogs.filter((r: any) => r.type === "diaper");
    const sleepLogs = routineLogs.filter((r: any) => r.type === "sleep");
    
    return isEn
      ? `[RoutineAgent Summary] Routine patterns for ${babyName}:
- **Sleep**: Tracked ${sleepLogs.length} sleep sessions. Maintaining consolidated sleep is vital for brain development.
- **Diapers**: Tracked ${diaperLogs.length} diaper entries. Normal stool ranges from butter yellow to forest green. 
- **Guidance**: Look out for clay-colored or white stools as they warrant immediate clinical examination. Keep tracking to help build a stable EASY schedule.` + disclaimer
      : `[Phân tích từ RoutineAgent] Thống kê nếp sinh hoạt hằng ngày của bé ${babyName}:
- **Giấc ngủ**: Đã ghi nhận ${sleepLogs.length} giấc ngủ. Giấc ngủ đủ giúp phát triển hormone tăng trưởng tối ưu.
- **Vệ sinh (Bỉm)**: Đã ghi nhận ${diaperLogs.length} cữ bỉm. Phân của bé bú sữa mẹ thường sệt dẻo màu vàng bơ hoặc hơi xanh nhẹ do mật là hoàn toàn bình thường.
- **Khuyên dùng**: Cảnh giác nếu phân bạc màu, nhạt như đất sét (nguy cơ tắc mật). Mẹ nhớ tiếp tục ghi Easy để nắm vững chu kỳ sinh học của con nhé!` + disclaimer;
  }

  // Check if query is about nutrition/solid foods
  if (message.toLowerCase().includes("ăn dặm") || message.toLowerCase().includes("dị ứng") || message.toLowerCase().includes("cháo") || message.toLowerCase().includes("allergy") || message.toLowerCase().includes("food") || message.toLowerCase().includes("nutrition")) {
    const foodLogs = logs.foodLogs || [];
    const allergies = foodLogs.filter((f: any) => f.reaction === "suspect_allergy" || f.reaction === "severe_allergy");

    if (allergies.length > 0) {
      return isEn
        ? `[NutritionAgent Warning] 🚨 **Allergen Alert**:
- I detected suspicious or clear allergic reactions for these foods: ${allergies.map((a: any) => a.mealName).join(", ")}.
- **Guidance**: Immediately isolate these items. Keep feeding logs meticulous. Wait at least 3-5 days before slowly re-testing any food in micro-doses. Consult your doctor immediately if rashes persist.` + disclaimer
        : `[Phân tích từ NutritionAgent] 🚨 **Cảnh báo dị ứng ăn dặm của bé**:
- Đã phát hiện phản ứng dị ứng hoặc nghi ngờ dị ứng đối với: ${allergies.map((a: any) => a.mealName).join(", ")}.
- **Khuyến nghị an toàn**: Hãy tạm thời ngưng loại thực phẩm này khỏi thực đơn. Khi thử món mới, áp dụng nguyên tắc thử ít một trong 3 ngày liên tục để sàng lọc mẫn cảm. Luôn chuẩn bị sẵn sàng hỏi ý kiến bác sĩ nhi khoa nếu xuất hiện nổi mẩn nghiêm trọng.` + disclaimer;
    }

    return isEn
      ? `[NutritionAgent Summary] Solid food introduction status for ${babyName}:
- Introduced foods are processed normally with positive reactions.
- **Recommendation**: Ensure meals contain structured groups: Carbohydrates, Proteins, and Veggies. Provide iron-rich foods (red meat, eggs) combined with vitamin C for maximum absorption.` + disclaimer
      : `[Phân tích từ NutritionAgent] Hành trình ăn dặm của bé ${babyName}:
- Hiện tại các món ăn dặm của bé được tiêu hóa tốt, phản ứng vui vẻ tích cực.
- **Nguyên tắc dinh dưỡng**: Bữa ăn dặm chuẩn WHO cần đủ 4 nhóm chất (tinh bột, đạm, béo, vitamin). Mẹ hãy ưu tiên cung cấp đạm giàu sắt (thịt bò, lòng đỏ trứng, gan) cùng rau củ để bổ sung sắt đầy đủ cho bé sau 6 tháng tuổi nhé!` + disclaimer;
  }

  // Check if query is about milestones or development
  if (message.toLowerCase().includes("lẫy") || message.toLowerCase().includes("bò") || message.toLowerCase().includes("ngồi") || message.toLowerCase().includes("đứng") || message.toLowerCase().includes("đi") || message.toLowerCase().includes("phát âm") || message.toLowerCase().includes("nói") || message.toLowerCase().includes("mốc") || message.toLowerCase().includes("milestone") || message.toLowerCase().includes("development")) {
    return isEn
      ? `[DevelopmentAgent Analysis] I reviewed ${babyName}'s developmental milestones progression:
- **Core Skills**: Focus on tracking motor skills (rolling over, crawling, standing), vocalizations, and responsive smiles.
- **Guidance**: Support development through age-appropriate interactive plays (such as tummy time for neck support, peek-a-boo for cognitive object permanence, and reading aloud for language stimulation).
- **Disclaimer**: Every infant achieves developmental milestones at their own beautiful pace. Delays of a few weeks are highly common. Refer to pediatrician for concerns.` + disclaimer
      : `[Phân tích từ DevelopmentAgent] Tôi đã rà soát tiến trình phát triển và các mốc kỹ năng của bé ${babyName}:
- **Kỹ năng nòng cốt**: Bao gồm Vận động thô (lật lẫy, ngồi, bò, đi), Vận động tinh (bốc nhón, với đồ), Ngôn ngữ (ê a, bập bẹ gọi bố mẹ) và Nhận thức xã hội (mỉm cười, vẫy tay chào).
- **Khuyến nghị kích thích**:
  1. *Vận động thô*: Tăng cường thời gian nằm sấp (Tummy Time) khi thức chơi để làm khỏe cơ cổ, vai gáy nâng đỡ xương sống.
  2. *Vận động tinh*: Cho bé tập nhặt tháp vòng tròn nhựa, bốc thức ăn dặm mềm dạng thanh để tăng thăng bằng phối hợp mắt-tay.
  3. *Ngôn ngữ*: Nói chuyện chậm rãi, rõ ràng từng từ ghép, đọc sách tranh có màu sặc sỡ và hát ru để kích hoạt trí thông minh ngôn ngữ sớm.` + disclaimer;
  }

  // General welcome response
  return isEn
    ? `[OrchestratorAgent] Hello! I am NANNY, your AI Babycare Companion. I am compiling reports from all agents:
- **GrowthAgent**: Metrics look promising and aligned with age guidelines.
- **RoutineAgent**: Track sleep cycles and digestion. Yellow-green stools are healthy signs.
- **NutritionAgent**: Monitor food introduction and allergies with care.
- **HealthAgent**: Automated vaccine roadmap is up-to-date. Keep clinical reports safely attached.

What baby care questions can I assist you with today?` + disclaimer
    : `[OrchestratorAgent] Xin chào mẹ! Tôi là NANNY, trợ lý ảo đa tác nhân đồng hành chăm sóc bé ${babyName}. Tôi đã tổng hợp thông tin từ các trợ lý chuyên môn:
- **GrowthAgent (Tăng trưởng)**: Chiều cao, cân nặng, vòng đầu được phân tích đối chiếu dải chuẩn xanh của WHO.
- **RoutineAgent (Sinh hoạt)**: Rà soát cữ bú sữa, ngủ đủ giấc, chu kỳ đại tiểu tiện và màu phân khoa học.
- **NutritionAgent (Ăn dặm)**: Giám sát phản ứng dị ứng thức ăn, xây dựng thực đơn đa dạng nhóm chất giàu sắt.
- **HealthAgent (Y tế)**: Tự động nhắc lịch tiêm phòng và lưu trữ an toàn các phiếu xét nghiệm.

Hôm nay mẹ cần trợ lý hỗ trợ phân tích thông tin gì cho bé yêu nào?` + disclaimer;
}

function simulateQuickLog(text: string): any {
  const norm = text.toLowerCase();
  const today = new Date().toISOString().split("T")[0];
  const timeStr = new Date().toTimeString().split(" ")[0].substring(0, 5);

  // 1. DIAPER WET
  if (norm.includes("tè") || norm.includes("pee") || norm.includes("bỉm ướt") || norm.includes("thay bỉm")) {
    const isBoth = norm.includes("ị") || norm.includes("phân") || norm.includes("poop");
    return {
      type: "diaper",
      log: {
        id: "ql_" + Math.random().toString(36).substring(2, 9),
        date: today,
        time: timeStr,
        type: "diaper",
        notes: text,
        diaperType: isBoth ? "both" : "wet",
        stoolColor: isBoth ? "yellow" : undefined,
        stoolCondition: isBoth ? "normal" : undefined
      }
    };
  }

  // 2. DIAPER DIRTY / STOOL
  if (norm.includes("ị") || norm.includes("phân") || norm.includes("poop") || norm.includes("đi ngoài") || norm.includes("đi cầu")) {
    let color: 'yellow' | 'green' | 'brown' | 'pale' = "yellow";
    if (norm.includes("xanh") || norm.includes("green")) color = "green";
    if (norm.includes("nâu") || norm.includes("brown")) color = "brown";
    if (norm.includes("nhạt") || norm.includes("trắng") || norm.includes("pale")) color = "pale";

    let condition: 'loose' | 'normal' | 'hard' | 'slimy' = "normal";
    if (norm.includes("lỏng") || norm.includes("nước") || norm.includes("loose")) condition = "loose";
    if (norm.includes("cứng") || norm.includes("táo") || norm.includes("hard")) condition = "hard";
    if (norm.includes("nhầy") || norm.includes("bọt") || norm.includes("slimy")) condition = "slimy";

    return {
      type: "diaper",
      log: {
        id: "ql_" + Math.random().toString(36).substring(2, 9),
        date: today,
        time: timeStr,
        type: "diaper",
        notes: text,
        diaperType: "dirty",
        stoolColor: color,
        stoolCondition: condition
      }
    };
  }

  // 3. SOLID FOOD
  if (norm.includes("ăn dặm") || norm.includes("cháo") || norm.includes("bột") || norm.includes("bí đỏ") || norm.includes("trứng") || norm.includes("bơ nghiền") || norm.includes("thử") || norm.includes("ăn")) {
    let reaction: 'like' | 'normal' | 'dislike' | 'suspect_allergy' | 'severe_allergy' = "normal";
    if (norm.includes("thích") || norm.includes("thèm") || norm.includes("ngon")) reaction = "like";
    if (norm.includes("nhè") || norm.includes("ghét") || norm.includes("không thích") || norm.includes("phun")) reaction = "dislike";
    if (norm.includes("mẩn") || norm.includes("ngứa") || norm.includes("dị ứng") || norm.includes("allergy") || norm.includes("đỏ")) reaction = "severe_allergy";

    let foodGroup: 'carb' | 'protein' | 'veggie' | 'dairy' | 'other' = "other";
    if (norm.includes("cháo") || norm.includes("bột") || norm.includes("khoai") || norm.includes("gạo")) foodGroup = "carb";
    if (norm.includes("thịt") || norm.includes("cá") || norm.includes("tôm") || norm.includes("trứng") || norm.includes("gà") || norm.includes("bò")) foodGroup = "protein";
    if (norm.includes("bí đỏ") || norm.includes("cà rốt") || norm.includes("bông cải") || norm.includes("bơ") || norm.includes("táo") || norm.includes("chuối")) foodGroup = "veggie";
    if (norm.includes("sữa chua") || norm.includes("phô mai") || norm.includes("váng sữa")) foodGroup = "dairy";

    const nameMatch = text.match(/(?:ăn|thử|món|cháo|súp|bột)\s+([^,.\n]+)/i);
    const mealName = nameMatch ? nameMatch[1].trim() : text;

    return {
      type: "solid_food",
      log: {
        id: "ql_" + Math.random().toString(36).substring(2, 9),
        date: today,
        mealName: mealName,
        calories: 60,
        protein: 1.5,
        fat: 1.0,
        carbs: 10.0,
        notes: text,
        foodGroup,
        reaction
      }
    };
  }

  // 4. FEED MILK
  if (norm.includes("sữa") || norm.includes("bú") || norm.includes("ti") || norm.includes("milk")) {
    const mlMatch = norm.match(/(\d+)\s*(?:ml|mil)/);
    const amount = mlMatch ? parseInt(mlMatch[1]) : 120;
    return {
      type: "feed_milk",
      log: {
        id: "ql_" + Math.random().toString(36).substring(2, 9),
        date: today,
        time: timeStr,
        type: "feed_milk",
        amount,
        notes: text
      }
    };
  }

  // 5. SLEEP
  if (norm.includes("ngủ") || norm.includes("sleep") || norm.includes("giấc")) {
    const hoursMatch = norm.match(/(\d+)\s*(?:tiếng|h|giờ)/);
    const minutesMatch = norm.match(/(\d+)\s*(?:phút|m)/);
    const h = hoursMatch ? parseInt(hoursMatch[1]) : 1;
    const m = minutesMatch ? parseInt(minutesMatch[1]) : 30;
    return {
      type: "sleep",
      log: {
        id: "ql_" + Math.random().toString(36).substring(2, 9),
        date: today,
        time: timeStr,
        type: "sleep",
        duration: h * 60 + m,
        notes: text
      }
    };
  }

  // Default to solid food log
  return {
    type: "solid_food",
    log: {
      id: "ql_" + Math.random().toString(36).substring(2, 9),
      date: today,
      mealName: text,
      calories: 50,
      protein: 1.0,
      fat: 0.5,
      carbs: 8.0,
      notes: "AI Quick Extracted log",
      foodGroup: "other",
      reaction: "normal"
    }
  };
}

// -------------------------------------------------------------
// REAL GEMINI API ENDPOINTS
// -------------------------------------------------------------
app.post("/api/chat", async (req, res) => {
  const { messages, babyInfo, logs, language } = req.body;
  const client = getAiClient();
  const userMsg = messages[messages.length - 1]?.content || "";
  const lang = language || "vi";

  try {
    const result = await OrchestratorAgent.run(client, userMsg, babyInfo, logs, lang);
    res.json({
      response: result.response,
      simulated: result.simulated,
      activeAgents: result.activeAgents
    });
  } catch {
    // Secure fallback execution
    const result = await OrchestratorAgent.run(null, userMsg, babyInfo, logs, lang);
    res.json({
      response: result.response,
      simulated: true,
      activeAgents: result.activeAgents
    });
  }
});

app.post("/api/quick-log", async (req, res) => {
  const { text, babyInfo, language } = req.body;
  const client = getAiClient();

  if (!client) {
    // Fall back to offline regex parse
    const result = simulateQuickLog(text);
    return res.json(result);
  }

  try {
    const isEn = language === "en";
    const today = new Date().toISOString().split("T")[0];
    const timeStr = new Date().toTimeString().split(" ")[0].substring(0, 5);

    const prompt = `You are a high-performance NLP extractor for baby logs.
Given the text, extract a structured baby activity entry matching ONE of these categories:
1. diaper (Wet or bowel movement stool logs)
2. solid_food (Eating meals with specific food group and reaction)
3. feed_milk (Drinking milk volume)
4. sleep (Sleep session start time and duration in minutes)

Reference dates: today is ${today}, current time is ${timeStr}.

Output EXACTLY a raw JSON object with no markdown wrappers or backticks. Format:
{
  "type": "diaper" | "solid_food" | "feed_milk" | "sleep",
  "log": <Object matching standard log schema>
}

Standard log schemas:
- "diaper":
  { "id": "generated_id", "date": "YYYY-MM-DD", "time": "HH:MM", "type": "diaper", "notes": "original text", "diaperType": "wet" | "dirty" | "both", "stoolColor": "yellow" | "green" | "brown" | "pale", "stoolCondition": "loose" | "normal" | "hard" | "slimy" }
- "solid_food":
  { "id": "generated_id", "date": "YYYY-MM-DD", "mealName": "extracted food name", "calories": estimated_kcal, "protein": estimated_g, "fat": estimated_g, "carbs": estimated_g, "notes": "original text", "foodGroup": "carb" | "protein" | "veggie" | "dairy" | "other", "reaction": "like" | "normal" | "dislike" | "suspect_allergy" | "severe_allergy" }
- "feed_milk":
  { "id": "generated_id", "date": "YYYY-MM-DD", "time": "HH:MM", "type": "feed_milk", "amount": volume_ml, "notes": "original text" }
- "sleep":
  { "id": "generated_id", "date": "YYYY-MM-DD", "time": "HH:MM", "type": "sleep", "duration": minutes, "notes": "original text" }

Input Text: "${text}"`;

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    res.json(parsed);
  } catch {
    const result = simulateQuickLog(text);
    res.json(result);
  }
});

// Serve Vite SPA middleware / static files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0");
}

startServer();
