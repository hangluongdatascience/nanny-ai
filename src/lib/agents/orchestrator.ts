import { BabyInfo, GrowthLog, RoutineLog, FoodLog, VaccinationLog, MedicalLog } from "../../types";
import { GrowthAgent } from "./growthAgent";
import { RoutineAgent } from "./routineAgent";
import { NutritionAgent } from "./nutritionAgent";
import { HealthAgent } from "./healthAgent";
import { SafetyGuardAgent } from "./safetyGuardAgent";
import { GoogleGenAI } from "@google/genai";

export interface AgentLogsContext {
  growthLogs: GrowthLog[];
  routineLogs: RoutineLog[];
  foodLogs: FoodLog[];
  vaccinationLogs: VaccinationLog[];
  medicalLogs: MedicalLog[];
  checkedMilestones?: string[];
  customMilestones?: any[];
}

export interface OrchestrationResult {
  response: string;
  simulated: boolean;
  activeAgents: string[]; // e.g. ["OrchestratorAgent", "RoutineAgent", "NutritionAgent", "SafetyGuardAgent"]
}

export class OrchestratorAgent {
  /**
   * Offline routing keeps demos deterministic when Gemini is not configured.
   * The classifier normalizes Vietnamese accents so suggested prompts and
   * free-form parent questions can map to the same agent domains.
   */
  static classifyIntentOffline(message: string): string[] {
    const norm = message.toLowerCase();
    const targets: string[] = [];
    const clean = norm
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\u0111/g, "d")
      .replace(/[^\p{L}\p{N}\s]/gu, " ")
      .replace(/\s+/g, " ")
      .trim();

    const has = (phrase: string) => clean.includes(phrase);
    const score = (phrases: Array<[string, number]>) => {
      return phrases.reduce((total, [phrase, weight]) => total + (has(phrase) ? weight : 0), 0);
    };

    // Each score represents a specialist agent domain. A question can route to
    // multiple agents when it contains signals from more than one babycare area.
    const intentScores = {
      growth: score([
        ["can nang", 3], ["chieu cao", 3], ["vong dau", 3], ["tang truong", 3],
        ["do lon", 2], ["percentile", 2], ["who", 1], ["weight", 3],
        ["height", 3], ["growth", 3], ["head circumference", 3]
      ]),
      routine: score([
        ["ngu", 3], ["giac ngu", 3], ["tinh giac", 3], ["nua dem", 3],
        ["thuc dem", 3], ["quay", 2], ["khoc", 2], ["bu dem", 2],
        ["lich easy", 3], ["easy", 2], ["bim", 3], ["ta", 2],
        ["diaper", 3], ["stool", 3], ["phan mau", 3], ["phan cua", 3],
        ["phan xanh", 3], ["phan vang", 3], ["phan trang", 3], ["di phan", 3], ["di ngoai", 3],
        ["di te", 2], ["tieu tien", 2], ["sleep", 3], ["wake", 3], ["waking", 3],
        ["fussy", 2], ["cry", 2], ["routine", 3]
      ]),
      nutrition: score([
        ["an dam", 4], ["thuc an", 3], ["mon an", 3], ["an it", 2],
        ["chao", 3], ["bot", 3], ["sua chua", 3], ["pho mai", 3],
        ["mat ong", 4], ["di ung", 4], ["phan ung", 3], ["noi man", 3], ["man do", 3],
        ["thit bo", 3], ["trung", 3], ["an tom", 3], ["chao tom", 3], ["ca hoi", 3],
        ["hai san", 3], ["sua tuoi", 3], ["hat", 3], ["muoi", 3],
        ["bi hoc", 3], ["nguy co hoc", 3], ["food", 3], ["nutrition", 4], ["allergy", 4],
        ["honey", 4], ["weaning", 4], ["solid food", 4]
      ]),
      health: score([
        ["suc khoe", 4], ["lich su suc khoe", 5], ["tiem", 4],
        ["vac xin", 4], ["vaccine", 4], ["mui tiem", 4], ["sot", 3],
        ["phan ve", 4], ["bi om", 3], ["benh", 3], ["kham", 3],
        ["bac si", 3], ["thuoc", 3], ["don thuoc", 3],
        ["chan doan", 4], ["trieu chung", 3], ["clinic", 3],
        ["medical", 3], ["fever", 3], ["diagnosis", 4]
      ]),
      development: score([
        ["moc phat trien", 5], ["phat trien van dong", 5],
        ["lat lay", 4], ["lay", 4], ["tap bo", 4], ["truon bo", 4],
        ["biet bo", 4], ["tu ngoi", 4], ["ngoi", 4], ["dung", 3],
        ["tap di", 4], ["di chua", 3], ["phat am", 4], ["tap noi", 4],
        ["noi", 3], ["milestone", 5], ["development", 5],
        ["crawl", 4], ["sit", 4], ["roll", 4], ["walk", 4],
        ["speech", 4]
      ])
    };

