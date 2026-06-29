import React, { useState, useEffect } from 'react';
import { BabyInfo, GrowthLog, RoutineLog, FoodLog, VaccinationLog, MedicalLog } from './types';
import BabyProfile from './components/BabyProfile';
import GrowthChart from './components/GrowthChart';
import RoutineTracker from './components/RoutineTracker';
import NutritionTracker from './components/NutritionTracker';
import HealthTracker from './components/HealthTracker';
import DevelopmentMilestones from './components/DevelopmentMilestones';
import AIAssistant from './components/AIAssistant';
import DataBackup from './components/DataBackup';
import { calculateAgeInMonths, WHO_NUTRITION_RECOMMENDATIONS } from './data/whoStandards';
import { translations, Language } from './lib/i18n';
import { Heart, Activity, TrendingUp, CalendarDays, Apple, Settings, ShieldAlert, Sparkles, Moon, Coffee, Cake, Info, Syringe, Globe, Brain, X, Award } from 'lucide-react';

// Generates correct birthDate for starter demo (exactly 9 months ago)
const getStarterBirthDate = () => {
  const d = new Date();
  d.setMonth(d.getMonth() - 9);
  return d.toISOString().split('T')[0];
};

// Starter Demo Data
const STARTER_BABY: BabyInfo = {
  name: 'Đậu Đậu 👶',
  birthDate: getStarterBirthDate(),
  gender: 'girl',
  birthWeight: 3.1,
  birthHeight: 49.5
};

const STARTER_GROWTH: GrowthLog[] = [
  { id: 'g0', date: getStarterBirthDate(), ageInMonths: 0, weight: 3.1, height: 49.5, headCircumferenceCm: 33.5 },
  { id: 'g1', date: (() => { const d = new Date(getStarterBirthDate()); d.setMonth(d.getMonth() + 2); return d.toISOString().split('T')[0]; })(), ageInMonths: 2, weight: 5.0, height: 56.8, headCircumferenceCm: 37.2 },
  { id: 'g2', date: (() => { const d = new Date(getStarterBirthDate()); d.setMonth(d.getMonth() + 4); return d.toISOString().split('T')[0]; })(), ageInMonths: 4, weight: 6.3, height: 61.8, headCircumferenceCm: 39.8 },
  { id: 'g3', date: (() => { const d = new Date(getStarterBirthDate()); d.setMonth(d.getMonth() + 6); return d.toISOString().split('T')[0]; })(), ageInMonths: 6, weight: 7.2, height: 65.5, headCircumferenceCm: 41.5 },
  { id: 'g4', date: (() => { const d = new Date(getStarterBirthDate()); d.setMonth(d.getMonth() + 8); return d.toISOString().split('T')[0]; })(), ageInMonths: 8, weight: 7.8, height: 68.9, headCircumferenceCm: 43.1 }
];

const todayStr = new Date().toISOString().split('T')[0];

const STARTER_ROUTINES: RoutineLog[] = [
  { id: 'r1', date: todayStr, time: '07:30', type: 'feed_milk', amount: 180, notes: 'Bé bú ngon miệng sạch bình, tinh thần vui vẻ.' },
  { id: 'r2', date: todayStr, time: '09:00', type: 'sleep', duration: 90, notes: 'Giấc ngủ sáng êm ái xoa dịu tinh thần.' },
  { id: 'r3', date: todayStr, time: '11:30', type: 'feed_solid', notes: 'Bé ăn hết chén cháo mọc mầm trứng yến mạch nấu tôm' },
  { id: 'r4', date: todayStr, time: '13:30', type: 'feed_milk', amount: 150, notes: 'Bú dặm phụ trước giờ ngủ trưa.' },
  { id: 'r5', date: todayStr, time: '14:00', type: 'sleep', duration: 60, notes: 'Ngủ trưa yên tĩnh.' },
  { id: 'r6', date: todayStr, time: '18:00', type: 'feed_solid', notes: 'Bé ăn súp bí đỏ phô mai béo thơm.' }
];

