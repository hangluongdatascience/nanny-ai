import React, { useState } from 'react';
import { BabyInfo, FoodLog, GrowthLog, RoutineLog, VaccinationLog, MedicalLog } from '../types';
import { WHO_NUTRITION_RECOMMENDATIONS, COMMONLY_USED_BABY_FOODS, calculateAgeInMonths, DefaultFoodItem } from '../data/whoStandards';
import { translations, Language } from '../lib/i18n';
import { Sparkles, Plus, Trash2, Apple, Info, Check, AlertCircle, ShoppingBag, Eye, HeartHandshake, ShieldAlert, AlertTriangle, CheckSquare, Square, Calendar, Award } from 'lucide-react';
import AIAssistant from './AIAssistant';

export interface FoodIntroductionItem {
  id: string;
  nameVi: string;
  nameEn: string;
  minAge: number;
  category: 'starch' | 'protein' | 'veggie' | 'dairy' | 'other';
  noteVi: string;
  noteEn: string;
  keywords: string[];
}

export const FOOD_INTRODUCTION_STEPS: FoodIntroductionItem[] = [
  { 
    id: 'rice', 
    nameVi: 'Cháo gạo tẻ, bột gạo', 
    nameEn: 'Rice porridge/flour', 
    minAge: 6, 
    category: 'starch', 
    noteVi: 'Nguyên liệu nền tảng dồi dào tinh bột dễ rây nhuyễn, dễ tiêu hóa nhất cho trẻ khi bắt đầu ăn dặm.', 
    noteEn: 'Fundamental and easiest ingredient to digest for weaning starters.',
    keywords: ['gạo', 'cháo trắng', 'bột gạo', 'cháo rây']
  },
  { 
    id: 'pork', 
    nameVi: 'Thịt heo nạc', 
    nameEn: 'Lean pork', 
    minAge: 6, 
    category: 'protein', 
    noteVi: 'Nguồn đạm lành tính, dồi dào chất sắt hữu cơ dễ hấp thu cho trẻ từ 6 tháng.', 
    noteEn: 'Hypoallergenic, iron-rich protein source starting from month 6.',
    keywords: ['heo', 'lợn']
  },
  { 
    id: 'chicken', 
    nameVi: 'Thịt gà', 
    nameEn: 'Chicken', 
    minAge: 6, 
    category: 'protein', 
    noteVi: 'Chứa nhiều đạm và dễ tiêu, nên rây mịn hoặc xay nhuyễn.', 
    noteEn: 'Easy to digest and high protein. Grind or strain finely.',
    keywords: ['gà', 'ức gà']
  },
  { 
    id: 'beef', 
    nameVi: 'Thịt bò nạc', 
    nameEn: 'Lean beef', 
    minAge: 6, 
    category: 'protein', 
    noteVi: 'Cực giàu sắt hữu cơ giúp phòng ngừa thiếu máu thiếu sắt ở giai đoạn ăn dặm.', 
    noteEn: 'Extremely rich in organic iron to prevent iron-deficiency anemia.',
    keywords: ['thịt bò', 'phi lê bò', 'bò nạc']
  },
  { 
    id: 'tofu', 
    nameVi: 'Đậu hũ non, đậu đỗ', 
    nameEn: 'Soft tofu, lentils/beans', 
    minAge: 7, 
    category: 'protein', 
    noteVi: 'Đạm thực vật nhẹ nhàng, giúp làm phong phú vị giác và bổ sung xơ chất.', 
    noteEn: 'Gentle plant-based protein to enrich flavor varieties.',
    keywords: ['đậu hũ', 'đậu phụ', 'đậu non', 'đậu đỗ']
  },
  { 
    id: 'shrimp', 
    nameVi: 'Tôm sông, cua đồng', 
    nameEn: 'Freshwater shrimp/crab', 
    minAge: 8, 
    category: 'protein', 
    noteVi: 'Hải sản nước ngọt giàu canxi và đạm tốt. Hãy bắt đầu với lượng nhỏ thử dị ứng.', 
    noteEn: 'Calcium-rich freshwater seafood. Begin with small test portions.',
    keywords: ['tôm sông', 'tôm đồng', 'cua đồng', 'cua sông', 'tôm rây', 'tôm sú']
  },
  { 
    id: 'yogurt', 
    nameVi: 'Sữa chua, phô mai dặm', 
    nameEn: 'Baby yogurt & cheese', 
    minAge: 8, 
    category: 'dairy', 
    noteVi: 'Hỗ trợ hệ vi sinh đường ruột và cung cấp canxi, chất béo tốt tăng cân.', 
    noteEn: 'Supports gut microbiome, provides calcium and healthy fats.',
    keywords: ['sữa chua', 'phô mai', 'váng sữa']
  },
  { 
    id: 'egg_white', 
    nameVi: 'Lòng trắng trứng gà', 
    nameEn: 'Egg white', 
    minAge: 9, 
    category: 'protein', 
    noteVi: 'Có tỷ lệ dị ứng (ovalbumin) cao hơn lòng đỏ, khuyên dùng khi bé đủ 9 tháng trở lên.', 
    noteEn: 'Higher allergen risk than yolk, recommended from 9 months+.',
    keywords: ['lòng trắng']
  },
  { 
    id: 'sea_fish', 
    nameVi: 'Cá biển (Cá hồi, cá thu)', 
    nameEn: 'Marine fish (Salmon, mackerel)', 
    minAge: 9, 
    category: 'protein', 
    noteVi: 'Chứa nhiều DHA/Omega-3 tốt cho não bộ, nhưng đạm cá biển dễ gây dị ứng hơn cá đồng.', 
    noteEn: 'High in DHA & Omega-3 for brain, but higher allergy risk than freshwater fish.',
    keywords: ['cá hồi', 'cá thu', 'cá ngừ', 'cá tuyết']
  },
  { 
    id: 'shellfish', 
    nameVi: 'Hải sản có vỏ (Nghêu, sò, hến, ốc)', 
    nameEn: 'Shellfish (Clams, mussels, oysters)', 
    minAge: 10, 
    category: 'protein', 
    noteVi: 'Dễ gây dị ứng nặng, cần nấu chín kỹ, rây thật kỹ và cho ăn thử thận trọng.', 
    noteEn: 'High allergy risk. Must cook thoroughly and test with caution.',
    keywords: ['nghêu', 'ngêu', 'sò', 'hến', 'ốc', 'vẹm']
  },
  { 
    id: 'squid', 
    nameVi: 'Mực, bạch tuộc', 
    nameEn: 'Squid, octopus', 
    minAge: 12, 
    category: 'protein', 
    noteVi: 'Thịt mực khá dai, khó nhai nuốt và có độ đạm phức tạp, nên đợi bé đủ 12 tháng.', 
    noteEn: 'Squid meat is chewy and hard to digest. Wait until baby is 12m+.',
    keywords: ['mực', 'bạch tuộc', 'cháo mực']
  },
  { 
    id: 'fresh_milk', 
    nameVi: 'Sữa tươi thanh trùng', 
    nameEn: 'Fresh cow milk', 
    minAge: 12, 
    category: 'dairy', 
    noteVi: 'Sữa bò tươi chưa qua tinh chế có đạm cao dễ gây quá tải thận và thiếu máu thiếu sắt ở bé dưới 1 tuổi.', 
    noteEn: 'Raw cow milk contains heavy proteins that overload baby kidneys under 1 year.',
    keywords: ['sữa tươi', 'sữa hộp tiệt trùng']
  },
  { 
    id: 'honey', 
    nameVi: 'Mật ong nguyên chất', 
    nameEn: 'Raw honey', 
    minAge: 12, 
    category: 'other', 
    noteVi: '🚨 Cực kỳ nguy hiểm! Chứa bào tử Clostridium botulinum gây ngộ độc thần kinh Botulism chết người ở trẻ dưới 1 tuổi.', 
    noteEn: '🚨 Extremely dangerous! Contains spores that cause Botulism poisoning in infants under 1 year.',
    keywords: ['mật ong', 'pha mật ong']
  }
];