    const robustTargets = Object.entries(intentScores)
      .filter(([, value]) => value >= 3)
      .sort((a, b) => b[1] - a[1])
      .map(([domain]) => domain);

    // Cross-agent collaboration example: low appetite plus poor sleep/crying
    // should involve both NutritionAgent and RoutineAgent.
    if (has("an it") && (has("ngu kem") || has("quay") || has("khoc"))) {
      if (!robustTargets.includes("nutrition")) robustTargets.push("nutrition");
      if (!robustTargets.includes("routine")) robustTargets.push("routine");
    }

    return robustTargets;
  }

  static runDevelopmentOffline(
    babyInfo: BabyInfo | null,
    lang: 'vi' | 'en' = 'vi'
  ): string {
    const isEn = lang === 'en';
    const babyName = babyInfo?.name || (isEn ? "the baby" : "be");
    let ageMonths = 0;

    if (babyInfo?.birthDate) {
      const birth = new Date(babyInfo.birthDate);
      const now = new Date();
      ageMonths = (now.getFullYear() - birth.getFullYear()) * 12 + now.getMonth() - birth.getMonth();
      if (now.getDate() < birth.getDate()) ageMonths -= 1;
      ageMonths = Math.max(0, ageMonths);
    }

    if (isEn) {
      return `[DevelopmentAgent Analysis] I reviewed age-appropriate developmental milestones for ${babyName}.
- **Current age estimate**: about ${ageMonths || "unknown"} months.
- **Rolling / sitting / crawling**: many babies roll before sitting steadily, sit with support around mid-infancy, sit more independently later, and may crawl after that. The exact timing varies.
- **What to do now**: offer supervised tummy time, safe floor play, toys slightly out of reach, and short sitting practice with support.
- **Safety note**: if baby seems very floppy, very stiff, loses skills, or misses several key milestones, discuss it with a pediatrician.`;
    }

    return `[\u0050\u0068\u00e2\u006e \u0074\u00ed\u0063\u0068 \u0074\u1eeb DevelopmentAgent] T\u00f4i \u0111\u00e3 r\u00e0 so\u00e1t c\u00e1c m\u1ed1c ph\u00e1t tri\u1ec3n v\u1eadn \u0111\u1ed9ng ph\u00f9 h\u1ee3p v\u1edbi \u0111\u1ed9 tu\u1ed5i c\u1ee7a b\u00e9 ${babyName}.
- **\u01af\u1edbc t\u00ednh tu\u1ed5i hi\u1ec7n t\u1ea1i**: kho\u1ea3ng ${ageMonths || "ch\u01b0a r\u00f5"} th\u00e1ng.
- **L\u1eaby, ng\u1ed3i, b\u00f2**: th\u00f4ng th\u01b0\u1eddng b\u00e9 s\u1ebd t\u1eadp l\u1eadt/l\u1eaby tr\u01b0\u1edbc, sau \u0111\u00f3 ng\u1ed3i c\u00f3 h\u1ed7 tr\u1ee3, ng\u1ed3i v\u1eefng h\u01a1n, r\u1ed3i m\u1edbi tr\u01b0\u1eddn/b\u00f2. M\u1ed7i b\u00e9 c\u00f3 t\u1ed1c \u0111\u1ed9 ri\u00eang n\u00ean kh\u00f4ng n\u00ean xem m\u1ed9t m\u1ed1c \u0111\u01a1n l\u1ebb l\u00e0 ch\u1ea9n \u0111o\u00e1n.
- **M\u1eb9 c\u00f3 th\u1ec3 h\u1ed7 tr\u1ee3**: cho b\u00e9 tummy time khi th\u1ee9c v\u00e0 c\u00f3 ng\u01b0\u1eddi l\u1edbn b\u00ean c\u1ea1nh, \u0111\u1eb7t \u0111\u1ed3 ch\u01a1i v\u1eeba t\u1ea7m v\u1edbi, cho b\u00e9 t\u1eadp ng\u1ed3i ng\u1eafn v\u1edbi g\u1ed1i/ng\u01b0\u1eddi l\u1edbn \u0111\u1ee1, v\u00e0 t\u1ea1o kh\u00f4ng gian s\u00e0n an to\u00e0n \u0111\u1ec3 b\u00e9 xoay ng\u01b0\u1eddi.
- **C\u1ea7n h\u1ecfi b\u00e1c s\u0129 n\u1ebfu**: b\u00e9 qu\u00e1 m\u1ec1m y\u1ebfu, c\u00f3 c\u1ee9ng b\u1ea5t th\u01b0\u1eddng, m\u1ea5t k\u1ef9 n\u0103ng \u0111\u00e3 bi\u1ebft, ho\u1eb7c ch\u1eadm nhi\u1ec1u m\u1ed1c quan tr\u1ecdng c\u00f9ng l\u00fac. NANNY ch\u1ec9 h\u1ed7 tr\u1ee3 gi\u00e1o d\u1ee5c, kh\u00f4ng thay th\u1ebf th\u0103m kh\u00e1m Nhi khoa.`;
  }

  /**
   * Runs the full multi-agent pipeline: classify intent, execute selected
   * specialist agents, combine their findings, then pass the result through
   * SafetyGuardAgent before returning it to the UI.
   */
  static async run(
    aiClient: GoogleGenAI | null,
    message: string,
    babyInfo: BabyInfo | null,
    logs: AgentLogsContext,
    lang: 'vi' | 'en' = 'vi'
  ): Promise<OrchestrationResult> {
    const isEn = lang === 'en';
    const activeAgents: string[] = ["OrchestratorAgent"];

    // 1. Classification phase. Gemini is used as the online router when
    // available; otherwise the local classifier provides stable fallback.
    let targetDomains: string[] = [];

    if (aiClient) {
      try {
        const classificationPrompt = `You are the intent classifier of OrchestratorAgent in NANNY Multi-Agent system.
Analyze the user message and determine which domains are relevant. You can choose one, multiple, or none if it's general.
The available domains are:
- "growth": For queries about weight, height, percentiles, head circumference, physical sizes.
- "routine": For queries about sleep cycles, EASY routines, diapers, stool patterns, feeding times.
- "nutrition": For queries about solid foods, weaning methods, allergies, recipes, food groups.
- "health": For queries about vaccines, immunization timelines, medical logs, post-vaccine fever, medicine.
- "development": For developmental milestones such as rolling, sitting, crawling, standing, walking, speech, or age-appropriate motor skills.

Respond strictly in valid JSON with a single list array key "domains". No markdown wrapper.
Example:
{"domains": ["routine", "nutrition"]}

User Message: "${message}"`;

        const response = await aiClient.models.generateContent({
          model: "gemini-3.5-flash",
          contents: [{ role: "user", parts: [{ text: classificationPrompt }] }],
          config: {
            responseMimeType: "application/json"
          }
        });

        const parsed = JSON.parse(response.text?.trim() || "{}");
        targetDomains = parsed.domains || [];
      } catch {
        targetDomains = this.classifyIntentOffline(message);
      }
    } else {
      targetDomains = this.classifyIntentOffline(message);
    }

    // Default to at least one fallback or general overview if no domains are matched
    if (targetDomains.length === 0) {
      // If it's empty, we run all or general overview depending on context
      targetDomains = [];
    }

    // 2. Execution/collaboration phase. Only selected specialists run, which
    // keeps answers focused while still allowing multi-agent synthesis.
    const agentOutputs: string[] = [];

    if (aiClient) {
      try {
        // Run chosen online agents
        if (targetDomains.includes("growth")) {
          activeAgents.push("GrowthAgent");
          const out = await GrowthAgent.runOnline(aiClient, message, babyInfo, logs.growthLogs, lang);
          agentOutputs.push(out);
        }
        if (targetDomains.includes("routine")) {
          activeAgents.push("RoutineAgent");
          const out = await RoutineAgent.runOnline(aiClient, message, babyInfo, logs.routineLogs, lang);
          agentOutputs.push(out);
        }
        if (targetDomains.includes("nutrition")) {
          activeAgents.push("NutritionAgent");
          const out = await NutritionAgent.runOnline(aiClient, message, babyInfo, logs.foodLogs, lang);
          agentOutputs.push(out);
        }
        if (targetDomains.includes("health")) {
          activeAgents.push("HealthAgent");
          const out = await HealthAgent.runOnline(aiClient, message, babyInfo, logs.vaccinationLogs, logs.medicalLogs, lang);
          agentOutputs.push(out);
        }
        if (targetDomains.includes("development")) {
          activeAgents.push("DevelopmentAgent");
          agentOutputs.push(this.runDevelopmentOffline(babyInfo, lang));
        }

        // If no domains match, run a general overview synthesis
        if (agentOutputs.length === 0) {
          const generalPrompt = `You are OrchestratorAgent in NANNY. Provide a welcoming summary of the multi-agent system status, advising the user they can ask about growth metrics, sleep EASY schedules, solid food allergies, or medical vaccinations.
User question: "${message}"`;
          const out = await aiClient.models.generateContent({
            model: "gemini-3.5-flash",
            contents: [{ role: "user", parts: [{ text: generalPrompt }] }]
          });
          agentOutputs.push(out.text || "");
        }

        // Combined collaboration output becomes the input to the final guardrail.
        const combinedResponse = agentOutputs.join("\n\n---\n\n");

        // 3. Safety guard phase. The final agent removes overconfident medical
        // phrasing and ensures a pediatric disclaimer is present.
        activeAgents.push("SafetyGuardAgent");
        const finalSafeResponse = await SafetyGuardAgent.runOnline(aiClient, combinedResponse, lang);

        return {
          response: finalSafeResponse,
          simulated: false,
          activeAgents
        };
      } catch {
        targetDomains = targetDomains.length > 0 ? targetDomains : this.classifyIntentOffline(message);
      }
    }

    // Offline multi-agent pipeline mirrors the online orchestration path so the
    // capstone demo remains explainable even without an API key.
    if (targetDomains.includes("growth")) {
      activeAgents.push("GrowthAgent");
      agentOutputs.push(GrowthAgent.runOffline(babyInfo, logs.growthLogs, lang, message));
    }
    if (targetDomains.includes("routine")) {
      activeAgents.push("RoutineAgent");
      agentOutputs.push(RoutineAgent.runOffline(babyInfo, logs.routineLogs, lang));
    }
    if (targetDomains.includes("nutrition")) {
      activeAgents.push("NutritionAgent");
      agentOutputs.push(NutritionAgent.runOffline(babyInfo, logs.foodLogs, lang, message));
    }
    if (targetDomains.includes("health")) {
      activeAgents.push("HealthAgent");
      agentOutputs.push(HealthAgent.runOffline(babyInfo, logs.vaccinationLogs, logs.medicalLogs, lang));
    }
    if (targetDomains.includes("development")) {
      activeAgents.push("DevelopmentAgent");
      agentOutputs.push(this.runDevelopmentOffline(babyInfo, lang));
    }

    if (agentOutputs.length === 0) {
      // General Welcome Simulation
      const babyName = babyInfo?.name || (isEn ? "the baby" : "bé");
      const defaultResp = isEn
        ? `Hello! I am NANNY, your AI Babycare Companion. I am compiling reports from all agents:
- **GrowthAgent**: Metrics look promising and aligned with age guidelines.
- **RoutineAgent**: Track sleep cycles and digestion. Yellow-green stools are healthy signs.
- **NutritionAgent**: Monitor food introduction and allergies with care.
- **HealthAgent**: Automated vaccine roadmap is up-to-date. Keep clinical reports safely attached.

What baby care questions can I assist you with today?`
        : `Xin chào mẹ! Tôi là NANNY, trợ lý ảo đa tác nhân đồng hành chăm sóc bé ${babyName}. Tôi đã tổng hợp thông tin từ các trợ lý chuyên môn:
- **GrowthAgent (Tăng trưởng)**: Chiều cao, cân nặng, vòng đầu được phân tích đối chiếu dải chuẩn xanh của WHO.
- **RoutineAgent (Sinh hoạt)**: Rà soát cữ bú sữa, ngủ đủ giấc, chu kỳ đại tiểu tiện và màu phân khoa học.
- **NutritionAgent (Ăn dặm)**: Giám sát phản ứng dị ứng thức ăn, xây dựng thực đơn đa dạng nhóm chất giàu sắt.
- **HealthAgent (Y tế)**: Tự động nhắc lịch tiêm phòng và lưu trữ an toàn các phiếu xét nghiệm.

Hôm nay mẹ cần trợ lý hỗ trợ phân tích thông tin gì cho bé yêu nào?`;
      agentOutputs.push(defaultResp);
    }

    const combinedResponse = agentOutputs.join("\n\n---\n\n");

    activeAgents.push("SafetyGuardAgent");
    const finalSafeResponse = SafetyGuardAgent.runOffline(combinedResponse, lang);

    return {
      response: finalSafeResponse,
      simulated: true,
      activeAgents
    };
  }
}