const STARTER_FOODS: FoodLog[] = [
  { id: 'f1', date: todayStr, mealName: 'Cháo tôm mọc mầm yến mạch', amountEaten: '1 chén (100ml)', calories: 85, protein: 4.8, fat: 2.1, carbs: 12.0, notes: 'Bột ăn dặm mặn tự nấu', foodGroup: 'protein', reaction: 'like' },
  { id: 'f2', date: todayStr, mealName: 'Súp bí đỏ phô mai béo thơm', amountEaten: '1/2 chén (50ml)', calories: 65, protein: 1.5, fat: 3.5, carbs: 7.8, notes: 'Mới làm chiều nay', foodGroup: 'veggie', reaction: 'normal' }
];

const STARTER_VACCINATIONS: VaccinationLog[] = [
  {
    id: 'v1',
    date: (() => { const d = new Date(getStarterBirthDate()); d.setMonth(d.getMonth() + 2); return d.toISOString().split('T')[0]; })(),
    dose: 'Mũi 1',
    vaccineName: 'Vắc-xin 6 trong 1 (Infanrix Hexa)',
    fever: 'mild',
    duration: '1 ngày',
    anaphylaxis: false,
    nextDoseDate: (() => { const d = new Date(getStarterBirthDate()); d.setMonth(d.getMonth() + 3); return d.toISOString().split('T')[0]; })(),
    notes: 'Bé hơi ấm đầu nhẹ khoảng 38 độ C vào chiều tối, chườm ấm bẹn nách là đỡ hẳn.'
  },
  {
    id: 'v2',
    date: (() => { const d = new Date(getStarterBirthDate()); d.setMonth(d.getMonth() + 3); return d.toISOString().split('T')[0]; })(),
    dose: 'Mũi 1',
    vaccineName: 'Phế cầu khuẩn (Synflorix)',
    fever: 'none',
    duration: 'Không',
    anaphylaxis: false,
    nextDoseDate: (() => { const d = new Date(getStarterBirthDate()); d.setMonth(d.getMonth() + 5); return d.toISOString().split('T')[0]; })(),
    notes: 'Không sốt, sưng nhẹ tại vết tiêm tầm nửa ngày rồi hết đỏ.'
  }
];

const STARTER_MEDICAL_LOGS: MedicalLog[] = [
  {
    id: 'm1',
    date: (() => { const d = new Date(getStarterBirthDate()); d.setMonth(d.getMonth() + 6); return d.toISOString().split('T')[0]; })(),
    illnessCount: 1,
    diagnosis: 'Sốt mọc răng cửa dưới',
    medication: 'Uống hạ sốt Si-rô đút Hapacol 150mg khi sốt nhẹ trên 38.5 độ C, rơ lợi tưa bằng nước súc miệng sinh lý dịu mát.',
    notes: 'Bé quấy nhẹ khóc dắt 2 đêm đầu, ban ngày hay cắn gặm ti giả. Răng nhú lên thì tự hết nóng.',
    attachments: []
  }
];

type TabType = 'overview' | 'growth' | 'routine' | 'nutrition' | 'health' | 'milestones' | 'settings';

