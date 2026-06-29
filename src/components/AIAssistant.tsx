import React, { useState, useEffect } from 'react';
import { BabyInfo, GrowthLog, RoutineLog, FoodLog, VaccinationLog, MedicalLog } from '../types';
import { translations, Language } from '../lib/i18n';
import { Sparkles, Send, Brain, Check, Loader2, ShieldAlert, FileText, Activity, TrendingUp, Coffee, Heart, HelpCircle } from 'lucide-react';

interface AIAssistantProps {
  lang: Language;
  babyInfo: BabyInfo | null;
  growthLogs: GrowthLog[];
  routineLogs: RoutineLog[];
  foodLogs: FoodLog[];
  vaccinationLogs: VaccinationLog[];
  medicalLogs: MedicalLog[];
  onAddGrowthLog: (log: Omit<GrowthLog, 'id'>) => void;
  onAddRoutineLog: (log: Omit<RoutineLog, 'id'>) => void;
  onAddFoodLog: (log: Omit<FoodLog, 'id'>) => void;
  onAddVaccinationLog: (log: Omit<VaccinationLog, 'id'>) => void;
  onAddMedicalLog: (log: Omit<MedicalLog, 'id'>) => void;
  context?: 'overview' | 'growth' | 'routine' | 'nutrition' | 'health';
}

interface Message {
  sender: 'user' | 'ai';
  content: string;
}

