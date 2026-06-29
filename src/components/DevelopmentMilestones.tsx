import React, { useState, useEffect } from 'react';
import { BabyInfo, GrowthLog, RoutineLog, FoodLog, VaccinationLog, MedicalLog, CustomMilestoneLog } from '../types';
import { translations, Language } from '../lib/i18n';
import { DEVELOPMENTAL_MILESTONES, MilestoneItem } from '../data/milestoneData';
import { 
  Award, 
  ShieldAlert, 
  Check, 
  Plus, 
  Trash2, 
  Calendar, 
  Sparkles, 
  PlusCircle, 
  ChevronRight, 
  Info, 
  CheckSquare, 
  Square, 
  Activity, 
  ListTodo,
  TrendingUp,
  Brain
} from 'lucide-react';
import AIAssistant from './AIAssistant';

interface DevelopmentMilestonesProps {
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
}

export default function DevelopmentMilestones({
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
  onAddMedicalLog
}: DevelopmentMilestonesProps) {
  const t = translations[lang];
  const isEn = lang === 'en';

  // State for checked milestone IDs (standard checklist)
  const [checkedMilestoneIds, setCheckedMilestoneIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('care_checked_milestones');
    return saved ? JSON.parse(saved) : [];
  });

  // State for custom milestones (parent recorded achievements)
  const [customMilestones, setCustomMilestones] = useState<CustomMilestoneLog[]>(() => {
    const saved = localStorage.getItem('care_custom_milestones');
    return saved ? JSON.parse(saved) : [
      {
        id: 'cm_starter_1',
        date: babyInfo ? (() => {
          const d = new Date(babyInfo.birthDate);
          d.setMonth(d.getMonth() + 2.5);
          return d.toISOString().split('T')[0];
        })() : new Date().toISOString().split('T')[0],
        title: isEn ? 'Smiled at mommy' : 'Biết hóng chuyện và mỉm cười với mẹ',
        category: 'cognitive_social',
        notes: isEn ? 'Smiled beautifully while looking at mom talking.' : 'Mẹ nói chuyện ê a bé nhìn chăm chú rồi nhoẻn miệng cười tươi rói.'
      }
    ];
  });

  // Filters state
  const [activeAgeFilter, setActiveAgeFilter] = useState<string>('suggested');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');

  // Custom log form state
  const [newDate, setNewDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newCategory, setNewCategory] = useState<'gross_motor' | 'fine_motor' | 'language' | 'cognitive_social' | 'other'>('gross_motor');
  const [newNotes, setNewNotes] = useState<string>('');
  const [formSuccess, setFormSuccess] = useState<string>('');

  // Persist standard checked milestones
  useEffect(() => {
    localStorage.setItem('care_checked_milestones', JSON.stringify(checkedMilestoneIds));
  }, [checkedMilestoneIds]);

  // Persist custom achievements
  useEffect(() => {
    localStorage.setItem('care_custom_milestones', JSON.stringify(customMilestones));
  }, [customMilestones]);

  // Compute baby's age in months
  const ageInMonths = babyInfo ? (() => {
    const birth = new Date(babyInfo.birthDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - birth.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays / 30.4375;
  })() : 0;

  // Determine baby's age bracket for suggestions
  const getBabyAgeBracket = (months: number): { min: number; max: number; label: string } => {
    if (months <= 3) return { min: 0, max: 3, label: '0-3M' };
    if (months <= 6) return { min: 4, max: 6, label: '4-6M' };
    if (months <= 9) return { min: 7, max: 9, label: '7-9M' };
    if (months <= 12) return { min: 10, max: 12, label: '10-12M' };
    if (months <= 18) return { min: 13, max: 18, label: '13-18M' };
    return { min: 19, max: 24, label: '19-24M' };
  };

  const currentBracket = getBabyAgeBracket(ageInMonths);

  // Initialize age filter to 'suggested' if baby profile is configured
  useEffect(() => {
    if (babyInfo && activeAgeFilter === 'suggested') {
      // Keep it as suggested
    } else if (!babyInfo && activeAgeFilter === 'suggested') {
      setActiveAgeFilter('all');
    }
  }, [babyInfo]);

  // Toggle checklist item
  const handleToggleMilestone = (id: string) => {
    setCheckedMilestoneIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Add custom achievement
  const handleAddCustomMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newLog: CustomMilestoneLog = {
      id: 'cm_' + Math.random().toString(36).substring(2, 9),
      date: newDate,
      title: newTitle.trim(),
      category: newCategory,
      notes: newNotes.trim()
    };

    setCustomMilestones(prev => [newLog, ...prev]);
    setNewTitle('');
    setNewNotes('');
    setFormSuccess(isEn ? 'Added successfully!' : 'Đã ghi nhận mốc phát triển mới thành công!');
    setTimeout(() => setFormSuccess(''), 3000);
  };

  // Delete custom achievement
  const handleDeleteCustomMilestone = (id: string) => {
    if (confirm(isEn ? "Are you sure you want to delete this log?" : "Mẹ có chắc chắn muốn xóa mốc này không?")) {
      setCustomMilestones(prev => prev.filter(item => item.id !== id));
    }
  };

  // Filter milestones based on states
  const filteredMilestones = DEVELOPMENTAL_MILESTONES.filter(item => {
    // 1. Filter by age
    if (activeAgeFilter === 'suggested') {
      return item.minAge <= ageInMonths && item.maxAge >= Math.floor(ageInMonths);
    } else if (activeAgeFilter !== 'all') {
      const [min, max] = activeAgeFilter.split('-').map(Number);
      return item.minAge === min && item.maxAge === max;
    }

    // 2. Filter by category
    if (activeCategoryFilter !== 'all') {
      return item.category === activeCategoryFilter;
    }

    return true;
  }).filter(item => {
    // Apply category filter if age filter was applied first
    if (activeCategoryFilter !== 'all') {
      return item.category === activeCategoryFilter;
    }
    return true;
  });

  // Calculate percentage of achievements for current age range
  const currentStageMilestones = DEVELOPMENTAL_MILESTONES.filter(
    item => item.minAge <= ageInMonths && item.maxAge >= Math.floor(ageInMonths)
  );
  const currentStageAchieved = currentStageMilestones.filter(item => checkedMilestoneIds.includes(item.id));
  const completionPercent = currentStageMilestones.length > 0 
    ? Math.round((currentStageAchieved.length / currentStageMilestones.length) * 100) 
    : 0;

  // Find Red Flag Indicators if baby is older than maxAge of milestones but hasn't achieved them
  const redFlagsTriggered = DEVELOPMENTAL_MILESTONES.filter(item => {
    // Baby is at least 1 month older than max age threshold
    return ageInMonths > item.maxAge + 1 && !checkedMilestoneIds.includes(item.id);
  });

  const categoryNames: Record<string, { vi: string; en: string; color: string }> = {
    gross_motor: { vi: 'Vận động thô', en: 'Gross Motor', color: 'bg-indigo-50 text-indigo-700 border-indigo-100' },
    fine_motor: { vi: 'Vận động tinh', en: 'Fine Motor', color: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
    language: { vi: 'Phát âm & Ngôn ngữ', en: 'Language & Speech', color: 'bg-pink-50 text-pink-700 border-pink-100' },
    cognitive_social: { vi: 'Nhận biết & Cảm xúc', en: 'Cognitive & Social', color: 'bg-amber-50 text-amber-700 border-amber-100' },
    other: { vi: 'Khác', en: 'Other', color: 'bg-slate-50 text-slate-700 border-slate-100' }
  };

  return (
    <div className="space-y-8 animate-fade-in" id="development-milestones-screen">
      
      {/* Header section with age and achievement visual indicators */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)] p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <Award className="w-6 h-6 text-amber-500 shrink-0" />
              {isEn ? "Developmental Milestones Tracker" : "Cột Mốc Phát Triển Của Bé"}
            </h1>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed max-w-2xl">
              {isEn 
                ? "Pediatric guidelines help monitor Gross Motor, Fine Motor, Language, and Cognitive skills. Record baby milestones to get WHO recommendations."
                : "Hệ thống tổng hợp các mốc phát triển cốt lõi của Nhi khoa (Vận động thô, Vận động tinh, Ngôn ngữ, Nhận thức) để mẹ dễ dàng đồng hành cùng bé yêu đạt chuẩn phát triển."}
            </p>
          </div>

          {babyInfo ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 bg-slate-50/70 p-4 rounded-xl border border-slate-100 shrink-0">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold font-mono">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{isEn ? "BABY AGE" : "TUỔI CỦA CON"}</span>
                </div>
                <div className="text-sm font-extrabold text-slate-800">
                  {ageInMonths.toFixed(1)} {isEn ? "months" : "tháng tuổi"}
                </div>
                <div className="text-[10px] text-slate-400 font-semibold">
                  {isEn ? "Recommended stage" : "Giai đoạn đề xuất"}: <span className="text-amber-700 font-bold">{currentBracket.label}</span>
                </div>
              </div>

              <div className="hidden sm:block w-[1px] h-10 bg-slate-200" />

              <div className="space-y-1.5 min-w-[150px]">
                <div className="flex justify-between text-[10px] font-bold text-slate-500">
                  <span>{isEn ? "STAGE PROGRESS" : "ĐẠT CHUẨN TUỔI"}</span>
                  <span className="text-emerald-700 font-extrabold">{completionPercent}%</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>
                <div className="text-[9.5px] text-slate-400 font-medium">
                  {isEn 
                    ? `Achieved ${currentStageAchieved.length} of ${currentStageMilestones.length} milestones` 
                    : `Đã đạt ${currentStageAchieved.length}/${currentStageMilestones.length} mốc của độ tuổi`}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-amber-50 border border-amber-100 text-amber-800 text-[11px] font-bold rounded-xl flex items-center gap-2">
              <Info className="w-4 h-4 shrink-0 text-amber-600" />
              <span>{isEn ? "Setup Baby Profile to unlock customized suggestions." : "Vui lòng thiết lập Hồ sơ của bé để xem gợi ý chuẩn tuổi hiện tại."}</span>
            </div>
          )}
        </div>
      </div>

      {/* Triggered Red Flags Alert from Pediatricians */}
      {babyInfo && redFlagsTriggered.length > 0 && (
        <div className="bg-red-50/75 border border-red-200 rounded-2xl p-5 text-xs text-red-900 space-y-3 animate-pulse shadow-sm">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-extrabold text-[11.5px] uppercase tracking-wider text-red-800 font-mono">
                {isEn ? "AI Clinical Advisory & Milestones Check" : "Cảnh Báo Lâm Sàng AI & Lưu Ý Mốc Phát Triển"}
              </h4>
              <p className="mt-1 font-semibold leading-relaxed">
                {isEn 
                  ? `Your baby is ${ageInMonths.toFixed(1)} months, but the following earlier milestones are still unchecked. Please review:`
                  : `Bé hiện đã ${ageInMonths.toFixed(1)} tháng tuổi, nhưng hệ thống nhận thấy một số mốc phát triển quan trọng ở giai đoạn trước vẫn chưa được mẹ đánh dấu. Hãy rà soát:`}
              </p>
              
              <div className="mt-3 space-y-2.5 pl-3.5 border-l-2 border-red-300">
                {redFlagsTriggered.map(item => (
                  <div key={item.id} className="text-[11px] leading-relaxed">
                    • <strong className="font-extrabold text-red-950">{isEn ? item.titleEn : item.titleVi}</strong> (Yêu cầu ở {item.maxAge} tháng tuổi):
                    <p className="text-[10.5px] text-slate-600 font-medium mt-0.5">
                      🚨 <span className="font-bold text-red-700">{isEn ? "Risk Indicator" : "Dấu hiệu cần lưu ý"}:</span> {isEn ? item.redFlagEn : item.redFlagVi}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-3.5 pt-3 border-t border-red-200/50 text-[10.5px] text-red-850 font-medium leading-relaxed">
                {isEn
                  ? "💡 Clinical Guidance: Every child is unique and develops at their own beautiful pace. A temporary delay is common. However, if multiple key milestones are missing or you notice stiff muscles/lack of social play, please discuss with your pediatrician."
                  : "💡 Lời khuyên Y khoa: Mỗi em bé đều có tốc độ phát triển riêng biệt và hoàn toàn bình thường khi chậm hơn một chút. Tuy nhiên, nếu bé thiếu hụt nhiều mốc quan trọng, cơ thể đơ cứng khó lật ngồi, hoặc thiếu hẳn phản xạ mỉm cười tương tác xã hội, mẹ nên đưa bé đến gặp chuyên gia Nhi khoa để được hỗ trợ tốt nhất."}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main interactive grid splitting checklist and custom logging */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Milestone checklist */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white/85 backdrop-blur-md rounded-3xl border border-amber-100/60 shadow-lg shadow-amber-100/10 p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-100/40 pb-5">
              <div>
                <h2 className="text-sm font-extrabold font-serif text-slate-900 uppercase tracking-tight flex items-center gap-2">
                  🏰 <ListTodo className="w-5 h-5 text-rose-500 shrink-0" />
                  {isEn ? "Standard Pediatric Milestones" : "Danh Sách Mốc Phát Triển Sách Thần Kỳ"}
                </h2>
                <p className="text-[11px] text-amber-900/70 font-semibold mt-1">
                  {isEn 
                    ? "Verify and tick milestones your baby has achieved. Filter by age group or domain." 
                    : "Mẹ tích chọn những việc thần kỳ bé đã làm được tự lập. Lọc danh sách theo chương tuổi."}
                </p>
              </div>
            </div>

            {/* Filter controls */}
            <div className="space-y-4">
              {/* Age Bracket Filters */}
              <div>
                <span className="text-[10px] font-extrabold text-amber-900/60 uppercase tracking-widest font-mono block mb-2">
                  ✨ {isEn ? "Age Ranges" : "Chương Tuổi Thần Kỳ"}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {babyInfo && (
                    <button
                      type="button"
                      onClick={() => setActiveAgeFilter('suggested')}
                      className={`px-3 py-1.5 rounded-2xl text-xs font-extrabold border transition-all cursor-pointer flex items-center gap-1 ${
                        activeAgeFilter === 'suggested'
                          ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white border-none shadow-md shadow-rose-100 scale-102'
                          : 'bg-[#FCF9F2]/75 text-amber-950 border border-amber-200/50 hover:bg-amber-100/30'
                      }`}
                    >
                      <Sparkles className="w-3 h-3 shrink-0" />
                      {isEn ? "Suggested for baby" : "Đề xuất cho bé"} ({currentBracket.label})
                    </button>
                  )}
                  
                  {[
                    { key: 'all', label: isEn ? 'All Ages' : 'Tất cả tuổi' },
                    { key: '0-3', label: '0 - 3M' },
                    { key: '4-6', label: '4 - 6M' },
                    { key: '7-9', label: '7 - 9M' },
                    { key: '10-12', label: '10 - 12M' },
                    { key: '13-18', label: '13 - 18M' },
                    { key: '19-24', label: '19 - 24M' }
                  ].map((bracket) => (
                    <button
                      key={bracket.key}
                      type="button"
                      onClick={() => setActiveAgeFilter(bracket.key)}
                      className={`px-3 py-1.5 rounded-2xl text-xs font-extrabold border transition-all cursor-pointer ${
                        activeAgeFilter === bracket.key
                          ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white border-none shadow-md shadow-rose-100 scale-102'
                          : 'bg-[#FCF9F2]/75 text-amber-950 border border-amber-200/50 hover:bg-amber-100/30'
                      }`}
                    >
                      {bracket.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category/Domain Filters */}
              <div>
                <span className="text-[10px] font-extrabold text-amber-900/60 uppercase tracking-widest font-mono block mb-2">
                  👑 {isEn ? "Developmental Domains" : "Lĩnh Vực Đang Lớn"}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { key: 'all', labelVi: 'Tất cả kỹ năng', labelEn: 'All Domains' },
                    { key: 'gross_motor', labelVi: 'Vận động thô', labelEn: 'Gross Motor' },
                    { key: 'fine_motor', labelVi: 'Vận động tinh', labelEn: 'Fine Motor' },
                    { key: 'language', labelVi: 'Phát âm / Ngôn ngữ', labelEn: 'Language' },
                    { key: 'cognitive_social', labelVi: 'Nhận biết / Cảm xúc', labelEn: 'Cognitive & Social' }
                  ].map((category) => (
                    <button
                      key={category.key}
                      type="button"
                      onClick={() => setActiveCategoryFilter(category.key)}
                      className={`px-3 py-1.5 rounded-2xl text-xs font-extrabold border transition-all cursor-pointer ${
                        activeCategoryFilter === category.key
                          ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white border-none shadow-md shadow-rose-100 scale-102'
                          : 'bg-[#FCF9F2]/75 text-amber-950 border border-amber-200/50 hover:bg-amber-100/30'
                      }`}
                    >
                      {isEn ? category.labelEn : category.labelVi}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Checkbox list of standard milestones */}
            <div className="space-y-4">
              {filteredMilestones.length === 0 ? (
                <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs font-medium">
                  {isEn 
                    ? "No milestones found matching selected filters." 
                    : "Không có mốc đề xuất nào phù hợp bộ lọc đang chọn."}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredMilestones.map((milestone) => {
                    const isChecked = checkedMilestoneIds.includes(milestone.id);
                    const domain = categoryNames[milestone.category];
                    const isOverdue = babyInfo && ageInMonths > milestone.maxAge && !isChecked;

                    return (
                      <div 
                        key={milestone.id}
                        className={`p-4 rounded-2xl border transition-all flex flex-col justify-between space-y-3 ${
                          isChecked 
                            ? 'bg-gradient-to-br from-amber-50/20 to-emerald-50/10 border-emerald-250/60 shadow-xs shadow-emerald-100/10' 
                            : isOverdue
                            ? 'bg-gradient-to-br from-[#FFF5F5] to-[#FFEFEF] border-rose-350 shadow-xs ring-1 ring-rose-100'
                            : 'bg-white border-amber-100 hover:border-amber-300 hover:shadow-xs'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-1.5">
                            <span className={`text-[9px] font-extrabold uppercase tracking-wider font-mono px-2 py-0.5 rounded-full border ${domain.color}`}>
                              {isEn ? domain.en : domain.vi}
                            </span>
                            <span className="text-[10px] font-bold text-amber-900/60 font-mono">
                              ⏳ {milestone.minAge}-{milestone.maxAge}M
                            </span>
                          </div>

                          <h3 className="text-xs font-bold text-slate-900 leading-normal font-serif">
                            {isEn ? milestone.titleEn : milestone.titleVi}
                          </h3>

                          <p className="text-[10.5px] text-amber-950/70 font-medium leading-relaxed italic">
                            {isEn ? milestone.descEn : milestone.descVi}
                          </p>

                          {isOverdue && (
                            <div className="p-2 bg-rose-50 border border-rose-100 rounded-lg text-[10px] text-rose-800 font-bold">
                              🧚‍♀️ <span className="underline">{isEn ? "Not achieved yet:" : "Dấu hiệu chậm cần theo dõi:"}</span> {isEn ? milestone.redFlagEn : milestone.redFlagVi}
                            </div>
                          )}
                        </div>

                        <div className="pt-2 border-t border-amber-100/40 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => handleToggleMilestone(milestone.id)}
                            className="flex items-center gap-1.5 cursor-pointer select-none focus:outline-none"
                          >
                            <div className={`transition-all ${
                              isChecked ? 'text-emerald-600' : 'text-amber-500 hover:text-amber-700'
                            }`}>
                              {isChecked ? (
                                <CheckSquare className="w-5 h-5 shrink-0" />
                              ) : (
                                <Square className="w-5 h-5 shrink-0" />
                              )}
                            </div>
                            <span className="text-[11px] font-extrabold text-amber-950 font-serif">
                              {isChecked ? (isEn ? "Achieved! ✨" : "Đã hoàn thành! ✨") : (isEn ? "Achieved" : "Bé đã đạt mốc")}
                            </span>
                          </button>

                          <div>
                            {isChecked ? (
                              <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full font-mono">
                                🏰 ACHIEVED
                              </span>
                            ) : (
                              <span className="text-[9px] font-extrabold text-amber-900/60 font-mono bg-amber-50 px-2 py-0.5 rounded-full">
                                ⏳ PENDING
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right 1 Column: Custom Achievement Logger Form & Custom Milestone Logs List */}
        <div className="space-y-6">
          
          {/* Custom Logger Form */}
          <div className="bg-white/85 backdrop-blur-md rounded-3xl border border-amber-100/60 shadow-lg shadow-amber-100/10 p-6 space-y-4">
            <h2 className="text-xs font-extrabold text-amber-950 uppercase tracking-wide flex items-center gap-1.5 font-serif">
              👑 <PlusCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
              {isEn ? "Record New Achievement" : "Ghi Nhật Ký Thành Tựu Mới"}
            </h2>
            <p className="text-[10.5px] text-amber-900/80 italic font-semibold leading-relaxed">
              {isEn 
                ? "Did baby do something wonderful today? Capture the sweet developmental milestones here!" 
                : "Hôm nay con có biểu hiện gì mới bộc lộ siêu yêu không mẹ? Hãy ghi lại nhật ký khoảnh khắc ngọt ngào của bé!"}
            </p>

            <form onSubmit={handleAddCustomMilestone} className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-extrabold text-amber-900/60 uppercase tracking-widest font-mono">
                  {isEn ? "Achievement Date" : "Ngày con đạt mốc"}
                </label>
                <input 
                  type="date"
                  value={newDate}
                  onChange={e => setNewDate(e.target.value)}
                  className="w-full text-xs border border-amber-200 rounded-xl p-2 bg-[#FCF9F2]/75 font-bold focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-rose-450"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-extrabold text-amber-900/60 uppercase tracking-widest font-mono">
                  {isEn ? "What did baby do?" : "Tên biểu hiện / Thành tựu"}
                </label>
                <input 
                  type="text"
                  placeholder={isEn ? "e.g., Rolls over first time" : "Ví dụ: Tự lật ngửa bụng ra sấy dẻo..."}
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  className="w-full text-xs border border-amber-200 rounded-xl p-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-rose-450 font-bold text-slate-800"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-extrabold text-amber-900/60 uppercase tracking-widest font-mono">
                  {isEn ? "Skill Category" : "Nhóm kỹ năng phát triển"}
                </label>
                <select 
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value as any)}
                  className="w-full text-xs border border-amber-200 rounded-xl p-2.5 bg-white font-bold focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-rose-450"
                >
                  <option value="gross_motor">{isEn ? "Gross Motor (Roll, sit, stand...)" : "Vận động thô (Lật, ngồi, bò, đi...)"}</option>
                  <option value="fine_motor">{isEn ? "Fine Motor (Reach, grasp, stack...)" : "Vận động tinh (Nhặt đồ, bốc nhón...)"}</option>
                  <option value="language">{isEn ? "Language (Babbling, first words...)" : "Phát âm / Ngôn ngữ (Hóng hớt, gọi mẹ...)"}</option>
                  <option value="cognitive_social">{isEn ? "Cognitive & Social (Smile, wave...)" : "Nhận biết / Cảm xúc (Cười xã hội, chơi ú òa...)"}</option>
                  <option value="other">{isEn ? "Other Achievements" : "Thành tựu phát triển khác"}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-extrabold text-amber-900/60 uppercase tracking-widest font-mono">
                  {isEn ? "Mom's Emotional Notes" : "Ghi chú cảm xúc của mẹ"}
                </label>
                <textarea 
                  rows={2.5}
                  placeholder={isEn ? "Describe baby's reaction, how proud you are..." : "Bé lẫy được lúc chiều tối, cười hế hế phấn khích lắm..."}
                  value={newNotes}
                  onChange={e => setNewNotes(e.target.value)}
                  className="w-full text-xs border border-amber-200 rounded-xl p-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-rose-200 focus:border-rose-450 font-semibold text-slate-700"
                />
              </div>

              {formSuccess && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-[10.5px] font-bold text-center animate-pulse">
                  {formSuccess}
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400 text-white rounded-2xl py-2.5 text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>{isEn ? "Save Achievement" : "Lưu Nhật Ký"}</span>
              </button>
            </form>
          </div>

          {/* Custom Achievement Logs List */}
          <div className="bg-white/85 backdrop-blur-md rounded-3xl border border-amber-100/60 shadow-lg shadow-amber-100/10 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-extrabold text-amber-950 uppercase tracking-wide flex items-center gap-1.5 font-serif">
                📖 <TrendingUp className="w-4.5 h-4.5 text-emerald-500 shrink-0" />
                {isEn ? "Baby's Milestones Diary" : "Nhật Ký Của Con"}
              </h2>
              <span className="text-[10px] bg-amber-100 text-amber-900 font-extrabold px-2.5 py-0.5 rounded-full font-mono">
                {customMilestones.length} {isEn ? "entries" : "mốc"}
              </span>
            </div>

            {customMilestones.length === 0 ? (
              <div className="text-center py-8 text-amber-900/60 text-[11px] font-bold bg-[#FCF9F2]/60 rounded-2xl border border-dashed border-amber-200">
                {isEn ? "No diary entries logged yet." : "Bé chưa có nhật ký thành tựu nào được ghi chép."}
              </div>
            ) : (
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                {customMilestones.map((log) => {
                  const categoryInfo = categoryNames[log.category] || categoryNames.other;
                  return (
                    <div 
                      key={log.id} 
                      className="p-3 bg-[#FCF9F2]/50 border border-amber-100/40 rounded-2xl space-y-1.5 relative group hover:bg-[#FCF9F2]/80 transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomMilestone(log.id)}
                        className="absolute top-2.5 right-2.5 p-1 text-slate-350 hover:text-red-500 rounded transition-all cursor-pointer opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title={isEn ? "Delete entry" : "Xóa mốc"}
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                      </button>

                      <div className="flex items-center justify-between pr-6">
                        <span className="text-[10px] text-amber-950/60 font-bold font-mono flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-amber-600" />
                          {log.date}
                        </span>
                        
                        <span className={`text-[8px] font-extrabold uppercase tracking-wider font-mono px-1.5 py-0.5 rounded border ${categoryInfo.color}`}>
                          {isEn ? categoryInfo.en : categoryInfo.vi}
                        </span>
                      </div>

                      <h4 className="text-[11.5px] font-extrabold text-slate-800 leading-normal font-serif">
                        {log.title}
                      </h4>

                      {log.notes && (
                        <p className="text-[10px] text-amber-950/75 font-medium leading-relaxed bg-white border border-amber-100/40 p-2 rounded-xl italic">
                          {log.notes}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fully Integrated Contextual AI Assistant tailored to Milestones */}
      <div className="mt-8 border-t border-amber-100/60 pt-8" id="milestones-ai-assistant">
        <div className="bg-gradient-to-tr from-amber-50/70 via-white to-rose-50/70 p-6 rounded-3xl border border-amber-200/50 shadow-xs mb-4">
          <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-tight flex items-center gap-2 font-serif">
            🧙‍♂️ <Brain className="w-5 h-5 text-indigo-500 shrink-0" />
            {isEn ? "AI Milestones Analyzer & Consultant" : "Hỏi Trợ Lý AI Khảo Sát Mốc Phát Triển"}
          </h3>
          <p className="text-xs text-amber-900/80 mt-1.5 leading-relaxed italic font-semibold">
            {isEn
              ? "Ask our specialized AI agent about baby's milestones, activities, when to expect crawling, speech progression, or any development concern."
              : "Hỏi Trợ lý AI Nhi khoa về sự tiến triển của con, cách khuyến khích con tập bò, tập đi an toàn hoặc rà soát các mốc con đã đạt được để được phân tích trực quan."}
          </p>
        </div>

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
          onAddFoodLog={onAddFoodLog}
          onAddVaccinationLog={onAddVaccinationLog}
          onAddMedicalLog={onAddMedicalLog}
          context="growth" // Focuses on growth & development questions
        />
      </div>

    </div>
  );
}