export default function App() {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('care_lang');
    return (saved === 'en' || saved === 'vi') ? saved : 'vi';
  });

  const t = translations[lang];

  const [babyInfo, setBabyInfo] = useState<BabyInfo | null>(null);
  const [growthLogs, setGrowthLogs] = useState<GrowthLog[]>([]);
  const [routineLogs, setRoutineLogs] = useState<RoutineLog[]>([]);
  const [foodLogs, setFoodLogs] = useState<FoodLog[]>([]);
  const [vaccinationLogs, setVaccinationLogs] = useState<VaccinationLog[]>([]);
  const [medicalLogs, setMedicalLogs] = useState<MedicalLog[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isFirstLoad, setIsFirstLoad] = useState(true);

  // Save language preference on change
  useEffect(() => {
    localStorage.setItem('care_lang', lang);
  }, [lang]);

  // Load from local storage on mount
  useEffect(() => {
    const savedBaby = localStorage.getItem('care_baby_info');
    const savedGrowth = localStorage.getItem('care_growth_logs');
    const savedRoutine = localStorage.getItem('care_routine_logs');
    const savedFood = localStorage.getItem('care_food_logs');
    const savedVaccination = localStorage.getItem('care_vaccination_logs');
    const savedMedical = localStorage.getItem('care_medical_logs');

    if (savedBaby) {
      setBabyInfo(JSON.parse(savedBaby));
      setGrowthLogs(savedGrowth ? JSON.parse(savedGrowth) : []);
      setRoutineLogs(savedRoutine ? JSON.parse(savedRoutine) : []);
      setFoodLogs(savedFood ? JSON.parse(savedFood) : []);
      setVaccinationLogs(savedVaccination ? JSON.parse(savedVaccination) : []);
      setMedicalLogs(savedMedical ? JSON.parse(savedMedical) : []);
    } else {
      // Empty local storage, load gorgeous starter dataset so they see a live template
      setBabyInfo(STARTER_BABY);
      setGrowthLogs(STARTER_GROWTH);
      setRoutineLogs(STARTER_ROUTINES);
      setFoodLogs(STARTER_FOODS);
      setVaccinationLogs(STARTER_VACCINATIONS);
      setMedicalLogs(STARTER_MEDICAL_LOGS);
      
      // Save it immediately so it works
      localStorage.setItem('care_baby_info', JSON.stringify(STARTER_BABY));
      localStorage.setItem('care_growth_logs', JSON.stringify(STARTER_GROWTH));
      localStorage.setItem('care_routine_logs', JSON.stringify(STARTER_ROUTINES));
      localStorage.setItem('care_food_logs', JSON.stringify(STARTER_FOODS));
      localStorage.setItem('care_vaccination_logs', JSON.stringify(STARTER_VACCINATIONS));
      localStorage.setItem('care_medical_logs', JSON.stringify(STARTER_MEDICAL_LOGS));
    }
    setIsFirstLoad(false);
  }, []);

  // Save to local storage on change (prevent during first load to avoid race writes)
  useEffect(() => {
    if (isFirstLoad) return;
    if (babyInfo) {
      localStorage.setItem('care_baby_info', JSON.stringify(babyInfo));
    } else {
      localStorage.removeItem('care_baby_info');
    }
  }, [babyInfo, isFirstLoad]);

  useEffect(() => {
    if (isFirstLoad) return;
    localStorage.setItem('care_growth_logs', JSON.stringify(growthLogs));
  }, [growthLogs, isFirstLoad]);

  useEffect(() => {
    if (isFirstLoad) return;
    localStorage.setItem('care_routine_logs', JSON.stringify(routineLogs));
  }, [routineLogs, isFirstLoad]);

  useEffect(() => {
    if (isFirstLoad) return;
    localStorage.setItem('care_food_logs', JSON.stringify(foodLogs));
  }, [foodLogs, isFirstLoad]);

  useEffect(() => {
    if (isFirstLoad) return;
    localStorage.setItem('care_vaccination_logs', JSON.stringify(vaccinationLogs));
  }, [vaccinationLogs, isFirstLoad]);

  useEffect(() => {
    if (isFirstLoad) return;
    localStorage.setItem('care_medical_logs', JSON.stringify(medicalLogs));
  }, [medicalLogs, isFirstLoad]);

  // Core callback triggers
  const handleSaveBaby = (info: BabyInfo) => {
    setBabyInfo(info);
  };

  const handleAddGrowth = (log: Omit<GrowthLog, 'id'>) => {
    const newLog: GrowthLog = {
      ...log,
      id: Math.random().toString(36).substr(2, 9)
    };
    setGrowthLogs(prev => [...prev, newLog]);
  };

  const handleDeleteGrowth = (id: string) => {
    setGrowthLogs(prev => prev.filter(log => log.id !== id));
  };

  const handleAddRoutine = (log: Omit<RoutineLog, 'id'>) => {
    const newLog: RoutineLog = {
      ...log,
      id: Math.random().toString(36).substr(2, 9)
    };
    setRoutineLogs(prev => [...prev, newLog]);
  };

  const handleDeleteRoutine = (id: string) => {
    setRoutineLogs(prev => prev.filter(log => log.id !== id));
  };

  const handleAddFood = (log: Omit<FoodLog, 'id'>) => {
    const newLog: FoodLog = {
      ...log,
      id: Math.random().toString(36).substr(2, 9)
    };
    setFoodLogs(prev => [...prev, newLog]);
  };

  const handleDeleteFood = (id: string) => {
    setFoodLogs(prev => prev.filter(log => log.id !== id));
  };

  const handleAddVaccination = (log: Omit<VaccinationLog, 'id'>) => {
    const newLog: VaccinationLog = {
      ...log,
      id: Math.random().toString(36).substr(2, 9)
    };
    setVaccinationLogs(prev => [...prev, newLog]);
  };

  const handleDeleteVaccination = (id: string) => {
    setVaccinationLogs(prev => prev.filter(log => log.id !== id));
  };

  const handleAddMedical = (log: Omit<MedicalLog, 'id'>) => {
    const newLog: MedicalLog = {
      ...log,
      id: Math.random().toString(36).substr(2, 9)
    };
    setMedicalLogs(prev => [...prev, newLog]);
  };

  const handleDeleteMedical = (id: string) => {
    setMedicalLogs(prev => prev.filter(log => log.id !== id));
  };

  const handleImportBackup = (data: {
    babyInfo: BabyInfo | null;
    growthLogs: GrowthLog[];
    routineLogs: RoutineLog[];
    foodLogs: FoodLog[];
    vaccinationLogs: VaccinationLog[];
    medicalLogs: MedicalLog[];
  }) => {
    setBabyInfo(data.babyInfo);
    setGrowthLogs(data.growthLogs);
    setRoutineLogs(data.routineLogs);
    setFoodLogs(data.foodLogs);
    setVaccinationLogs(data.vaccinationLogs || []);
    setMedicalLogs(data.medicalLogs || []);
  };

  const handleClearAll = () => {
    setBabyInfo(null);
    setGrowthLogs([]);
    setRoutineLogs([]);
    setFoodLogs([]);
    setVaccinationLogs([]);
    setMedicalLogs([]);
    [
      'care_baby_info',
      'care_growth_logs',
      'care_routine_logs',
      'care_food_logs',
      'care_vaccination_logs',
      'care_medical_logs',
      'care_tried_foods',
      'care_checked_milestones',
      'care_custom_milestones'
    ].forEach((key) => localStorage.removeItem(key));
  };

  // Compute stats for overview dashboard
  const monthsAge = babyInfo ? calculateAgeInMonths(babyInfo.birthDate, todayStr) : 0;
  const recommendedNutrition = WHO_NUTRITION_RECOMMENDATIONS[
    monthsAge <= 3 ? '0_3' : monthsAge <= 5 ? '4_5' : monthsAge <= 8 ? '6_8' : monthsAge <= 11 ? '9_11' : '12_plus'
  ];

  const todayRoutines = routineLogs.filter(r => r.date === todayStr);
  const totalSleepToday = todayRoutines.filter(r => r.type === 'sleep').reduce((sum, r) => sum + (r.duration || 0), 0);
  const totalMilkToday = todayRoutines.filter(r => r.type === 'feed_milk').reduce((sum, r) => sum + (r.amount || 0), 0);
  const totalSolidsToday = todayRoutines.filter(r => r.type === 'feed_solid').length;

  const todayFoods = foodLogs.filter(f => f.date === todayStr);
  const totalCalsToday = todayFoods.reduce((sum, f) => sum + f.calories, 0);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 pb-16 font-sans relative overflow-hidden selection:bg-rose-150">
      {/* Soft elegant background decorative subtle shapes */}
      <div className="absolute top-12 left-12 text-xl opacity-20 pointer-events-none select-none animate-bounce" style={{ animationDuration: '4s' }}>✨</div>
      <div className="absolute top-44 right-20 text-2xl opacity-15 pointer-events-none select-none animate-bounce" style={{ animationDuration: '6.5s' }}>🌸</div>
      <div className="absolute bottom-28 left-6 text-xl opacity-15 pointer-events-none select-none animate-pulse">☁️</div>
      <div className="absolute bottom-16 right-16 text-2xl opacity-20 pointer-events-none select-none animate-pulse" style={{ animationDuration: '3.5s' }}>🌙</div>
      <div className="absolute top-1/4 left-[4%] text-lg opacity-15 pointer-events-none select-none">⭐</div>
      <div className="absolute top-2/3 right-[4%] text-lg opacity-15 pointer-events-none select-none">💫</div>

      {/* Fairytale magical top accent line */}
      <div className="bg-gradient-to-r from-pink-300 to-rose-300 h-[4px] w-full" />

      {/* Main Container Shell */}
      <div className="max-w-4xl mx-auto px-6 py-10 relative z-10">
        {/* Page title and slogan block with EN/VI switcher */}
        <header className="flex flex-col md:flex-row md:items-start md:justify-between gap-6 mb-10 pb-6 border-b border-slate-250/50">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-extrabold text-slate-600 uppercase tracking-wider bg-slate-100 px-3 py-1 rounded-full border border-slate-200 shadow-xs">
                🧚‍♀️ {t.careTitle}
              </span>
              <span className="text-[10px] font-extrabold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100 font-mono shadow-xs">
                {t.whoLabel} 🏰
              </span>
            </div>
            <h1 className="text-4.5xl font-black font-serif tracking-tight text-slate-800 mt-3 flex items-center gap-2.5">
              {t.mainTitle} <Heart className="w-7 h-7 text-rose-400 fill-rose-100 stroke-[1.2] animate-pulse" />
            </h1>
            <p className="text-xs text-slate-500 font-bold mt-2 leading-relaxed italic">✨ {t.mainSubtitle}</p>
          </div>

          <div className="flex flex-col items-end gap-3.5">
            {/* Language Toggle Button */}
            <div className="flex bg-white p-0.5 rounded-full border border-slate-200 shadow-xs">
              <button
                onClick={() => setLang('vi')}
                className={`px-3 py-1 text-[10px] font-bold rounded-full flex items-center gap-1 transition-all cursor-pointer ${
                  lang === 'vi' ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>🇻🇳</span> <span>VI</span>
              </button>
              <button
                onClick={() => setLang('en')}
                className={`px-3 py-1 text-[10px] font-bold rounded-full flex items-center gap-1 transition-all cursor-pointer ${
                  lang === 'en' ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <span>🇺🇸</span> <span>EN</span>
              </button>
            </div>

            <div className="text-[11px] text-slate-500 leading-normal p-3.5 bg-white border border-slate-200 rounded-2xl max-w-sm shadow-xs font-semibold">
              <div className="flex gap-2 items-start">
                <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>📖 {t.privacyDis}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Tab Selection Navigation Bar */}
        <nav className="flex flex-wrap gap-1.5 mb-8 border-b border-slate-250/50 pb-4">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-extrabold tracking-tight transition-all cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white shadow-sm'
                : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-600'
            }`}
          >
            🏰 {t.tabOverview}
          </button>

          <button
            onClick={() => setActiveTab('growth')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-extrabold tracking-tight transition-all cursor-pointer ${
              activeTab === 'growth'
                ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white shadow-sm'
                : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-600'
            }`}
          >
            📈 {t.tabGrowth}
          </button>

          <button
            onClick={() => setActiveTab('routine')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-extrabold tracking-tight transition-all cursor-pointer ${
              activeTab === 'routine'
                ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white shadow-sm'
                : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-600'
            }`}
          >
            ☀️ {t.tabRoutine}
          </button>

          <button
            onClick={() => setActiveTab('nutrition')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-extrabold tracking-tight transition-all cursor-pointer ${
              activeTab === 'nutrition'
                ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white shadow-sm'
                : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-600'
            }`}
          >
            🍎 {t.tabNutrition}
          </button>

          <button
            onClick={() => setActiveTab('health')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-extrabold tracking-tight transition-all cursor-pointer ${
              activeTab === 'health'
                ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white shadow-sm'
                : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-600'
            }`}
          >
            🛡️ {t.tabHealth}
          </button>

          <button
            onClick={() => setActiveTab('milestones')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-extrabold tracking-tight transition-all cursor-pointer ${
              activeTab === 'milestones'
                ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white shadow-sm'
                : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-600'
            }`}
          >
            🏅 {t.tabMilestones}
          </button>

          {/* AI Tab button with premium fairytale gradient ring */}
          <button
            onClick={() => setIsAiOpen(true)}
            className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-extrabold tracking-tight transition-all cursor-pointer relative overflow-hidden ${
              isAiOpen
                ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white shadow-sm ring-2 ring-rose-100 scale-102'
                : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 shadow-xs'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 animate-pulse text-rose-400" style={{ color: isAiOpen ? '#fff' : '#fb7185' }} />
            <span>✨ {t.tabAI}</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-extrabold tracking-tight transition-all cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white shadow-sm'
                : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-600'
            }`}
          >
            ⚙️ {t.tabSettings}
          </button>
        </nav>

        {/* Dynamic Screen routing view */}
        <div className="space-y-8 tab-fade-in">
          {/* OVERVIEW DASHBOARD */}
          {activeTab === 'overview' && (
            <div className="space-y-8 tab-fade-in">
              {/* Baby Profile Card */}
              <BabyProfile babyInfo={babyInfo} onSave={handleSaveBaby} />

              {/* Today's aggregated overview statistics comparison banner */}
              {babyInfo && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="baby-dashboard-summary">
                  {/* Today's Sleep Hour summary */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start gap-4 hover:scale-102 transition-all duration-300">
                    <div className="p-3 bg-[#EEF2F6] text-slate-600 rounded-xl shrink-0 shadow-xs">
                      <Moon className="w-4 h-4 text-slate-600" />
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase font-mono">🌙 {t.sleepHoursToday}</span>
                      <h4 className="text-xl font-bold font-serif text-slate-800 mt-1">{parseFloat((totalSleepToday / 60).toFixed(1))} {lang === 'en' ? 'hrs' : 'giờ'}</h4>
                      <p className="text-[11px] text-slate-400 mt-1.5 font-medium">Chuẩn WHO: {recommendedNutrition.sleepHoursMin}h - {recommendedNutrition.sleepHoursMax}h</p>
                    </div>
                  </div>

                  {/* Today's Feed milk volume summary */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start gap-4 hover:scale-102 transition-all duration-300">
                    <div className="p-3 bg-[#EEF2F6] text-slate-600 rounded-xl shrink-0 shadow-xs">
                      <Coffee className="w-4 h-4 text-slate-600" />
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase font-mono">🥛 {t.milkToday}</span>
                      <h4 className="text-xl font-bold font-serif text-slate-800 mt-1">{totalMilkToday} ml</h4>
                      <p className="text-[11px] text-slate-400 mt-1.5 font-medium">Gợi ý chuẩn: {recommendedNutrition.milkVolumeMin}-{recommendedNutrition.milkVolumeMax}ml</p>
                    </div>
                  </div>

                  {/* Today's Solid Intake & Calories comparison summary */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-start gap-4 hover:scale-102 transition-all duration-300">
                    <div className="p-3 bg-[#EEF2F6] text-slate-600 rounded-xl shrink-0 shadow-xs">
                      <Cake className="w-4 h-4 text-slate-600" />
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold tracking-wider text-slate-500 uppercase font-mono">🥣 {t.solidsToday}</span>
                      <h4 className="text-xl font-bold font-serif text-slate-800 mt-1">{totalSolidsToday} {lang === 'en' ? 'feeds' : 'bữa'}</h4>
                      <p className="text-[11px] text-slate-400 mt-1.5 font-medium">Mục tiêu: {recommendedNutrition.solidsMeals} {lang === 'en' ? 'meals' : 'bữa'} ({totalCalsToday} kcal)</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Guidelines tips block */}
              {babyInfo && (
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-extrabold font-serif text-slate-850 flex items-center gap-2 uppercase tracking-wide">
                    👑 📖 {t.scienceTips} <Sparkles className="w-4 h-4 text-rose-300 animate-pulse" />
                  </h3>
                  <div className="mt-3.5 text-xs leading-relaxed text-slate-600 space-y-3 font-medium italic">
                    <p>✨ <span className="font-bold text-slate-700 not-italic">{lang === 'en' ? "Newborn 0 to 6 months" : "Trẻ sơ sinh từ 0 đến 6 tháng tuổi"}</span>: {lang === 'en' ? "should be fed exclusively on breastmilk or standard baby formulas for natural immunity boost." : "bú mẹ hoàn toàn bằng sữa mẹ hoặc sữa công thức phù hợp để đảm bảo đề kháng tự nhiên tốt nhất."}</p>
                    <p>✨ <span className="font-bold text-slate-700 not-italic">{lang === 'en' ? "The 6 months milestone" : "Cột mốc từ 6 tháng tuổi"}</span>: {lang === 'en' ? "marks solid foods introduction. Gradually feed from purees to solids without force-feeding." : "bắt đầu bước chân vào hành trình ăn dặm kỳ thú. Mẹ nên giới thiệu từ loãng đến đặc dần, đa dạng thực phẩm mà không ép bé ăn quá nhiều."}</p>
                    <p>✨ {lang === 'en' ? "Track daily metrics and contrast with WHO standard curves inside" : "Theo dõi các chỉ số phát triển cân đối và đối chiếu with dải chuẩn biểu đồ thần tiên trong mục"} <span className="underline font-bold text-rose-400 not-italic cursor-pointer hover:text-rose-500 transition-colors" onClick={() => setActiveTab('growth')}>{t.tabGrowth}</span>.</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* GROWTH LOGS & CHARTS */}
          {activeTab === 'growth' && (
            babyInfo ? (
              <div className="tab-fade-in">
                <GrowthChart
                  lang={lang}
                  babyInfo={babyInfo}
                  growthLogs={growthLogs}
                  onAddLog={handleAddGrowth}
                  onDeleteLog={handleDeleteGrowth}
                  routineLogs={routineLogs}
                  foodLogs={foodLogs}
                  vaccinationLogs={vaccinationLogs}
                  medicalLogs={medicalLogs}
                  onAddRoutineLog={handleAddRoutine}
                  onAddFoodLog={handleAddFood}
                  onAddVaccinationLog={handleAddVaccination}
                  onAddMedicalLog={handleAddMedical}
                />
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)] tab-fade-in">
                <ShieldAlert className="w-10 h-10 text-slate-400 mx-auto mb-4" />
                <p className="text-xs font-medium text-slate-700">{t.profileRequired}</p>
                <button
                  onClick={() => setActiveTab('overview')}
                  className="mt-4 px-5 py-2.5 bg-gradient-to-r from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 active:translate-y-0.5 cursor-pointer mx-auto"
                >
                  {t.tabOverview}
                </button>
              </div>
            )
          )}

          {/* ROUTINES TIMELINE TRACKER */}
          {activeTab === 'routine' && (
            babyInfo ? (
              <div className="tab-fade-in">
                <RoutineTracker
                  lang={lang}
                  babyInfo={babyInfo}
                  routineLogs={routineLogs}
                  onAddLog={handleAddRoutine}
                  onDeleteLog={handleDeleteRoutine}
                  growthLogs={growthLogs}
                  foodLogs={foodLogs}
                  vaccinationLogs={vaccinationLogs}
                  medicalLogs={medicalLogs}
                  onAddGrowthLog={handleAddGrowth}
                  onAddFoodLog={handleAddFood}
                  onAddVaccinationLog={handleAddVaccination}
                  onAddMedicalLog={handleAddMedical}
                />
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)] tab-fade-in">
                <ShieldAlert className="w-10 h-10 text-slate-400 mx-auto mb-4" />
                <p className="text-xs font-medium text-slate-700">{t.profileRequired}</p>
                <button
                  onClick={() => setActiveTab('overview')}
                  className="mt-4 px-5 py-2.5 bg-gradient-to-r from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 active:translate-y-0.5 cursor-pointer mx-auto"
                >
                  {t.tabOverview}
                </button>
              </div>
            )
          )}

          {/* NUTRITION & DISHES TRACKER */}
          {activeTab === 'nutrition' && (
            babyInfo ? (
              <div className="tab-fade-in">
                <NutritionTracker
                  lang={lang}
                  babyInfo={babyInfo}
                  foodLogs={foodLogs}
                  onAddLog={handleAddFood}
                  onDeleteLog={handleDeleteFood}
                  growthLogs={growthLogs}
                  routineLogs={routineLogs}
                  vaccinationLogs={vaccinationLogs}
                  medicalLogs={medicalLogs}
                  onAddGrowthLog={handleAddGrowth}
                  onAddRoutineLog={handleAddRoutine}
                  onAddVaccinationLog={handleAddVaccination}
                  onAddMedicalLog={handleAddMedical}
                />
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)] tab-fade-in">
                <ShieldAlert className="w-10 h-10 text-slate-400 mx-auto mb-4" />
                <p className="text-xs font-medium text-slate-700">{t.profileRequired}</p>
                <button
                  onClick={() => setActiveTab('overview')}
                  className="mt-4 px-5 py-2.5 bg-gradient-to-r from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 active:translate-y-0.5 cursor-pointer mx-auto"
                >
                  {t.tabOverview}
                </button>
              </div>
            )
          )}

          {/* HEALTH & VACCINATION TRACKER */}
          {activeTab === 'health' && (
            babyInfo ? (
              <div className="tab-fade-in">
                <HealthTracker
                  lang={lang}
                  vaccinationLogs={vaccinationLogs}
                  medicalLogs={medicalLogs}
                  onAddVaccination={handleAddVaccination}
                  onDeleteVaccination={handleDeleteVaccination}
                  onAddMedical={handleAddMedical}
                  onDeleteMedical={handleDeleteMedical}
                  babyBirthDate={babyInfo.birthDate}
                  babyInfo={babyInfo}
                  growthLogs={growthLogs}
                  routineLogs={routineLogs}
                  foodLogs={foodLogs}
                  onAddGrowthLog={handleAddGrowth}
                  onAddRoutineLog={handleAddRoutine}
                  onAddFoodLog={handleAddFood}
                />
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)] tab-fade-in">
                <ShieldAlert className="w-10 h-10 text-slate-400 mx-auto mb-4" />
                <p className="text-xs font-medium text-slate-700">{t.profileRequired}</p>
                <button
                  onClick={() => setActiveTab('overview')}
                  className="mt-4 px-5 py-2.5 bg-gradient-to-r from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 active:translate-y-0.5 cursor-pointer mx-auto"
                >
                  {t.tabOverview}
                </button>
              </div>
            )
          )}

          {/* DEVELOPMENTAL MILESTONES */}
          {activeTab === 'milestones' && (
            babyInfo ? (
              <div className="tab-fade-in">
                <DevelopmentMilestones
                  lang={lang}
                  babyInfo={babyInfo}
                  growthLogs={growthLogs}
                  routineLogs={routineLogs}
                  foodLogs={foodLogs}
                  vaccinationLogs={vaccinationLogs}
                  medicalLogs={medicalLogs}
                  onAddGrowthLog={handleAddGrowth}
                  onAddRoutineLog={handleAddRoutine}
                  onAddFoodLog={handleAddFood}
                  onAddVaccinationLog={handleAddVaccination}
                  onAddMedicalLog={handleAddMedical}
                />
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-10 text-center border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)] tab-fade-in">
                <ShieldAlert className="w-10 h-10 text-slate-400 mx-auto mb-4" />
                <p className="text-xs font-medium text-slate-700">{t.profileRequired}</p>
                <button
                  onClick={() => setActiveTab('overview')}
                  className="mt-4 px-5 py-2.5 bg-gradient-to-r from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 active:translate-y-0.5 cursor-pointer mx-auto"
                >
                  {t.tabOverview}
                </button>
              </div>
            )
          )}

          {/* BACKUP RESTORE SETTINGS */}
          {activeTab === 'settings' && (
            <div className="tab-fade-in">
              <DataBackup
                lang={lang}
                babyInfo={babyInfo}
                growthLogs={growthLogs}
                routineLogs={routineLogs}
                foodLogs={foodLogs}
                vaccinationLogs={vaccinationLogs}
                medicalLogs={medicalLogs}
                onImportData={handleImportBackup}
                onClearAll={handleClearAll}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