export default function AIAssistant({
  lang,
  babyInfo,
  growthLogs,
  routineLogs,
  foodLogs,
  vaccinationLogs,
  medicalLogs,
  onAddGrowthLog,
  onAddRoutineLog,
  onAddFoodLog,
  onAddVaccinationLog,
  onAddMedicalLog,
  context = 'overview'
}: AIAssistantProps) {
  const t = translations[lang];
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingChat, setLoadingChat] = useState(false);
  const [quickLogInput, setQuickLogInput] = useState('');
  const [loadingQuickLog, setLoadingQuickLog] = useState(false);
  const [quickLogSuccessMsg, setQuickLogSuccessMsg] = useState('');
  const [activeAgent, setActiveAgent] = useState<'orchestrator' | 'growth' | 'routine' | 'nutrition' | 'health'>('orchestrator');
  const [currentAgentTrace, setCurrentAgentTrace] = useState<string[]>([]);
  const [aiConsentGranted, setAiConsentGranted] = useState(false);

  // Initialize and sync agent state to the current context
  useEffect(() => {
    if (context === 'growth') setActiveAgent('growth');
    else if (context === 'routine') setActiveAgent('routine');
    else if (context === 'nutrition') setActiveAgent('nutrition');
    else if (context === 'health') setActiveAgent('health');
    else setActiveAgent('orchestrator');
  }, [context]);

  // Set default contextual introductory message
  useEffect(() => {
    let intro = '';
    const babyName = babyInfo?.name || (lang === 'en' ? 'the baby' : 'bé');
    if (context === 'nutrition') {
      intro = lang === 'en' 
        ? `🥑 **AI Weaning & Allergy Assistant**: Hi! Let's explore nutritious weaning recipes for ${babyName}. Tell me what your child ate, or ask me to check if a specific food (like shrimp, eggs, or wheat) could cause allergic reactions.`
        : `🥑 **Trợ lý Ăn Dặm & Dị Ứng AI**: Xin chào mẹ! Tôi sẽ đồng hành cùng mẹ lên thực đơn ăn dặm giàu sắt và theo dõi dị ứng cho bé ${babyName}. Mẹ có thể hỏi tôi về các nguyên liệu dễ dị ứng, cách rây nấu, hoặc ghi chép bữa ăn qua khung bên phải nhé!`;
    } else if (context === 'routine') {
      intro = lang === 'en'
        ? `🕒 **AI Routine & EASY Companion**: Hi! I'm here to analyze ${babyName}'s daily sleep cycles, milk feeds, and diaper logs to help build a healthy, stable EASY routine.`
        : `🕒 **Trợ lý Sinh Hoạt & EASY AI**: Xin chào mẹ! Tôi sẽ giúp mẹ rà soát chu kỳ giấc ngủ, cữ sữa bú và chất lượng bỉm của bé ${babyName} để tối ưu hóa nếp sinh hoạt Easy khoa học.`;
    } else if (context === 'growth') {
      intro = lang === 'en'
        ? `📈 **AI Growth & Percentile Advisor**: Hello! I analyze ${babyName}'s weight, height, and head circumference developments compared with standard WHO growth charts.`
        : `📈 **Trợ lý Phát Triển & WHO AI**: Xin chào mẹ! Tôi sẽ hỗ trợ phân tích đường cong cân nặng, chiều cao và vòng đầu của bé ${babyName} so với dải chuẩn xanh của WHO để mẹ yên tâm nhất.`;
    } else if (context === 'health') {
      intro = lang === 'en'
        ? `🩺 **AI Pediatric Health Guide**: Hello! I'm ready to answer questions about immunization schedules, fever care tips after shots, and help keep vaccine logs updated.`
        : `🩺 **Trợ lý Y Tế & Tiêm Chủng AI**: Xin chào mẹ! Tôi có thể giải đáp nhanh các thắc mắc về lịch tiêm chủng, tư vấn hạ sốt sau tiêm an toàn và tra cứu các biểu hiện sức khỏe của bé ${babyName}.`;
    } else {
      intro = t.offlineDisclaimer + "\n\n" + t.cautiousDisclaimer;
    }
    setMessages([{ sender: 'ai', content: intro }]);
  }, [context, babyInfo, lang]);

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    if (!aiConsentGranted) {
      setMessages(prev => [...prev, {
        sender: 'ai',
        content: lang === 'en'
          ? "Please allow AI analysis first. Your baby data stays local until you explicitly grant permission for the current analysis."
          : "Mẹ hãy bấm “Cho phép AI phân tích dữ liệu hiện tại” trước nhé. Dữ liệu của bé được ưu tiên lưu cục bộ và chỉ được phân tích khi mẹ chủ động cho phép."
      }]);
      return;
    }

    const userMsg = chatInput;
    setChatInput('');
    setMessages(prev => [...prev, { sender: 'user', content: userMsg }]);
    setLoadingChat(true);

    await queryAPI(userMsg);
  };

  const handleSelectQuery = async (queryText: string) => {
    if (!aiConsentGranted) {
      setMessages(prev => [...prev, {
        sender: 'ai',
        content: lang === 'en'
          ? "Please allow AI analysis first before asking the agents to read the current logs."
          : "Mẹ cần cho phép AI phân tích trước khi các tác nhân đọc nhật ký hiện tại của bé."
      }]);
      return;
    }
    setMessages(prev => [...prev, { sender: 'user', content: queryText }]);
    setLoadingChat(true);
    await queryAPI(queryText);
  };

  const queryAPI = async (userMsg: string) => {
    const savedCheckedMilestones = localStorage.getItem('care_checked_milestones');
    const savedCustomMilestones = localStorage.getItem('care_custom_milestones');

    const logsContext = {
      growthLogs,
      routineLogs,
      foodLogs,
      vaccinationLogs,
      medicalLogs,
      checkedMilestones: savedCheckedMilestones ? JSON.parse(savedCheckedMilestones) : [],
      customMilestones: savedCustomMilestones ? JSON.parse(savedCustomMilestones) : []
    };

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: userMsg }],
          babyInfo,
          logs: logsContext,
          language: lang
        })
      });

      const data = await response.json();
      setMessages(prev => [...prev, { sender: 'ai', content: data.response }]);
      if (data.activeAgents) {
        setCurrentAgentTrace(data.activeAgents);
      }
    } catch {
      setMessages(prev => [...prev, { sender: 'ai', content: lang === 'en' ? "Error connecting to AI server." : "Lỗi kết nối đến máy chủ AI." }]);
    } finally {
      setLoadingChat(false);
    }
  };

  const handleQuickLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickLogInput.trim()) return;
    if (!aiConsentGranted) {
      setQuickLogSuccessMsg(lang === 'en'
        ? "Please allow AI analysis before using AI Quick Log."
        : "Mẹ hãy cho phép AI phân tích trước khi dùng AI Quick Log.");
      setTimeout(() => setQuickLogSuccessMsg(''), 4000);
      return;
    }

    setLoadingQuickLog(true);
    setQuickLogSuccessMsg('');

    try {
      const response = await fetch('/api/quick-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: quickLogInput,
          babyInfo,
          language: lang
        })
      });

      const data = await response.json();
      if (data && data.type && data.log) {
        const type = data.type;
        const logData = data.log;
        
        // Remove simulated/temp ID to let callback append correctly
        const { id, ...cleanLog } = logData;

        if (type === 'diaper' || type === 'sleep' || type === 'feed_milk' || type === 'feed_solid') {
          onAddRoutineLog({
            ...cleanLog,
            type: type === 'solid_food' ? 'feed_solid' : type
          });
        } else if (type === 'solid_food') {
          onAddFoodLog(cleanLog);
        } else if (type === 'growth') {
          onAddGrowthLog(cleanLog);
        } else if (type === 'vaccination') {
          onAddVaccinationLog(cleanLog);
        } else if (type === 'medical') {
          onAddMedicalLog(cleanLog);
        }

        setQuickLogInput('');
        const typeLabel = type === 'diaper' ? t.diaper : type === 'solid_food' ? t.feedSolid : type === 'sleep' ? t.sleep : type === 'feed_milk' ? t.feedMilk : type;
        setQuickLogSuccessMsg(t.quickLogSuccess + ` (${typeLabel})`);
        setTimeout(() => setQuickLogSuccessMsg(''), 4000);
      }
    } catch {
      setQuickLogSuccessMsg(lang === 'en' ? 'Could not save this quick log. Please try again.' : 'Chưa thể lưu ghi chép nhanh. Mẹ thử lại nhé.');
      setTimeout(() => setQuickLogSuccessMsg(''), 4000);
    } finally {
      setLoadingQuickLog(false);
    }
  };

  // Provide contextual query chips
  const getContextChips = () => {
    if (context === 'nutrition') {
      return lang === 'en'
        ? [
            "Give me a weaning recipe for an 8-month-old",
            "How to test egg yolk for allergies?",
            "Evaluate our weaning meals variety today",
            "When can babies eat yogurt?"
          ]
        : [
            "Gợi ý công thức nấu cháo rây cho bé 7 tháng",
            "Cách ăn thử trứng gà để rà soát dị ứng",
            "Thực đơn ăn dặm hôm nay đã đủ dinh dưỡng chưa?",
            "Bé khi nào bắt đầu ăn được phô mai, sữa chua?"
          ];
    }
    if (context === 'routine') {
      return lang === 'en'
        ? [
            "EASY schedule guidelines for 6 months old",
            "Why is my baby waking up so early?",
            "How long should a day nap be?",
            "Check today's sleeping cycles"
          ]
        : [
            "Gợi ý lịch EASY hoàn hảo cho bé 6 tháng tuổi",
            "Tại sao bé hay quấy khóc, tỉnh giấc nửa đêm?",
            "Thời lượng ngủ ngày tối đa nên là bao nhiêu?",
            "Nhận xét về nếp ngủ hôm nay của bé"
          ];
    }
    if (context === 'growth') {
      return lang === 'en'
        ? [
            "Is my baby's weight optimal according to WHO?",
            "What physical milestones to expect at this age?",
            "Explain head circumference percentile meaning",
            "How to improve baby height development?"
          ]
        : [
            "Cân nặng hiện tại của con có đạt chuẩn WHO không?",
            "Bé tháng tuổi này nên biết lẫy, bò hay tự ngồi?",
            "Giải thích ý nghĩa dải chuẩn biểu đồ vòng đầu",
            "Cách tối ưu chiều cao và bổ sung vitamin D3"
          ];
    }
    if (context === 'health') {
      return lang === 'en'
        ? [
            "When is the next vaccine due?",
            "How to soothe post-vaccination fever at home?",
            "List standard vaccines for a 6-month-old",
            "What symptoms require immediate pediatric clinic?"
          ]
        : [
            "Bé chuẩn bị đến lịch tiêm những mũi vắc xin nào?",
            "Mẹo hạ sốt sau khi tiêm chủng an toàn tại nhà",
            "Bé 6 tháng tuổi cần tiêm vắc xin gì quan trọng?",
            "Dấu hiệu sức khỏe nào cần đưa đi khám ngay?"
          ];
    }
    return lang === 'en'
      ? ["Give me a general babycare advice", "Analyze today's routine health summary"]
      : ["Đánh giá tổng quan sức khỏe bé ngày hôm nay", "Phân tích nếp sinh hoạt Easy & Ăn dặm"];
  };

  const chips = getContextChips();

  const getAgentChipStyle = (name: string) => {
    if (name.includes('Orchestrator')) return 'bg-slate-100 text-slate-700 border-slate-200';
    if (name.includes('Nutrition')) return 'bg-pink-50 text-pink-700 border-pink-200';
    if (name.includes('Routine')) return 'bg-sky-50 text-sky-700 border-sky-200';
    if (name.includes('Growth')) return 'bg-violet-50 text-violet-700 border-violet-200';
    if (name.includes('Health')) return 'bg-rose-50 text-rose-700 border-rose-200';
    if (name.includes('SafetyGuard')) return 'bg-amber-50 text-amber-700 border-amber-200';
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  const getQuickLogPlaceholder = () => {
    if (context === 'nutrition') {
      return lang === 'en'
        ? "e.g., 'Baby tried 80g chicken sweet potato porridge, loved it' or 'Tried shrimp mash, slight red spots on chin'..."
        : "Mẹ viết nhanh: 'Bé ăn dặm cháo bơ sữa mẹ, ăn hết sạch rất thích' hoặc 'Ăn thử bột cá hồi rây thấy quanh miệng hơi nổi mẩn đỏ'...";
    }
    if (context === 'routine') {
      return lang === 'en'
        ? "e.g., 'Baby slept from 12pm to 2:15pm' or 'Baby drank 180ml breastmilk'..."
        : "Mẹ viết nhanh: 'Bé bú bình 150ml sữa lúc 9h sáng' hoặc 'Bé ngủ ngon giấc trưa từ 12h đến 14h dậy ị phân vàng sệt'...";
    }
    if (context === 'growth') {
      return lang === 'en'
        ? "e.g., 'Cân nặng bé hôm nay là 8.6kg, chiều cao 70.5cm'..."
        : "Mẹ viết nhanh: 'Cân nặng bé hôm nay là 8.5kg, cao 72cm đo lúc vừa ngủ dậy'...";
    }
    if (context === 'health') {
      return lang === 'en'
        ? "e.g., 'Baby took 6-in-1 vaccine today, slight fever 37.8C'..."
        : "Mẹ viết nhanh: 'Hôm nay bé tiêm phế cầu về sưng nhẹ bắp đùi, không bị sốt'...";
    }
    return lang === 'en'
      ? "e.g., 'Baby pooped yellow paste' or 'Drank 120ml milk'..."
      : "Ví dụ: 'Bé bú 120ml sữa lúc 10h', 'Bé đi ị phân vàng dẻo bỉm sạch', 'Bé ngủ dậy ngoan'...";
  };

  const getContextTitle = () => {
    if (context === 'nutrition') return lang === 'en' ? "AI Solid Nutrition Expert" : "Trợ lý Trí Tuệ Nhân Tạo AI Dinh Dưỡng & Dị Ứng";
    if (context === 'routine') return lang === 'en' ? "AI EASY Routine Companion" : "Trợ lý Trí Tuệ Nhân Tạo AI Sinh Hoạt & EASY";
    if (context === 'growth') return lang === 'en' ? "AI WHO Growth Analyst" : "Trợ lý Trí Tuệ Nhân Tạo AI Tăng Trưởng WHO";
    if (context === 'health') return lang === 'en' ? "AI Pediatric Care Advisor" : "Trợ lý Trí Tuệ Nhân Tạo AI Y Tế & Tiêm Chủng";
    return lang === 'en' ? "AI Pediatric Assistant" : "Trợ lý Y Khoa & Chăm Sóc Trẻ AI";
  };

  return (
    <div className="space-y-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-6" id={`ai-assistant-inline-${context}`}>
      <div className="flex items-center gap-3.5">
        <div className="p-3 bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl shrink-0 shadow-2xs">
          <Brain className="w-5 h-5 text-rose-400" />
        </div>
        <div>
          <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider font-serif flex items-center gap-1.5">
            🪄 {getContextTitle()} <Sparkles className="w-3.5 h-3.5 text-rose-400" />
          </h3>
          <p className="text-[10px] text-slate-500 font-semibold mt-0.5">
            {lang === 'en' ? "Ask medical-grade questions or dictate logs in natural language — our AI handles it instantly" : "Hỏi đáp Nhi khoa hoặc viết nhật ký tự nhiên — Trí tuệ nhân tạo tự động rà soát an toàn và ghi chép"}
          </p>
        </div>
      </div>

      <div className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
        aiConsentGranted ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-50 border-slate-200'
      }`}>
        <div className="flex items-start gap-2.5">
          <ShieldAlert className={`w-4 h-4 shrink-0 mt-0.5 ${aiConsentGranted ? 'text-emerald-600' : 'text-slate-500'}`} />
          <div>
            <p className="text-xs font-bold text-slate-800">
              {lang === 'en' ? 'Local-first privacy control' : 'Quyền riêng tư ưu tiên lưu cục bộ'}
            </p>
            <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
              {aiConsentGranted
                ? (lang === 'en'
                  ? 'AI agents can analyze the current visible data in this session.'
                  : 'AI được phép phân tích dữ liệu hiện tại trong phiên này.')
                : (lang === 'en'
                  ? 'Baby data stays local first. Click allow before agents analyze current logs.'
                  : 'Dữ liệu của bé được lưu cục bộ trước. Mẹ bấm cho phép trước khi các tác nhân phân tích nhật ký hiện tại.')}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAiConsentGranted(true)}
          disabled={aiConsentGranted}
          className="px-4 py-2 rounded-full bg-slate-900 text-white text-[11px] font-bold disabled:bg-emerald-600 disabled:cursor-default transition-all"
        >
          {aiConsentGranted
            ? (lang === 'en' ? 'AI analysis allowed' : 'Đã cho phép AI phân tích')
            : (lang === 'en' ? 'Allow AI to analyze current data' : 'Cho phép AI phân tích dữ liệu hiện tại')}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Real-time Conversational Expert Chat (7-cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[380px]">
          <div className="px-4 py-2.5 border-b border-slate-200 bg-gradient-to-r from-pink-200 to-rose-200 flex justify-between items-center text-[10px] font-bold text-slate-700 tracking-wide font-mono shrink-0">
            <span>💬 {lang === 'en' ? "EXPERT DIALOGUE" : "HỘI THOẠI CHUYÊN GIA AI"}</span>
            <span className="text-[9px] bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-mono font-bold">Gemini 3.5 🪄</span>
          </div>

          {currentAgentTrace && currentAgentTrace.length > 0 && (
            <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto text-[10px] text-slate-500 font-mono scrollbar-none shrink-0">
              <span className="font-extrabold text-slate-700 shrink-0">🤖 {lang === 'en' ? "AI Agent Activity:" : "Tiến trình Tác nhân:"}</span>
              <div className="flex items-center gap-1">
                {currentAgentTrace.map((agentName, aIdx) => (
                  <React.Fragment key={agentName}>
                    {aIdx > 0 && <span className="text-slate-400 font-bold mx-0.5">→</span>}
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[9px] border ${getAgentChipStyle(agentName)}`}>
                      {agentName}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          <div className="p-4 flex-1 overflow-y-auto space-y-3.5 text-[11.5px] leading-relaxed">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] p-3 px-4 rounded-2xl whitespace-pre-wrap shadow-2xs ${
                  m.sender === 'user'
                    ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white font-semibold rounded-tr-none'
                    : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-none'
                }`}>
                  {m.content}
                </div>
              </div>
            ))}
            {loadingChat && (
              <div className="flex justify-start">
                <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl rounded-tl-none flex items-center gap-2 text-slate-500 text-[11px] font-semibold">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-400" />
                  <span>{lang === 'en' ? "Consulting medical agents..." : "Trợ lý AI đang rà soát dữ liệu lâm sàng..."}</span>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSendChat} className="p-2.5 border-t border-slate-200 flex gap-1.5 shrink-0">
            <input
              type="text"
              required
              placeholder={lang === 'en' ? "Ask anything about this tab..." : "Mẹ hỏi thêm gì về phần này..."}
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              className="flex-1 px-3.5 py-2 text-xs rounded-full border border-slate-200 focus:outline-none focus:border-slate-400 bg-white text-slate-800 placeholder-slate-400"
            />
            <button
              type="submit"
              disabled={loadingChat}
              className="p-2 px-4 bg-gradient-to-r from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400 text-white rounded-full text-xs font-bold transition-all flex items-center gap-1 disabled:opacity-50 shadow-2xs cursor-pointer"
            >
              <Send className="w-3 h-3" />
            </button>
          </form>
        </div>

        {/* Natural Language Quick-Log (5-cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col justify-between h-[380px]">
          <div className="space-y-3.5 flex-1">
            <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2.5 shrink-0">
              <Sparkles className="w-4 h-4 text-rose-400 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-700 tracking-wide font-mono uppercase">{lang === 'en' ? "AI NATURAL DIARY LOG" : "AI TỰ ĐỘNG GHI SỔ MẸ"}</span>
            </div>

            <form onSubmit={handleQuickLog} className="space-y-3">
              <textarea
                required
                rows={3}
                placeholder={getQuickLogPlaceholder()}
                value={quickLogInput}
                onChange={(e) => setQuickLogInput(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-slate-400 text-slate-800 placeholder-slate-400 resize-none leading-relaxed"
              />

              {quickLogSuccessMsg && (
                <div className="p-2.5 text-[10.5px] bg-emerald-50 text-emerald-800 rounded-xl border border-emerald-100 flex items-center gap-1.5 font-semibold animate-pulse">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>{quickLogSuccessMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loadingQuickLog}
                className="w-full py-2.5 bg-gradient-to-r from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400 text-white rounded-full text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 active:translate-y-0.5 cursor-pointer disabled:opacity-50"
              >
                {loadingQuickLog ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-white animate-spin" style={{ animationDuration: '6s' }} />
                )}
                <span>{lang === 'en' ? "AI Quick Extract" : "AI Ghi Chép Thần Tốc"}</span>
              </button>
            </form>

            {/* Suggesstion questions chips */}
            <div className="space-y-1.5">
              <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">{lang === 'en' ? "TAP TO ASK QUICK QUESTIONS:" : "CHỌN CÂU HỎI NHANH:"}</span>
              <div className="flex flex-col gap-1 max-h-[140px] overflow-y-auto pr-0.5">
                {chips.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectQuery(chip)}
                    disabled={loadingChat}
                    className="text-left px-3 py-2 text-[10.5px] text-slate-600 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all font-semibold truncate cursor-pointer"
                  >
                    ✨ {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