interface NutritionTrackerProps {
  lang: Language;
  babyInfo: BabyInfo | null;
  foodLogs: FoodLog[];
  onAddLog: (log: Omit<FoodLog, 'id'>) => void;
  onDeleteLog: (id: string) => void;
  // AI Context Support
  growthLogs: GrowthLog[];
  routineLogs: RoutineLog[];
  vaccinationLogs: VaccinationLog[];
  medicalLogs: MedicalLog[];
  onAddGrowthLog: (log: Omit<GrowthLog, 'id'>) => void;
  onAddRoutineLog: (log: Omit<RoutineLog, 'id'>) => void;
  onAddVaccinationLog: (log: Omit<VaccinationLog, 'id'>) => void;
  onAddMedicalLog: (log: Omit<MedicalLog, 'id'>) => void;
}

export default function NutritionTracker({
  lang,
  babyInfo,
  foodLogs,
  onAddLog,
  onDeleteLog,
  growthLogs,
  routineLogs,
  vaccinationLogs,
  medicalLogs,
  onAddGrowthLog,
  onAddRoutineLog,
  onAddVaccinationLog,
  onAddMedicalLog
}: NutritionTrackerProps) {
  const t = translations[lang];
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [mealName, setMealName] = useState('');
  const [amountEaten, setAmountEaten] = useState('1 chén (100ml)');
  const [foodGroup, setFoodGroup] = useState<'carb' | 'protein' | 'veggie' | 'dairy' | 'other'>('carb');
  const [reaction, setReaction] = useState<'like' | 'normal' | 'dislike' | 'suspect_allergy' | 'severe_allergy'>('normal');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Checklist of tried foods (persisted in localStorage)
  const [triedFoodIds, setTriedFoodIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('care_tried_foods');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeStage, setActiveStage] = useState<string>('all');

  const handleToggleTriedFood = (id: string) => {
    const updated = triedFoodIds.includes(id)
      ? triedFoodIds.filter(fId => fId !== id)
      : [...triedFoodIds, id];
    setTriedFoodIds(updated);
    localStorage.setItem('care_tried_foods', JSON.stringify(updated));
  };

  // Real-time keyword check for ingredients that might be too early for baby's current age
  const getInlineAgeAlert = () => {
    if (!mealName.trim()) return null;
    const lowerName = mealName.toLowerCase();
    for (const food of FOOD_INTRODUCTION_STEPS) {
      const matched = food.keywords.some(kw => lowerName.includes(kw));
      if (matched && ageInMonths < food.minAge) {
        return food;
      }
    }
    return null;
  };

  // WHO recommendations based on baby age
  const ageInMonths = babyInfo ? calculateAgeInMonths(babyInfo.birthDate, date) : 6;
  const getAgeKey = () => {
    if (ageInMonths <= 3) return '0_3';
    if (ageInMonths <= 5) return '4_5';
    if (ageInMonths <= 8) return '6_8';
    if (ageInMonths <= 11) return '9_11';
    return '12_plus';
  };

  const recommended = WHO_NUTRITION_RECOMMENDATIONS[getAgeKey()];

  const handleSelectPreset = (preset: DefaultFoodItem) => {
    setMealName(preset.mealName);
    
    // Automatically classify food groups based on name keywords
    const normName = preset.mealName.toLowerCase();
    if (normName.includes("cháo") || normName.includes("bột") || normName.includes("khoai")) {
      setFoodGroup("carb");
    } else if (normName.includes("thịt") || normName.includes("cá") || normName.includes("tôm") || normName.includes("trứng") || normName.includes("gà")) {
      setFoodGroup("protein");
    } else if (normName.includes("bí") || normName.includes("rau") || normName.includes("bơ") || normName.includes("táo") || normName.includes("chuối")) {
      setFoodGroup("veggie");
    } else if (normName.includes("sữa") || normName.includes("phô mai") || normName.includes("váng sữa")) {
      setFoodGroup("dairy");
    } else {
      setFoodGroup("other");
    }

    setAmountEaten("1 chén (100ml)");
    setSuccessMsg(lang === 'en' ? `Selected food: ${preset.mealName}` : `Đã chọn thực phẩm gợi ý: ${preset.mealName}`);
    setTimeout(() => setSuccessMsg(''), 2500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    
    if (!mealName.trim()) {
      setErrorMessage(lang === 'en' ? 'Please enter a food name.' : 'Vui lòng nhập tên món ăn.');
      return;
    }

    if (!amountEaten.trim()) {
      setErrorMessage(lang === 'en' ? 'Please specify the amount eaten.' : 'Vui lòng điền tổng lượng ăn của bé.');
      return;
    }

    onAddLog({
      date,
      mealName: mealName.trim(),
      amountEaten: amountEaten.trim(),
      // Set estimates internally to support existing database expectations
      calories: foodGroup === 'carb' ? 50 : foodGroup === 'protein' ? 70 : foodGroup === 'veggie' ? 30 : foodGroup === 'dairy' ? 60 : 40,
      protein: foodGroup === 'protein' ? 4.5 : foodGroup === 'carb' ? 1.0 : 0.5,
      fat: foodGroup === 'dairy' ? 2.5 : foodGroup === 'protein' ? 1.8 : 0.2,
      carbs: foodGroup === 'carb' ? 12.0 : foodGroup === 'veggie' ? 5.5 : 2.0,
      notes: notes.trim() || undefined,
      foodGroup,
      reaction
    });

    // Reset inputs
    setMealName('');
    setNotes('');
    setSuccessMsg(lang === 'en' ? 'Logged weaning food entry!' : 'Đã ghi nhận cữ ăn dặm của con!');
    setTimeout(() => setSuccessMsg(''), 2500);
  };

  // Filter logs for the selected date
  const selectedDateLogs = foodLogs.filter(log => log.date === date);

  // Calculate daily food diversity (out of 4 key food groups)
  const groupStatus = {
    carb: selectedDateLogs.some(log => log.foodGroup === 'carb'),
    protein: selectedDateLogs.some(log => log.foodGroup === 'protein'),
    veggie: selectedDateLogs.some(log => log.foodGroup === 'veggie'),
    dairy: selectedDateLogs.some(log => log.foodGroup === 'dairy'),
  };
  const diversityScore = Object.values(groupStatus).filter(Boolean).length;

  // Find foods with allergy reactions
  const allergyLogs = foodLogs.filter(f => f.reaction === 'suspect_allergy' || f.reaction === 'severe_allergy');

  return (
    <div className="space-y-6" id="nutrition-tracker">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Tracker Header */}
        <div className="p-6 border-b border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold font-serif text-slate-800 flex items-center gap-1.5">
              🍎 <Apple className="w-5 h-5 text-emerald-500 animate-pulse" /> {t.nutritionTitle}
            </h2>
            <p className="text-xs text-slate-450 mt-1 leading-normal italic font-medium">
              {lang === 'en' 
                ? "Record what the baby ate and total portion amount to track allergy reactions and daily variety." 
                : "Chỉ cần ghi bé đã ăn gì + tổng lượng ăn. Đơn giản hóa việc ăn dặm, phòng chống dị ứng và rà soát độ đa dạng thực đơn."}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs text-slate-500 font-bold font-serif">{lang === 'en' ? "Select Date:" : "Chọn ngày:"}</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3.5 py-1.5 rounded-full border border-slate-200 text-xs text-slate-750 bg-white shadow-xs focus:outline-none focus:ring-1 focus:ring-slate-300 focus:border-slate-400"
            />
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form Input */}
          <div className="lg:col-span-5 bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between shadow-xs">
            <form onSubmit={handleSubmit} className="space-y-4">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono flex items-center gap-1.5">
                👑 <Plus className="w-3.5 h-3.5 text-slate-500" /> {lang === 'en' ? "LOG DAILY MEAL" : "GHI NHẬN CỮ ĂN DẶM"}
              </h3>

              {errorMessage && (
                <div className="p-3 text-[11px] bg-red-50 text-red-600 rounded-lg border border-red-100 flex items-start gap-1.5 animate-pulse">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-3 text-[11px] bg-slate-100 text-slate-850 rounded-lg border border-slate-250 flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-slate-700 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {/* Preset buttons */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{lang === 'en' ? "Common Baby Foods Suggestions" : "Gợi ý nguyên liệu, món dặm thông dụng"}</label>
                <div className="flex flex-wrap gap-1.5 max-h-[110px] overflow-y-auto p-1 bg-white border border-slate-200 rounded-lg">
                  {COMMONLY_USED_BABY_FOODS.map((food, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectPreset(food)}
                      className="px-2.5 py-1 text-[10px] bg-slate-50 text-slate-700 font-semibold rounded border border-slate-200 hover:bg-slate-100 hover:border-slate-400 transition-all cursor-pointer whitespace-nowrap text-xs"
                    >
                      {food.mealName}
                    </button>
                  ))}
                </div>
              </div>

              {/* Food Name input */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{lang === 'en' ? "What did the baby eat?" : "Bé đã ăn gì?"}</label>
                <input
                  type="text"
                  required
                  placeholder={lang === 'en' ? "e.g., Pumpkin porridge with chicken" : "Ví dụ: Cháo rây bí đỏ thịt heo nạc"}
                  value={mealName}
                  onChange={(e) => setMealName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-800 text-slate-850 font-medium"
                />
                
                {/* AI Real-time Age Appropriateness Warning */}
                {(() => {
                  const inlineAgeAlert = getInlineAgeAlert();
                  if (!inlineAgeAlert) return null;
                  return (
                    <div className="mt-2 p-2.5 bg-red-50 border border-red-150 rounded-lg text-[10.5px] text-red-800 font-semibold flex items-start gap-1.5 leading-relaxed animate-pulse">
                      <AlertTriangle className="w-4 h-4 text-red-650 shrink-0 mt-0.5" />
                      <div>
                        <p>
                          🚨 {lang === 'en' 
                            ? `AI Warning: "${inlineAgeAlert.nameEn}" is recommended for 12 months+` 
                            : `Cảnh báo Y khoa AI: Bé ${ageInMonths.toFixed(1)} tháng quá sớm để thử "${inlineAgeAlert.nameVi}"!`}
                        </p>
                        <p className="text-[9.5px] text-slate-500 font-medium mt-1 leading-normal">
                          {lang === 'en' 
                            ? `WHO guidelines recommend introducing this ingredient starting from ${inlineAgeAlert.minAge} months. ${inlineAgeAlert.noteEn}` 
                            : `Viện Nhi khoa khuyên mẹ chỉ nên bắt đầu từ ${inlineAgeAlert.minAge} tháng tuổi trở lên. ${inlineAgeAlert.noteVi}`}
                        </p>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Amount Eaten input */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{lang === 'en' ? "Total Amount Eaten" : "Tổng lượng ăn"}</label>
                <input
                  type="text"
                  required
                  placeholder={lang === 'en' ? "e.g., 1/2 bowl, 80ml, 50g, a few spoonfuls" : "Ví dụ: 1/2 chén (50ml), 80g, vài thìa nhỏ..."}
                  value={amountEaten}
                  onChange={(e) => setAmountEaten(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-800 text-slate-850 font-medium mb-1.5"
                />
                
                {/* Quick select amount buttons */}
                <div className="flex flex-wrap gap-1">
                  {[
                    lang === 'en' ? "few spoonfuls" : "Vài thìa nhỏ",
                    "1/2 chén (50ml)",
                    "1 chén (100ml)",
                    "50g",
                    "80g",
                    "100g"
                  ].map((presetAmt) => (
                    <button
                      key={presetAmt}
                      type="button"
                      onClick={() => setAmountEaten(presetAmt)}
                      className="px-2 py-0.5 text-[9px] bg-white border border-slate-200 rounded text-slate-500 hover:border-slate-400 hover:text-slate-700 font-medium"
                    >
                      {presetAmt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Food Group Selection */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{t.foodGroupLabel}</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'carb', label: t.carbShort },
                    { id: 'protein', label: t.proteinShort },
                    { id: 'veggie', label: t.veggieShort },
                    { id: 'dairy', label: t.dairyShort },
                    { id: 'other', label: t.otherGroup }
                  ].map((gp) => (
                    <button
                      key={gp.id}
                      type="button"
                      onClick={() => setFoodGroup(gp.id as any)}
                      className={`py-1 rounded text-[10px] font-bold border transition-all cursor-pointer truncate ${
                        foodGroup === gp.id
                          ? 'border-pink-300 bg-pink-300 text-white'
                          : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      {gp.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Baby Reaction Selection */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{t.babyReactionLabel}</label>
                <select
                  value={reaction}
                  onChange={(e: any) => setReaction(e.target.value)}
                  className="w-full p-2 text-xs rounded-lg border border-slate-200 bg-white text-slate-850 font-semibold focus:outline-none cursor-pointer"
                >
                  <option value="like">🥰 {t.reactionLike}</option>
                  <option value="normal">😐 {t.reactionNormal}</option>
                  <option value="dislike">😜 {t.reactionDislike}</option>
                  <option value="suspect_allergy">🤨 {t.reactionSuspectAllergy}</option>
                  <option value="severe_allergy">🚨 {t.reactionSevereAllergy}</option>
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{t.detailsNotes}</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={lang === 'en' ? "e.g., smooth puree, baby swallowed easily, digestion normal..." : "Mẹ ghi biểu hiện tiêu hóa, công thức đun rây hoặc biểu hiện khi thử..."}
                  rows={2}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-rose-500 text-slate-800 placeholder-slate-400 resize-none leading-relaxed"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-gradient-to-r from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 active:translate-y-0.5 cursor-pointer"
              >
                {t.addFood}
              </button>
            </form>
          </div>

          {/* Daily summaries, WHO converter and checklists */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
            {/* Diet Diversity Checklist */}
            <div className="p-4.5 bg-slate-50 border border-slate-100 rounded-xl">
              <div className="flex justify-between items-center mb-3">
                <h4 className="text-xs font-bold text-slate-850 uppercase tracking-wider font-mono flex items-center gap-1.5">
                  🎨 {lang === 'en' ? "Today Food Groups Checklist" : "Nhật ký đa dạng 4 nhóm chất hôm nay"}
                </h4>
                <span className="text-[10px] bg-slate-200 px-2 py-0.5 rounded font-extrabold text-slate-700 uppercase font-mono">
                  Đạt: {diversityScore}/4 nhóm chất
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-[11px] font-semibold text-slate-700">
                <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${groupStatus.carb ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900' : 'bg-white border-slate-200 text-slate-400'}`}>
                  <Check className={`w-4 h-4 ${groupStatus.carb ? 'text-emerald-600' : 'text-slate-300 opacity-40'}`} />
                  <span>🌾 {lang === 'en' ? "Carbohydrates (Starch)" : "Tinh bột"}</span>
                </div>
                <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${groupStatus.protein ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900' : 'bg-white border-slate-200 text-slate-400'}`}>
                  <Check className={`w-4 h-4 ${groupStatus.protein ? 'text-emerald-600' : 'text-slate-300 opacity-40'}`} />
                  <span>🥩 {lang === 'en' ? "Proteins (Meat, Fish)" : "Chất đạm (Thịt, Cá, Trứng)"}</span>
                </div>
                <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${groupStatus.veggie ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900' : 'bg-white border-slate-200 text-slate-400'}`}>
                  <Check className={`w-4 h-4 ${groupStatus.veggie ? 'text-emerald-600' : 'text-slate-300 opacity-40'}`} />
                  <span>🥦 {lang === 'en' ? "Vitamins (Fruits/Veg)" : "Rau củ / Trái cây"}</span>
                </div>
                <div className={`p-2.5 rounded-lg border flex items-center gap-2 ${groupStatus.dairy ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900' : 'bg-white border-slate-200 text-slate-400'}`}>
                  <Check className={`w-4 h-4 ${groupStatus.dairy ? 'text-emerald-600' : 'text-slate-300 opacity-40'}`} />
                  <span>🧀 {lang === 'en' ? "Lipids & Dairy" : "Sữa & Phô mai, Dầu béo"}</span>
                </div>
              </div>

              {diversityScore >= 3 ? (
                <p className="text-[10px] text-emerald-700 font-bold mt-2.5">
                  🎉 {lang === 'en' ? "Excellent! Today's diet is rich, diverse and healthy!" : "Tuyệt vời! Bữa ăn hôm nay đạt tiêu chí đa dạng và cân bằng dinh dưỡng xuất sắc!"}
                </p>
              ) : (
                <p className="text-[10px] text-slate-450 mt-2.5 italic">
                  💡 {lang === 'en' ? "Try to introduce at least 3 main food groups daily to optimize comprehensive development." : "Mẹo: Mẹ nên bổ sung thêm nhóm chất còn thiếu để bữa ăn dặm của con phong phú nhất nhé."}
                </p>
              )}
            </div>

            {/* WHO Food Quantities Converter (Quy đổi Thực phẩm) based on baby age in months */}
            <div className="p-5 bg-white border border-slate-150 rounded-xl shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-emerald-600" /> 
                  {lang === 'en' ? `WHO Portion Guide (${(ageInMonths).toFixed(1)} mos)` : `Bảng quy đổi thực phẩm chuẩn WHO (Con ${(ageInMonths).toFixed(1)} tháng)`}
                </h4>
                <span className="text-[9.5px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-100 font-mono">
                  Nhu cầu dinh dưỡng / ngày
                </span>
              </div>

              <p className="text-[11px] text-slate-500 leading-normal">
                {lang === 'en' 
                  ? `For a ${ageInMonths.toFixed(0)}-month-old, WHO recommends introducing raw daily portions equivalent to:` 
                  : `Với độ tuổi ${(ageInMonths).toFixed(0)} tháng, WHO đề xuất lượng đạm, tinh bột, chất béo thô cần thiết quy đổi ra gam thực phẩm chế biến thực tế trong ngày:`}
              </p>

              <div className="space-y-2.5 text-[11px] text-slate-700">
                {/* 1. Protein Conversion */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1.5">
                  <div className="flex justify-between items-center text-slate-900 font-bold">
                    <span>🥩 {lang === 'en' ? `Chất Đạm (WHO: ${recommended.protein}g/day)` : `Chất Đạm (WHO khuyên dùng: ${recommended.protein}g/ngày)`}</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-[10.5px] text-slate-600 font-semibold leading-relaxed">
                    <div>🐖 {lang === 'en' ? "Lean Pork: " : "Thịt heo nạc: "} <strong className="text-slate-850 font-bold">{Math.round(recommended.protein * 5.0)}g</strong></div>
                    <div>🐓 {lang === 'en' ? "Chicken Breast: " : "Ức gà phi-lê: "} <strong className="text-slate-850 font-bold">{Math.round(recommended.protein * 4.5)}g</strong></div>
                    <div>🍤 {lang === 'en' ? "Peeled Shrimp: " : "Tôm sú bóc vỏ: "} <strong className="text-slate-850 font-bold">{Math.round(recommended.protein * 4.8)}g</strong></div>
                    <div>🐟 {lang === 'en' ? "Salmon/Fish: " : "Cá hồi/Cá lóc: "} <strong className="text-slate-850 font-bold">{Math.round(recommended.protein * 5.2)}g</strong></div>
                    <div className="col-span-2">🥚 {lang === 'en' ? "Egg Yolk: " : "Lòng đỏ trứng gà: "} <strong className="text-slate-850 font-bold">{Math.round((recommended.protein / 2.7) * 10) / 10} cái</strong></div>
                  </div>
                </div>

                {/* 2. Carbs Conversion */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1.5">
                  <div className="flex justify-between items-center text-slate-900 font-bold">
                    <span>🌾 {lang === 'en' ? `Tinh bột (WHO: ${recommended.carbs}g/day)` : `Tinh bột (WHO khuyên dùng: ${recommended.carbs}g/ngày)`}</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-[10.5px] text-slate-600 font-semibold">
                    <div>🍚 {lang === 'en' ? "Raw rice (porridge): " : "Gạo tẻ nấu cháo: "} <strong className="text-slate-850 font-bold">{Math.round(recommended.carbs * 1.3)}g</strong></div>
                    <div>🥔 {lang === 'en' ? "Potato/Yam: " : "Khoai tây/lang: "} <strong className="text-slate-850 font-bold">{Math.round(recommended.carbs * 5.0)}g</strong></div>
                    <div>🌾 {lang === 'en' ? "Cereal flour: " : "Bột ăn dặm khô: "} <strong className="text-slate-850 font-bold">{Math.round(recommended.carbs * 1.25)}g</strong></div>
                  </div>
                </div>

                {/* 3. Fats Conversion */}
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 space-y-1.5">
                  <div className="flex justify-between items-center text-slate-900 font-bold">
                    <span>🍾 {lang === 'en' ? `Chất béo (WHO: ${recommended.fat}g/day)` : `Chất béo (WHO khuyên dùng: ${recommended.fat}g/ngày)`}</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-[10.5px] text-slate-600 font-semibold">
                    <div className="col-span-2">🍾 {lang === 'en' ? "Baby feeding oil (olive/sesame): " : "Dầu mè / gấc / ô liu dặm: "} <strong className="text-slate-850 font-bold">{Math.round(recommended.fat / 0.9)} ml</strong> <span className="text-[9px] text-slate-400">({Math.round((recommended.fat / 4.5) * 10) / 10} tsp)</span></div>
                    <div>🧀 {lang === 'en' ? "Baby Cheese: " : "Phô mai tam giác: "} <strong className="text-slate-850 font-bold">{Math.round(recommended.fat * 3.5)}g</strong></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Allergy Suspect Warning Panel */}
            {allergyLogs.length > 0 && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-800 flex gap-2.5 leading-normal animate-pulse">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-[10px] uppercase tracking-wider text-red-700 font-mono">{t.allergyWarning}</h4>
                  <p className="mt-1 font-semibold">
                    {lang === 'en' ? "Trigger foods recorded" : "Thực phẩm ghi nhận bất thường"}: {Array.from(new Set(allergyLogs.map(l => l.mealName))).join(', ')}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Food log entries lists */}
        <div className="border-t border-slate-100 overflow-hidden">
          <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">{t.foodHistory}</h3>
            <span className="text-[10px] font-bold text-slate-500 font-mono">{lang === 'en' ? "Selected Date logs" : "Số món đã ăn hôm nay"}: {selectedDateLogs.length}</span>
          </div>

          {selectedDateLogs.length > 0 ? (
            <div className="max-h-[220px] overflow-y-auto divide-y divide-slate-100">
              {selectedDateLogs.sort((a,b) => b.id.localeCompare(a.id)).map((log) => (
                <div key={log.id} className="p-4 flex items-center justify-between hover:bg-slate-50/20 transition-all text-xs">
                  <div className="flex items-start gap-4">
                    <div className="p-2 rounded-lg bg-emerald-50 text-emerald-800 mt-0.5 shrink-0">
                      <Apple className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-slate-800 text-xs">
                          {log.mealName}
                        </span>
                        {log.foodGroup && (
                          <span className="text-[8.5px] font-bold uppercase font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                            {log.foodGroup === 'carb' ? t.carbShort : log.foodGroup === 'protein' ? t.proteinShort : log.foodGroup === 'veggie' ? t.veggieShort : log.foodGroup === 'dairy' ? t.dairyShort : t.otherGroup}
                          </span>
                        )}
                        {log.reaction && (
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            log.reaction === 'like' ? 'bg-emerald-100 text-emerald-850' :
                            log.reaction === 'dislike' ? 'bg-amber-100 text-amber-850' :
                            log.reaction === 'suspect_allergy' ? 'bg-orange-100 text-orange-850 border border-orange-250' :
                            log.reaction === 'severe_allergy' ? 'bg-red-100 text-red-850 border border-red-200 animate-pulse' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {log.reaction === 'like' ? t.reactionLike :
                             log.reaction === 'dislike' ? t.reactionDislike :
                             log.reaction === 'suspect_allergy' ? t.reactionSuspectAllergy :
                             log.reaction === 'severe_allergy' ? t.reactionSevereAllergy :
                             t.reactionNormal}
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] font-semibold text-slate-600 mt-1.5">
                        👉 {lang === 'en' ? "Portion Quantity" : "Tổng lượng ăn"}: <strong className="text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded">{log.amountEaten}</strong>
                      </p>

                      {log.notes && (
                        <p className="text-xs text-slate-500 mt-1 italic leading-relaxed">
                          &ldquo;{log.notes}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteLog(log.id)}
                    className="p-1.5 text-slate-350 hover:text-red-650 rounded hover:bg-slate-100 transition-all cursor-pointer shrink-0"
                    title={lang === 'en' ? "Delete" : "Xóa"}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-xs text-slate-400 bg-slate-50/20">
              {lang === 'en' ? "No solid foods logged for today. Start introducing delicious meals!" : "Chưa có món ăn dặm nào ghi nhận cho ngày hôm nay. Hãy bắt đầu hành trình ăn dặm đầy thú vị của bé nhé!"}
            </div>
          )}
        </div>
      </div>

      {/* 2. BẢN ĐỒ THỨ TỰ GIỚI THIỆU THỰC PHẨM & RÀ SOÁT ĐỘ TUỔI CHUẨN AI */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6 space-y-6 animate-fade-in" id="food-introduction-map">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-tight flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400 shrink-0" />
              {lang === 'en' ? "Pediatric Food Introduction Tracker" : "Thứ tự giới thiệu thực phẩm chuẩn Nhi khoa AI"}
            </h2>
            <p className="text-xs text-slate-450 mt-1.5 leading-normal">
              {lang === 'en' 
                ? "Tick the foods your child has tried. Our smart AI system will verify age appropriateness based on recommended WHO milestones."
                : "Mẹ tick chọn để đánh dấu những món con đã ăn thử. Hệ thống AI Nhi khoa sẽ đối chiếu với độ tuổi hiện tại của con để đưa ra cảnh báo an toàn kịp thời."}
            </p>
          </div>
          
          <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-lg text-[11px] text-slate-600 font-bold font-mono self-start md:self-auto">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{lang === 'en' ? "Baby's Age" : "Tuổi của bé"}:</span>
            <span className="text-slate-800 bg-white px-2 py-0.5 rounded shadow-xs font-extrabold">
              {ageInMonths.toFixed(1)} {lang === 'en' ? "months" : "tháng tuổi"}
            </span>
          </div>
        </div>

        {/* AI Pediatric Age Warnings List (Shown if any ticked item is too early) */}
        {(() => {
          const tooEarlyCheckedFoods = FOOD_INTRODUCTION_STEPS.filter(
            food => triedFoodIds.includes(food.id) && ageInMonths < food.minAge
          );
          if (tooEarlyCheckedFoods.length === 0) return null;
          return (
            <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-xs text-red-900 space-y-2.5 animate-pulse">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-[11px] uppercase tracking-wider text-red-800 font-mono">
                    {lang === 'en' ? "AI Pediatric Age Alert!" : "Trợ lý Y khoa AI Cảnh Báo Độ Tuổi!"}
                  </h4>
                  <p className="mt-0.5 font-bold leading-normal">
                    {lang === 'en' 
                      ? `You marked foods tried too early for your baby (${ageInMonths.toFixed(1)} months):` 
                      : `Phát hiện nguy cơ! Bé hiện mới ${ageInMonths.toFixed(1)} tháng tuổi, nhưng mẹ đã đánh dấu đã cho ăn những món sau:`}
                  </p>
                  <div className="mt-2.5 space-y-2 pl-3 border-l-2 border-red-350">
                    {tooEarlyCheckedFoods.map(food => (
                      <div key={food.id} className="text-[11px] leading-relaxed">
                        • <strong className="font-extrabold text-red-950">{lang === 'en' ? food.nameEn : food.nameVi}</strong>: Khuyên dùng từ <strong className="underline text-red-950">{food.minAge} tháng tuổi</strong>.
                        <p className="text-[10px] text-slate-500 font-semibold mt-0.5">
                          👉 {lang === 'en' ? food.noteEn : food.noteVi}
                        </p>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-red-750 font-bold mt-3 leading-relaxed">
                    {lang === 'en'
                      ? "⚠️ Clinical note: Feeding complex proteins or honey too early can trigger severe allergies, strain delicate infant kidneys, or lead to toxic botulism. Please consult your pediatrician."
                      : "⚠️ Lưu ý lâm sàng: Đường ruột của trẻ dưới 1 tuổi chưa đủ men để hấp thu đạm phức tạp, mực dai hoặc sữa tươi thanh trùng. Việc cho bé ăn quá sớm làm tăng nguy cơ dị ứng chéo, táo bón hoặc ngộ độc (đặc biệt với mật ong)."}
                  </p>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Filters Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {[
            { key: 'all', labelVi: 'Tất cả', labelEn: 'All' },
            { key: '6', labelVi: 'Khởi đầu (6M+)', labelEn: 'Stage 6M+' },
            { key: '7_8', labelVi: 'Làm quen (7-8M+)', labelEn: 'Stage 7-8M+' },
            { key: '9_10', labelVi: 'Mở rộng (9-10M+)', labelEn: 'Stage 9-10M+' },
            { key: '12', labelVi: 'Hoàn thiện (12M+)', labelEn: 'Stage 12M+' }
          ].map((stage) => (
            <button
              key={stage.key}
              type="button"
              onClick={() => setActiveStage(stage.key)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                activeStage === stage.key
                  ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white border-pink-200 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-350'
              }`}
            >
              {lang === 'en' ? stage.labelEn : stage.labelVi}
            </button>
          ))}
        </div>

        {/* Foods Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FOOD_INTRODUCTION_STEPS.filter(item => {
            if (activeStage === 'all') return true;
            if (activeStage === '6') return item.minAge === 6;
            if (activeStage === '7_8') return item.minAge === 7 || item.minAge === 8;
            if (activeStage === '9_10') return item.minAge === 9 || item.minAge === 10;
            if (activeStage === '12') return item.minAge === 12;
            return true;
          }).map((food) => {
            const isTried = triedFoodIds.includes(food.id);
            const isTooEarly = isTried && ageInMonths < food.minAge;
            const categoryNames = {
              starch: lang === 'en' ? 'Tinh bột' : 'Tinh bột',
              protein: lang === 'en' ? 'Chất đạm' : 'Chất đạm',
              veggie: lang === 'en' ? 'Rau củ' : 'Rau củ',
              dairy: lang === 'en' ? 'Sữa & Phô mai' : 'Sữa & Phô mai',
              other: lang === 'en' ? 'Khác' : 'Khác'
            };

            return (
              <div 
                key={food.id}
                className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                  isTooEarly 
                    ? 'border-red-250 bg-red-50/20 shadow-xs ring-1 ring-red-200/50' 
                    : isTried
                    ? 'border-emerald-200 bg-emerald-50/10 shadow-xs'
                    : 'border-slate-200 bg-white hover:border-slate-350 hover:shadow-2xs'
                }`}
              >
                <div>
                  <div className="flex justify-between items-start gap-2 mb-2">
                    <span className="text-[9.5px] font-extrabold font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 uppercase tracking-wider">
                      {categoryNames[food.category]}
                    </span>
                    
                    <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full font-mono shrink-0 ${
                      ageInMonths >= food.minAge 
                        ? 'bg-slate-100 text-slate-800' 
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {food.minAge}M+
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 leading-normal">
                    {lang === 'en' ? food.nameEn : food.nameVi}
                  </h3>
                  
                  <p className="text-[10.5px] text-slate-500 mt-1.5 leading-relaxed font-normal">
                    {lang === 'en' ? food.noteEn : food.noteVi}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100/60 flex items-center justify-between">
                  {/* The interactive Checkbox */}
                  <button
                    type="button"
                    onClick={() => handleToggleTriedFood(food.id)}
                    className="flex items-center gap-1.5 cursor-pointer select-none focus:outline-none"
                  >
                    <div className={`transition-all ${
                      isTried 
                        ? isTooEarly ? 'text-red-600' : 'text-emerald-600' 
                        : 'text-slate-300 hover:text-slate-500'
                    }`}>
                      {isTried ? (
                        <CheckSquare className="w-5 h-5 shrink-0" />
                      ) : (
                        <Square className="w-5 h-5 shrink-0" />
                      )}
                    </div>
                    <span className="text-[11px] font-bold text-slate-700">
                      {lang === 'en' ? "Tried" : "Con đã ăn"}
                    </span>
                  </button>

                  {/* Status badges */}
                  <div>
                    {isTooEarly ? (
                      <span className="text-[9.5px] font-extrabold text-red-600 bg-red-100/70 px-2 py-0.5 rounded animate-pulse font-mono">
                        {lang === 'en' ? "🚨 TOO EARLY!" : "🚨 QUÁ SỚM!"}
                      </span>
                    ) : isTried ? (
                      <span className="text-[9.5px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded font-mono">
                        {lang === 'en' ? "✔️ Tried" : "✔️ Đã ăn"}
                      </span>
                    ) : (
                      <span className="text-[9.5px] font-semibold text-slate-400 font-mono">
                        {lang === 'en' ? "⏳ Untried" : "⏳ Chưa ăn"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Embedded Contextual AI Assistant (Completely Integrated!) */}
      <div className="mt-4">
        <AIAssistant
          lang={lang}
          babyInfo={babyInfo}
          growthLogs={growthLogs}
          routineLogs={routineLogs}
          foodLogs={foodLogs}
          vaccinationLogs={vaccinationLogs}
          medicalLogs={medicalLogs}
          onAddGrowthLog={onAddGrowthLog}
          onAddRoutineLog={onAddRoutineLog}
          onAddFoodLog={onAddLog}
          onAddVaccinationLog={onAddVaccinationLog}
          onAddMedicalLog={onAddMedicalLog}
          context="nutrition"
        />
      </div>
    </div>
  );
}
