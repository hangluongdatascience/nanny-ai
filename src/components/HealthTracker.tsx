import React, { useState } from 'react';
import { VaccinationLog, MedicalLog, ClinicalAttachment, BabyInfo, GrowthLog, RoutineLog, FoodLog } from '../types';
import { translations, Language } from '../lib/i18n';
import { 
  Syringe, 
  Stethoscope, 
  Plus, 
  Trash2, 
  Calendar, 
  AlertCircle, 
  Check, 
  Info, 
  Sparkles, 
  AlertTriangle,
  Clock,
  Activity,
  Upload,
  FileText,
  ShieldAlert,
  Download
} from 'lucide-react';
import AIAssistant from './AIAssistant';

interface HealthTrackerProps {
  lang: Language;
  vaccinationLogs: VaccinationLog[];
  medicalLogs: MedicalLog[];
  onAddVaccination: (log: Omit<VaccinationLog, 'id'>) => void;
  onDeleteVaccination: (id: string) => void;
  onAddMedical: (log: Omit<MedicalLog, 'id'>) => void;
  onDeleteMedical: (id: string) => void;
  babyBirthDate?: string;
  babyInfo: BabyInfo | null;
  // AI Context Support
  growthLogs: GrowthLog[];
  routineLogs: RoutineLog[];
  foodLogs: FoodLog[];
  onAddGrowthLog: (log: Omit<GrowthLog, 'id'>) => void;
  onAddRoutineLog: (log: Omit<RoutineLog, 'id'>) => void;
  onAddFoodLog: (log: Omit<FoodLog, 'id'>) => void;
}

export interface WHORecommendation {
  id: string;
  nameEn: string;
  nameVi: string;
  targetEn: string;
  targetVi: string;
  minAgeMonths: number;
  doseNameEn: string;
  doseNameVi: string;
  keywords: string[];
}

const WHO_RECOMMENDED_SCHEDULE: WHORecommendation[] = [
  { id: 'who_bcg', nameEn: 'BCG Tuberculosis Vaccine', nameVi: 'Vắc-xin Lao (BCG)', targetEn: 'Meningitis, severe pulmonary tuberculosis', targetVi: 'Lao màng não, lao phổi nặng', minAgeMonths: 0, doseNameEn: 'Newborn dose', doseNameVi: 'Mũi sơ sinh', keywords: ['lao', 'bcg'] },
  { id: 'who_hepb_0', nameEn: 'Newborn Hepatitis B (HepB)', nameVi: 'Viêm gan B sơ sinh (VGB)', targetEn: 'Prevent mother-to-child HepB transmission in first 24h', targetVi: 'Ngừa lây truyền VGB từ mẹ trong 24h đầu', minAgeMonths: 0, doseNameEn: 'Newborn dose', doseNameVi: 'Mũi sơ sinh', keywords: ['viêm gan b', 'hepb', 'vgb'] },
  { id: 'who_6in1_1', nameEn: '6-in-1 Vaccine (Dose 1)', nameVi: '6 trong 1 (Bạch hầu, Ho gà, Uốn ván...) - Mũi 1', targetEn: 'Diphtheria, Tetanus, Pertussis, Polio, Hib, HepB', targetVi: 'Bạch hầu, Ho gà, Uốn ván, Bại liệt, Hib, Viêm gan B', minAgeMonths: 2, doseNameEn: 'Dose 1', doseNameVi: 'Mũi 1', keywords: ['6 trong 1', '6in1', 'infanrix', 'hexaxim', 'bạch hầu'] },
  { id: 'who_pneumo_1', nameEn: 'Pneumococcal (Prevenar 13) - Dose 1', nameVi: 'Phế cầu khuẩn (Synflorix/Prevenar) - Mũi 1', targetEn: 'Prevent otitis media, meningitis, pneumonia', targetVi: 'Phòng viêm tai giữa, viêm màng não, viêm phổi do phế cầu', minAgeMonths: 2, doseNameEn: 'Dose 1', doseNameVi: 'Mũi 1', keywords: ['phế cầu', 'synflorix', 'prevenar'] },
  { id: 'who_rota_1', nameEn: 'Rota Virus (Oral drops) - Dose 1', nameVi: 'Rota Virus (Nhỏ uống) - Lần 1', targetEn: 'Prevent severe diarrhea caused by Rota', targetVi: 'Ngừa tiêu chảy cấp mất nước do Rota virus', minAgeMonths: 2, doseNameEn: 'Dose 1', doseNameVi: 'Mũi 1', keywords: ['rota', 'rotarix', 'rotateq', 'rotavin'] },
  { id: 'who_6in1_2', nameEn: '6-in-1 Vaccine (Dose 2)', nameVi: '6 trong 1 (Bạch hầu, Ho gà, Uốn ván...) - Mũi 2', targetEn: 'Diphtheria, Tetanus, Pertussis, Polio, Hib, HepB', targetVi: 'Bạch hầu, Ho gà, Uốn ván, Bại liệt, Hib, Viêm gan B', minAgeMonths: 3, doseNameEn: 'Dose 2', doseNameVi: 'Mũi 2', keywords: ['6 trong 1', '6in1', 'infanrix', 'hexaxim', 'bạch hầu'] },
  { id: 'who_pneumo_2', nameEn: 'Pneumococcal (Prevenar 13) - Dose 2', nameVi: 'Phế cầu khuẩn (Synflorix/Prevenar) - Mũi 2', targetEn: 'Prevent otitis media, meningitis, pneumonia', targetVi: 'Phòng viêm tai giữa, viêm màng não, viêm phổi do phế cầu', minAgeMonths: 3, doseNameEn: 'Dose 2', doseNameVi: 'Mũi 2', keywords: ['phế cầu', 'synflorix', 'prevenar'] },
  { id: 'who_rota_2', nameEn: 'Rota Virus (Oral drops) - Dose 2', nameVi: 'Rota Virus (Nhỏ uống) - Lần 2', targetEn: 'Prevent severe diarrhea caused by Rota', targetVi: 'Ngừa tiêu chảy cấp mất nước do Rota virus', minAgeMonths: 3, doseNameEn: 'Dose 2', doseNameVi: 'Mũi 2', keywords: ['rota', 'rotarix', 'rotateq', 'rotavin'] },
  { id: 'who_6in1_3', nameEn: '6-in-1 Vaccine (Dose 3)', nameVi: '6 trong 1 (Bạch hầu, Ho gà, Uốn ván...) - Mũi 3', targetEn: 'Diphtheria, Tetanus, Pertussis, Polio, Hib, HepB', targetVi: 'Bạch hầu, Ho gà, Uốn ván, Bại liệt, Hib, Viêm gan B', minAgeMonths: 4, doseNameEn: 'Dose 3', doseNameVi: 'Mũi 3', keywords: ['6 trong 1', '6in1', 'infanrix', 'hexaxim', 'bạch hầu'] },
  { id: 'who_pneumo_3', nameEn: 'Pneumococcal (Prevenar 13) - Dose 3', nameVi: 'Phế cầu khuẩn (Synflorix/Prevenar) - Mũi 3', targetEn: 'Prevent pneumonia, meningitis', targetVi: 'Phòng viêm phổi, viêm màng não do phế cầu', minAgeMonths: 4, doseNameEn: 'Dose 3', doseNameVi: 'Mũi 3', keywords: ['phế cầu', 'synflorix', 'prevenar'] },
  { id: 'who_flu_1', nameEn: 'Influenza (Flu) - Dose 1', nameVi: 'Cúm mùa (Influenza) - Mũi 1', targetEn: 'Prevent seasonal flu', targetVi: 'Phòng cúm chủng A và B hàng năm', minAgeMonths: 6, doseNameEn: 'Dose 1', doseNameVi: 'Mũi 1', keywords: ['cúm', 'flu', 'influenza', 'vaxigrip', 'influvac'] },
  { id: 'who_mening_1', nameEn: 'Meningococcal BC - Dose 1', nameVi: 'Không mô cầu BC - Mũi 1', targetEn: 'Prevent meningitis caused by meningococcal BC', targetVi: 'Viêm màng não, nhiễm trùng huyết do não mô cầu BC', minAgeMonths: 6, doseNameEn: 'Dose 1', doseNameVi: 'Mũi 1', keywords: ['não mô cầu', 'mengoc', 'bexsero'] },
  { id: 'who_measles_1', nameEn: 'Single Measles - Dose 1', nameVi: 'Sởi đơn - Mũi 1', targetEn: 'Prevent blindness, encephalitis from measles', targetVi: 'Bệnh sởi lây lan nhanh có nguy cơ mù lòa, viêm não', minAgeMonths: 9, doseNameEn: 'Dose 1', doseNameVi: 'Mũi 1', keywords: ['sởi', 'measles'] },
  { id: 'who_je_1', nameEn: 'Japanese Encephalitis - Dose 1', nameVi: 'Viêm não Nhật Bản - Mũi 1', targetEn: 'Brain infections transmitted by mosquitoes', targetVi: 'Bệnh viêm não siêu vi lây truyền do muỗi', minAgeMonths: 9, doseNameEn: 'Dose 1', doseNameVi: 'Mũi 1', keywords: ['viêm não nhật bản', 'je', 'imojev'] },
  { id: 'who_mmr_1', nameEn: 'MMR (Measles, Mumps, Rubella) - Dose 1', nameVi: 'Sởi - Quai bị - Rubella (MMR) - Mũi 1', targetEn: 'Prevent measles, mumps, and rubella', targetVi: 'Phòng đồng thời 3 bệnh sởi, quai bị, rubella', minAgeMonths: 12, doseNameEn: 'Dose 1', doseNameVi: 'Mũi 1', keywords: ['sởi', 'mmr', 'quai bị', 'rubella'] },
  { id: 'who_chickenpox_1', nameEn: 'Varicella (Chickenpox) - Dose 1', nameVi: 'Thủy đậu (Varilrix) - Mũi 1', targetEn: 'Prevent chickenpox shingles outbreak', targetVi: 'Bệnh trái rạ thủy đậu dễ bùng dịch', minAgeMonths: 12, doseNameEn: 'Dose 1', doseNameVi: 'Mũi 1', keywords: ['thủy đậu', 'chickenpox', 'varilrix', 'varivax'] },
  { id: 'who_hepa_1', nameEn: 'Hepatitis A - Dose 1', nameVi: 'Viêm gan A - Mũi 1', targetEn: 'Prevent acute liver inflammation', targetVi: 'Viêm gan cấp tính lây qua đường tiêu hóa', minAgeMonths: 12, doseNameEn: 'Dose 1', doseNameVi: 'Mũi 1', keywords: ['viêm gan a', 'hepa', 'havrix'] },
  { id: 'who_6in1_4', nameEn: '6-in-1 Booster (Dose 4)', nameVi: '6 trong 1 - Mũi 4 (Nhắc lại)', targetEn: 'Diphtheria, Tetanus, Pertussis, Polio, Hib, HepB booster', targetVi: 'Bạch hầu, Ho gà, Uốn ván, Bại liệt, Hib, Viêm gan B', minAgeMonths: 18, doseNameEn: 'Booster', doseNameVi: 'Mũi nhắc lại', keywords: ['6 trong 1', '6in1', 'infanrix', 'hexaxim', 'bạch hầu'] },
  { id: 'who_pneumo_4', nameEn: 'Pneumococcal Booster (Dose 4)', nameVi: 'Phế cầu khuẩn - Mũi 4 (Nhắc lại)', targetEn: 'Reinforce pneumococcal immunity long-term', targetVi: 'Củng cố miễn dịch chống phế cầu lâu dài', minAgeMonths: 18, doseNameEn: 'Booster', doseNameVi: 'Mũi nhắc lại', keywords: ['phế cầu', 'pneumo', 'synflorix', 'prevenar'] }
];

export default function HealthTracker({
  lang,
  vaccinationLogs,
  medicalLogs,
  onAddVaccination,
  onDeleteVaccination,
  onAddMedical,
  onDeleteMedical,
  babyBirthDate,
  babyInfo,
  growthLogs,
  routineLogs,
  foodLogs,
  onAddGrowthLog,
  onAddRoutineLog,
  onAddFoodLog
}: HealthTrackerProps) {
  const t = translations[lang];
  const [subTab, setSubTab] = useState<'vaccination' | 'medical'>('vaccination');

  // State for Vaccination Form
  const [vacDate, setVacDate] = useState(new Date().toISOString().split('T')[0]);
  const [vacDose, setVacDose] = useState('Mũi 1');
  const [vacName, setVacName] = useState('');
  const [vacFever, setVacFever] = useState<'none' | 'mild' | 'high'>('none');
  const [vacDuration, setVacDuration] = useState('');
  const [vacAnaphylaxis, setVacAnaphylaxis] = useState(false);
  const [vacNextDate, setVacNextDate] = useState('');
  const [vacNotes, setVacNotes] = useState('');
  const [vacErr, setVacErr] = useState('');
  const [vacSuccess, setVacSuccess] = useState('');

  // WHO automated selector filter
  const [whoFilter, setWhoFilter] = useState<'all' | 'due' | 'upcoming' | 'completed'>('all');

  // State for Medical Form
  const [medDate, setMedDate] = useState(new Date().toISOString().split('T')[0]);
  const [medDiagnosis, setMedDiagnosis] = useState('');
  const [medDrug, setMedDrug] = useState('');
  const [medNotes, setMedNotes] = useState('');
  const [medErr, setMedErr] = useState('');
  const [medSuccess, setMedSuccess] = useState('');

  // Attachments Drag & Drop State
  const [attachments, setAttachments] = useState<ClinicalAttachment[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [attachNote, setAttachNote] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    processFiles(files);
  };

  const processFiles = (files: FileList) => {
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const newAttachment: ClinicalAttachment = {
          id: 'att_' + Math.random().toString(36).substring(2, 9),
          fileName: file.name,
          fileType: file.type,
          uploadDate: new Date().toISOString().split('T')[0],
          dataUrl: reader.result as string,
          note: attachNote.trim() || undefined
        };
        setAttachments((prev) => [...prev, newAttachment]);
        setAttachNote('');
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      processFiles(e.dataTransfer.files);
    }
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handleVacSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setVacErr('');
    setVacSuccess('');

    if (!vacName.trim()) {
      setVacErr(lang === 'en' ? 'Please select or enter a vaccine name.' : 'Vui lòng điền tên vắc-xin.');
      return;
    }

    onAddVaccination({
      date: vacDate,
      vaccineName: vacName.trim(),
      dose: vacDose,
      fever: vacFever,
      duration: vacFever !== 'none' ? vacDuration : undefined,
      anaphylaxis: vacAnaphylaxis,
      nextDoseDate: vacNextDate || undefined,
      notes: vacNotes.trim() || undefined
    });

    setVacName('');
    setVacNotes('');
    setVacDuration('');
    setVacAnaphylaxis(false);
    setVacNextDate('');
    setVacSuccess(lang === 'en' ? 'Vaccination entry logged successfully!' : 'Đã ghi chép thông tin cữ tiêm thành công!');
    setTimeout(() => setVacSuccess(''), 2500);
  };

  const handleMedSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMedErr('');
    setMedSuccess('');

    if (!medDiagnosis.trim()) {
      setMedErr(lang === 'en' ? 'Please enter a diagnostic reason.' : 'Vui lòng điền chẩn đoán / lý do khám.');
      return;
    }
    if (!medDrug.trim()) {
      setMedErr(lang === 'en' ? 'Please enter prescribed medications.' : 'Vui lòng ghi thuốc và cách xử trí.');
      return;
    }

    onAddMedical({
      date: medDate,
      diagnosis: medDiagnosis.trim(),
      medication: medDrug.trim(),
      notes: medNotes.trim() || undefined,
      attachments: attachments.length > 0 ? attachments : undefined
    });

    setMedDiagnosis('');
    setMedDrug('');
    setMedNotes('');
    setAttachments([]);
    setMedSuccess(lang === 'en' ? 'Clinic visit and attachments logged!' : 'Đã lưu lịch sử bệnh và tài liệu đính kèm thành công!');
    setTimeout(() => setMedSuccess(''), 2500);
  };

  // Age in months calculation helper for vaccine recommendation comparison
  const getBabyAgeMonths = () => {
    if (!babyBirthDate) return 0;
    const birth = new Date(babyBirthDate);
    const now = new Date();
    const yearsDiff = now.getFullYear() - birth.getFullYear();
    const monthsDiff = now.getMonth() - birth.getMonth();
    return yearsDiff * 12 + monthsDiff;
  };

  const babyAgeMonths = getBabyAgeMonths();

  // Filter recommendations based on filter state
  const getFilteredWHOList = () => {
    return WHO_RECOMMENDED_SCHEDULE.filter((rec) => {
      const isLogged = vaccinationLogs.some((log) => 
        rec.keywords.some((kw) => log.vaccineName.toLowerCase().includes(kw))
      );

      if (whoFilter === 'completed') return isLogged;
      if (whoFilter === 'due') return !isLogged && babyAgeMonths >= rec.minAgeMonths;
      if (whoFilter === 'upcoming') return !isLogged && babyAgeMonths < rec.minAgeMonths;
      return true; // all
    });
  };

  const filteredWHOList = getFilteredWHOList();

  return (
    <div className="space-y-6" id="health-tracker">
      {/* Subtab navigation */}
      <div className="flex border-b border-slate-200 bg-slate-50 p-1.5 rounded-t-2xl gap-1">
        <button
          onClick={() => setSubTab('vaccination')}
          className={`flex-1 py-3 text-xs font-bold transition-all rounded-xl cursor-pointer flex items-center justify-center gap-2 ${
            subTab === 'vaccination'
              ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white shadow-xs font-extrabold'
              : 'text-slate-600 hover:text-slate-800 hover:bg-white/50'
          }`}
        >
          <Syringe className="w-4 h-4" />
          <span>🛡️ {t.vaccination}</span>
        </button>
        <button
          onClick={() => setSubTab('medical')}
          className={`flex-1 py-3 text-xs font-bold transition-all rounded-xl cursor-pointer flex items-center justify-center gap-2 ${
            subTab === 'medical'
              ? 'bg-gradient-to-r from-pink-300 to-rose-300 text-white shadow-xs font-extrabold'
              : 'text-slate-600 hover:text-slate-800 hover:bg-white/50'
          }`}
        >
          <Stethoscope className="w-4 h-4" />
          <span>📖 {t.medicalJournal}</span>
        </button>
      </div>

      <div className="bg-white rounded-b-2xl border-x border-b border-slate-200 shadow-sm p-6">
        {/* TAB 1: WHO VACCINATION ENGINE */}
        {subTab === 'vaccination' && (
          <div className="space-y-8 animate-fade-in">
            {/* Recommendation vaccine cards grid */}
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-sm font-bold font-serif text-slate-800 flex items-center gap-1.5">
                    🏰 <Sparkles className="w-4 h-4 text-rose-400 animate-pulse" /> {t.whoRecommends}
                  </h3>
                  <p className="text-xs text-slate-400 font-medium italic mt-0.5">✨ {t.vaccineDesc}</p>
                </div>

                {/* Filter WHO recommendation chips */}
                <div className="flex flex-wrap gap-1.5 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                  {[
                    { id: 'all', label: t.filterAll },
                    { id: 'due', label: t.filterDue },
                    { id: 'upcoming', label: t.filterUpcoming },
                    { id: 'completed', label: t.filterDone }
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setWhoFilter(f.id as any)}
                      className={`px-2.5 py-1 text-[10px] font-bold rounded transition-all cursor-pointer whitespace-nowrap ${
                        whoFilter === f.id
                          ? 'bg-white text-slate-800 shadow-xs'
                          : 'text-slate-500 hover:text-slate-850'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Shaded Horizontal slider for vaccine schedule */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredWHOList.map((rec) => {
                  const isDone = vaccinationLogs.some((log) => 
                    rec.keywords.some((kw) => log.vaccineName.toLowerCase().includes(kw))
                  );
                  const isDueNow = !isDone && babyAgeMonths === rec.minAgeMonths;
                  const isOverdue = !isDone && babyAgeMonths > rec.minAgeMonths;

                  return (
                    <div
                      key={rec.id}
                      onClick={() => setVacName(lang === 'en' ? rec.nameEn : rec.nameVi)}
                      className={`p-4 rounded-xl border transition-all text-left flex flex-col justify-between h-40 cursor-pointer ${
                        isDone
                          ? 'border-slate-150 bg-slate-50/50 opacity-75'
                          : isOverdue
                          ? 'border-rose-200 bg-white hover:border-rose-300 shadow-2xs'
                          : 'border-slate-200 bg-white hover:border-slate-350 shadow-2xs'
                      }`}
                    >
                      <div>
                        <div className="flex justify-between items-start">
                          <span className={`text-[9px] font-bold font-mono px-1.5 py-0.5 rounded uppercase ${
                            isDone ? 'bg-slate-200 text-slate-700' : isOverdue ? 'bg-rose-100 text-rose-800 border border-rose-200 animate-pulse' : isDueNow ? 'bg-amber-100 text-amber-800 border border-amber-200' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {rec.minAgeMonths === 0 ? (lang === 'en' ? "Newborn" : "Sơ sinh") : `${rec.minAgeMonths} ${lang === 'en' ? "mos" : "tháng"}`}
                          </span>
                          <span className="text-[10px] font-bold text-slate-450 font-mono">
                            {lang === 'en' ? rec.doseNameEn : rec.doseNameVi}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-800 mt-2.5 line-clamp-1">{lang === 'en' ? rec.nameEn : rec.nameVi}</h4>
                        <p className="text-[10px] text-slate-450 mt-1 line-clamp-2 leading-relaxed">{lang === 'en' ? rec.targetEn : rec.targetVi}</p>
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t border-slate-100/40">
                        <span className="text-[9px] font-semibold text-slate-450">WHO Standards</span>
                        {isDone ? (
                          <span className="text-[9px] font-bold text-slate-500 font-mono">✅ {lang === 'en' ? "COMPLETED" : "ĐÃ TIÊM"}</span>
                        ) : isOverdue ? (
                          <span className="text-[9px] font-bold text-rose-500 font-mono">⚠️ {lang === 'en' ? "OVERDUE" : "TRỄ LỊCH"}</span>
                        ) : isDueNow ? (
                          <span className="text-[9px] font-bold text-amber-500 font-mono">⚠️ {lang === 'en' ? "DUE NOW" : "ĐẾN LỊCH"}</span>
                        ) : (
                          <span className="text-[9px] font-bold text-slate-400 font-mono">{lang === 'en' ? "UPCOMING" : "SẮP ĐẾN"}</span>
                        )}
                      </div>
                    </div>
                  );
                })}

                {filteredWHOList.length === 0 && (
                  <div className="col-span-full py-10 border border-dashed border-slate-200 rounded-xl text-center text-xs text-slate-400">
                    {lang === 'en' ? "No recommendations match this filter." : "Không có vắc-xin khuyến cáo nào phù hợp với bộ lọc."}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-slate-100">
              {/* Add vaccination record form */}
              <div className="lg:col-span-5">
                <form onSubmit={handleVacSubmit} className="space-y-4 bg-slate-50/20 p-5 rounded-xl border border-slate-100">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest font-mono flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5 text-slate-500" /> {t.vaccination}
                  </h3>

                  {vacErr && (
                    <div className="p-3 text-[11px] bg-red-50 text-red-600 rounded-lg border border-red-100 flex items-start gap-1.5">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{vacErr}</span>
                    </div>
                  )}

                  {vacSuccess && (
                    <div className="p-2.5 text-[11px] bg-slate-100 text-slate-800 rounded-lg border border-slate-200 flex items-center gap-1.5 font-bold">
                      <Check className="w-4 h-4 text-slate-650 shrink-0" />
                      <span>{vacSuccess}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 font-mono uppercase tracking-widest">{t.vaccineDate}</label>
                    <input
                      type="date"
                      required
                      value={vacDate}
                      onChange={(e) => setVacDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-800 text-slate-850 font-medium"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1.5 font-mono uppercase tracking-widest">{t.vaccineNameLabel}</label>
                      <input
                        type="text"
                        required
                        placeholder={lang === 'en' ? "e.g., BCG Tuberculosis" : "Ví dụ: BCG Lao"}
                        value={vacName}
                        onChange={(e) => setVacName(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1.5 font-mono uppercase tracking-widest">{t.dose}</label>
                      <input
                        type="text"
                        required
                        placeholder="Mũi 1 / Nhắc lại"
                        value={vacDose}
                        onChange={(e) => setVacDose(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 bg-white p-3 rounded-lg border border-slate-100">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 mb-1 font-mono uppercase">{t.postFever}</label>
                      <select
                        value={vacFever}
                        onChange={(e: any) => setVacFever(e.target.value)}
                        className="w-full p-1 text-[11px] rounded border border-slate-200 focus:outline-none"
                      >
                        <option value="none">{t.feverNone}</option>
                        <option value="mild">{t.feverMild}</option>
                        <option value="high">{t.feverHigh}</option>
                      </select>
                    </div>

                    {vacFever !== 'none' && (
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 mb-1 font-mono uppercase">{t.feverDuration}</label>
                        <input
                          type="text"
                          placeholder="Ví dụ: 1 ngày"
                          value={vacDuration}
                          onChange={(e) => setVacDuration(e.target.value)}
                          className="w-full p-1 text-[11px] rounded border border-slate-200 focus:outline-none"
                        />
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="anaphylaxis"
                      checked={vacAnaphylaxis}
                      onChange={(e) => setVacAnaphylaxis(e.target.checked)}
                      className="w-4 h-4 text-slate-900 border-slate-300 rounded focus:ring-slate-800 cursor-pointer"
                    />
                    <label htmlFor="anaphylaxis" className="text-xs font-semibold text-slate-700 select-none cursor-pointer">
                      {lang === 'en' ? "Anaphylactic reaction occurred" : "Có phản ứng phản vệ nguy hiểm"}
                    </label>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 font-mono uppercase tracking-widest">{t.nextDoseDate}</label>
                    <input
                      type="date"
                      value={vacNextDate}
                      onChange={(e) => setVacNextDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 font-mono uppercase tracking-widest">{t.detailsNotes}</label>
                    <textarea
                      value={vacNotes}
                      onChange={(e) => setVacNotes(e.target.value)}
                      placeholder={lang === 'en' ? "e.g., Hospital VNVC, paracetamol prescribed..." : "Địa điểm tiêm VNVC, dặn dò uống paracetamol..."}
                      rows={2}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none resize-none leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 active:translate-y-0.5 cursor-pointer"
                  >
                    {t.saveRoutine}
                  </button>
                </form>
              </div>

              {/* Vaccination list history */}
              <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 font-mono">{t.foodHistory}</h4>
                  {vaccinationLogs.length > 0 ? (
                    <div className="max-h-[350px] overflow-y-auto divide-y divide-slate-100 pr-1">
                      {vaccinationLogs.sort((a,b) => b.date.localeCompare(a.date)).map((log) => (
                        <div key={log.id} className="py-3 px-1.5 flex items-start justify-between gap-3 group">
                          <div className="flex items-start gap-3">
                            <div className="p-2 rounded-lg bg-slate-100 text-slate-600 mt-0.5 shrink-0">
                              <Syringe className="w-3.5 h-3.5" />
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-semibold text-xs text-slate-900">{log.vaccineName}</span>
                                <span className="text-[9px] font-bold font-mono bg-slate-100 text-slate-550 px-1.5 py-0.5 rounded uppercase">
                                  {log.dose}
                                </span>
                                {log.anaphylaxis && (
                                  <span className="text-[9px] font-bold bg-red-100 text-red-750 px-1.5 py-0.5 rounded animate-pulse">
                                    🚨 PHẢN VỆ
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500 flex items-center gap-3 flex-wrap font-mono">
                                <span>📅 {new Date(log.date).toLocaleDateString('vi-VN')}</span>
                                <span>&bull; Sốt: {
                                  log.fever === 'none' ? t.feverNone : log.fever === 'mild' ? `${t.feverMild} (${log.duration})` : `${t.feverHigh} (${log.duration})`
                                }</span>
                              </div>
                              
                              {log.nextDoseDate && (
                                <div className="text-[10px] font-semibold text-slate-600 flex items-center gap-1 font-sans">
                                  <Clock className="w-3 h-3 text-slate-400" />
                                  <span>{lang === 'en' ? "Next Dose Date" : "Lịch hẹn tiếp theo"}: <span className="font-bold underline text-slate-800">{new Date(log.nextDoseDate).toLocaleDateString('vi-VN')}</span></span>
                                </div>
                              )}

                              {log.notes && (
                                <p className="text-[11px] text-slate-500 italic">
                                  &ldquo;{log.notes}&rdquo;
                                </p>
                              )}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onDeleteVaccination(log.id)}
                            className="p-1 text-slate-350 hover:text-slate-800 rounded hover:bg-slate-50 transition-all cursor-pointer inline-flex ml-2"
                            title="Xóa"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-12 text-center text-xs text-slate-400 bg-slate-50/20 border border-dashed border-slate-100 rounded-xl">
                      {lang === 'en' ? "No vaccination records yet. Consult WHO standards above." : "Mẹ chưa ghi chép cữ tiêm nào cho con. Tham khảo bảng khuyến cáo và ghi nhận cữ tiêm phía trên nhé!"}
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-[11px] leading-relaxed text-slate-500">
                  <span className="font-bold text-slate-700 text-xs block mb-1">💡 {lang === 'en' ? "WHO Post-Vaccine Care Tips" : "Hướng dẫn chăm sóc của WHO sau tiêm chủng"}:</span>
                  {lang === 'en' 
                    ? "1. Monitor injection site and body temperature continuously for 24 hours.\n2. Apply cool compresses (avoid extreme heat/cold or folk leaves) for swelling.\n3. Keep baby well-hydrated with breastmilk or soft meals.\n4. Call your doctor immediately for high fevers unresponsive to medication, convulsions, or blue lips."
                    : "1. Theo dõi vết tiêm và thân nhiệt của bé liên tục trong 24 giờ.\n2. Chườm mát (không chườm lạnh/nóng/đắp thuốc lạ) vào vết tiêm cho bé giảm sưng nề.\n3. Cho bé mặc quần áo mỏng mềm, bú nhiều sữa hoặc ăn dặm đồ lỏng ấm dễ tiêu.\n4. Đưa bé đi khám ngay nếu sốt cao liên tục không giảm khi uống thuốc hạ sốt, co giật, khóc thét kéo dài trên 3 tiếng, khó thở hoặc tím tái môi!"}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MEDICAL CHECKUP & CLINICAL ATTACHMENTS */}
        {subTab === 'medical' && (
          <div className="space-y-8 animate-fade-in">
            {/* Medical disclaimer header */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-2.5 text-[11px] text-slate-500 leading-normal shadow-[0_1px_4px_rgba(0,0,0,0.01)]">
              <ShieldAlert className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-slate-800 block text-xs">{lang === 'en' ? "Clinical Disclaimer" : "Lưu ý Pháp lý Y khoa"}</span>
                <p className="mt-0.5">
                  {lang === 'en'
                    ? "NANNY is a child health tracker dashboard. It securely stores medical records and test charts, but NEVER analyzes clinical reports for diagnosis or treatment. Always consult clinical doctors for prescriptions."
                    : "NANNY là bảng theo dõi chỉ số sức khỏe của trẻ. Hệ thống lưu trữ an toàn hồ sơ bệnh và phiếu xét nghiệm khoa học, nhưng TUYỆT ĐỐI không phân tích biểu đồ xét nghiệm lâm sàng để chẩn đoán bệnh hoặc ra phác đồ điều trị. Bố mẹ bắt buộc phải hỏi ý kiến bác sĩ chuyên môn."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Register checkup and attachments */}
              <div className="lg:col-span-5 space-y-5">
                <form onSubmit={handleMedSubmit} className="space-y-4 bg-slate-50/20 p-5 rounded-xl border border-slate-100">
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest font-mono flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5 text-slate-500" /> {lang === 'en' ? "Record Clinical Event" : "Ghi nhận khám bệnh / ốm"}
                  </h3>

                  {medErr && (
                    <div className="p-3 text-[11px] bg-red-50 text-red-600 rounded-lg border border-red-100 flex items-start gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{medErr}</span>
                    </div>
                  )}

                  {medSuccess && (
                     <div className="p-2.5 text-[11px] bg-slate-100 text-slate-800 rounded-lg border border-slate-200 flex items-center gap-1.5 font-bold">
                      <Check className="w-4 h-4 text-slate-650 shrink-0" />
                      <span>{medSuccess}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 font-mono uppercase tracking-widest">{lang === 'en' ? "Event Date" : "Thời gian khám / bị ốm"}</label>
                    <input
                      type="date"
                      required
                      value={medDate}
                      onChange={(e) => setMedDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 font-mono uppercase tracking-widest">{lang === 'en' ? "Diagnosis / Reason" : "Chẩn đoán / Lý do khám"}</label>
                    <input
                      type="text"
                      required
                      placeholder={lang === 'en' ? "e.g., Upper respiratory infection" : "Ví dụ: Viêm đường hô hấp trên / Sốt mọc răng"}
                      value={medDiagnosis}
                      onChange={(e) => setMedDiagnosis(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-800 text-slate-800 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 font-mono uppercase tracking-widest">{lang === 'en' ? "Prescribed Meds / Plan" : "Thuốc và Cách xử trí"}</label>
                    <textarea
                      required
                      rows={3}
                      placeholder={lang === 'en' ? "e.g., Hapacol 150 paracetamol every 6 hours..." : "Ví dụ: Siro hạ sốt Hapacol 150 (uống khi sốt trên 38.5 độ C), Nước muối kháng viêm Pháp nhỏ mũi 3 lần/ngày."}
                      value={medDrug}
                      onChange={(e) => setMedDrug(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none resize-none text-slate-800 leading-relaxed font-medium"
                    />
                  </div>

                  {/* Drag-and-drop file clinical attachment uploader */}
                  <div className="space-y-3.5 bg-white p-3.5 rounded-xl border border-slate-200">
                    <label className="block text-[10px] font-bold text-slate-400 font-mono uppercase tracking-wider">{lang === 'en' ? "Attach Clinical Files" : "Đính kèm phiếu xét nghiệm / bệnh"}</label>
                    
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-all ${
                        isDragging ? 'border-rose-500 bg-rose-50/30' : 'border-slate-200 hover:border-rose-350 bg-slate-50/20'
                      }`}
                    >
                      <Upload className="w-5 h-5 mx-auto text-slate-400 mb-1.5" />
                      <p className="text-[11px] text-slate-600 font-semibold">{lang === 'en' ? "Drag & drop report files, or click to browse" : "Kéo thả file phiếu xét nghiệm, hoặc bấm để tìm kiếm"}</p>
                      <p className="text-[9.5px] text-slate-450 mt-1">Accepts PNG, JPG, PDF up to 10MB</p>
                      <input
                        type="file"
                        multiple
                        onChange={handleFileUpload}
                        className="hidden"
                        id="clinical-file-input"
                      />
                      <label htmlFor="clinical-file-input" className="mt-2 inline-block px-3 py-1 bg-gradient-to-r from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400 text-white text-[10px] font-bold rounded cursor-pointer">{lang === 'en' ? "Select Files" : "Chọn tệp tin"}</label>
                    </div>

                    {/* Temporary notes for attachments */}
                    {attachments.length > 0 && (
                      <div className="space-y-2 border-t border-slate-100 pt-3">
                        <label className="block text-[9px] font-bold text-slate-450 font-mono uppercase">{lang === 'en' ? "Attachment Annotation Notes:" : "Ghi chú tài liệu đính kèm:"}</label>
                        <input
                          type="text"
                          placeholder={lang === 'en' ? "e.g., Blood count chart or stool biochemistry report..." : "Ví dụ: Phiếu đun huyết học, đơn thuốc của bác sĩ..."}
                          value={attachNote}
                          onChange={(e) => setAttachNote(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-200"
                        />

                        <div className="space-y-1.5">
                          {attachments.map((file) => (
                            <div key={file.id} className="flex items-center justify-between p-2 bg-slate-50 rounded border border-slate-150 text-[11px] text-slate-600">
                              <div className="flex items-center gap-1.5 truncate">
                                <FileText className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                <span className="truncate font-semibold text-slate-800">{file.fileName}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeAttachment(file.id)}
                                className="text-red-500 hover:underline text-[10px] font-bold cursor-pointer"
                              >
                                {lang === 'en' ? "Remove" : "Gỡ"}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1.5 font-mono uppercase tracking-widest">{lang === 'en' ? "Additional Follow-up Notes" : "Ghi chú bổ sung (Tái khám/Triệu chứng)"}</label>
                    <input
                      type="text"
                      placeholder={lang === 'en' ? "e.g., Next checkup in 3 days..." : "Ví dụ: Bé ăn ít váng sữa hơn, tái khám sau 3 ngày."}
                      value={medNotes}
                      onChange={(e) => setMedNotes(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 px-4 bg-gradient-to-r from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 active:translate-y-0.5 cursor-pointer font-sans"
                  >
                    {lang === 'en' ? "Save Medical Log" : "Lưu lịch sử khám bệnh"}
                  </button>
                </form>
              </div>

              {/* List of checkups and attachments */}
              <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <div className="flex justify-between items-center bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-1.5 text-xs text-slate-700 font-semibold">
                      <Stethoscope className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{lang === 'en' ? "Total recorded clinical events:" : "Tổng số lần ốm / khám bệnh ghi nhận:"}</span>
                    </div>
                    <span className="font-bold text-xs bg-white text-slate-800 px-2.5 py-0.5 rounded border border-slate-200 font-mono">
                      {medicalLogs.length} {lang === 'en' ? "times" : "lần"}
                    </span>
                  </div>

                  {/* Medical list of logs */}
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 font-mono">{lang === 'en' ? "Clinical Timeline History" : "Dòng lịch sử khám bệnh"}</h4>
                    {medicalLogs.length > 0 ? (
                      <div className="max-h-[350px] overflow-y-auto divide-y divide-slate-100 pr-1 space-y-0.5">
                        {medicalLogs.sort((a,b) => b.date.localeCompare(a.date)).map((log, index, array) => {
                          const chronologicalIndex = array.length - index;
                          return (
                            <div key={log.id} className="py-3 px-1.5 flex items-start justify-between gap-3 group">
                              <div className="flex items-start gap-3 w-[90%]">
                                <div className="p-2 rounded-lg bg-slate-100 text-slate-600 mt-0.5 shrink-0">
                                  <Stethoscope className="w-3.5 h-3.5" />
                                </div>
                                <div className="space-y-1 w-full">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="font-bold text-xs text-slate-900">{log.diagnosis}</span>
                                    <span className="text-[9px] font-bold font-mono bg-rose-500 text-white px-1.5 py-0.5 rounded">
                                      {lang === 'en' ? `CASE #${log.illnessCount || chronologicalIndex}` : `LẦN ${log.illnessCount || chronologicalIndex}`}
                                    </span>
                                  </div>
                                  <div className="text-[11px] text-slate-500 font-mono">
                                    📅 {new Date(log.date).toLocaleDateString('vi-VN')}
                                  </div>
                                  
                                  <p className="text-xs text-slate-700 mt-1 pl-2.5 border-l-2 border-slate-205 leading-relaxed bg-slate-50/50 p-2 rounded">
                                    <span className="font-bold text-slate-800 block text-[10px] uppercase font-mono tracking-wider mb-0.5">{lang === 'en' ? "Prescribed medicine:" : "Thuốc được chỉ định:"}</span>
                                    {log.medication}
                                  </p>

                                  {log.notes && (
                                    <p className="text-[11px] text-slate-500 italic pl-1">
                                      &bull; {lang === 'en' ? "Notes" : "Ghi chú"}: &ldquo;{log.notes}&rdquo;
                                    </p>
                                  )}

                                  {/* Render Clinical Attachments list for this log */}
                                  {log.attachments && log.attachments.length > 0 && (
                                    <div className="mt-2.5 space-y-1.5 bg-slate-100/50 p-3 rounded-xl border border-slate-150/40">
                                      <span className="block text-[9px] font-bold text-slate-450 uppercase font-mono tracking-wider">{lang === 'en' ? "Attached Clinical Sheets" : "Phiếu xét nghiệm lâm sàng đính kèm"} ({log.attachments.length}):</span>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {log.attachments.map((att) => (
                                          <div key={att.id} className="p-2 bg-white rounded-lg border border-slate-200 flex flex-col justify-between">
                                            <div className="flex items-center gap-1.5 truncate">
                                              <FileText className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                              <div className="truncate">
                                                <span className="block text-[10.5px] font-semibold text-slate-800 truncate">{att.fileName}</span>
                                                <span className="block text-[8px] text-slate-400 font-mono uppercase">{att.uploadDate}</span>
                                              </div>
                                            </div>

                                            {/* Preview Base64 Image */}
                                            {att.fileType.startsWith('image/') && att.dataUrl && (
                                              <div className="mt-2 relative group overflow-hidden rounded border border-slate-100 h-20 w-full bg-slate-50 flex items-center justify-center">
                                                <img src={att.dataUrl} alt={att.fileName} className="object-cover h-full w-full" referrerPolicy="no-referrer" />
                                              </div>
                                            )}

                                            {att.note && (
                                              <p className="text-[9px] text-slate-500 italic mt-1 line-clamp-1">&ldquo;{att.note}&rdquo;</p>
                                            )}

                                            <a
                                              href={att.dataUrl}
                                              download={att.fileName}
                                              className="mt-2 py-1 bg-slate-100 hover:bg-slate-200 transition-all rounded text-[9.5px] font-bold text-center text-slate-700 flex items-center justify-center gap-1 cursor-pointer"
                                            >
                                              <Download className="w-3 h-3" />
                                              <span>Download</span>
                                            </a>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() => onDeleteMedical(log.id)}
                                className="p-1 text-slate-350 hover:text-slate-850 rounded hover:bg-slate-50 transition-all cursor-pointer inline-flex ml-2 shrink-0"
                                title="Xóa"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="py-12 text-center text-xs text-slate-400 bg-slate-50/20 border border-dashed border-slate-100 rounded-xl">
                        {lang === 'en' ? "The baby is perfectly healthy! No medical journals recorded yet." : "Con hoàn toàn khỏe mạnh ngon giấc! Chưa có ghi nhận lịch sử lần khám bệnh nào của con."}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-[11px] leading-relaxed text-slate-500">
                  <span className="font-bold text-slate-700 text-xs block mb-1">💡 {lang === 'en' ? "Important Medical Guidance" : "Lưu ý quan trọng cho bố mẹ khi dùng thuốc"}:</span>
                  {lang === 'en'
                    ? "1. Never self-prescribe antibiotics or steroid products to young children without consulting clinical pediatric doctors first.\n2. Strictly adhere to drug schedules and do NOT double dose fever reducer medication.\n3. Detailed diaries speed up accurate pediatrician diagnoses on follow-ups."
                    : "1. Không bao giờ tự ý kê thuốc kháng sinh hay các loại thuốc corticoid nặng cho trẻ khi chưa được bác sĩ khám và chỉ định chính thức!\n2. Tuyệt đối tuân thủ lịch uống thuốc, không tự gấp đôi liều hạ sốt nếu thấy bé vẫn sốt (hạ sốt Paracetamol cách từ 4-6 tiếng, Ibuprofen cách ít nhất 6 tiếng).\n3. Ghi chép chính xác dòng lịch sử này giúp bác sĩ chẩn đoán thông minh hơn trong các đợt phát bệnh tiếp theo."}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Embedded Contextual AI Assistant (Completely Integrated!) */}
      <div className="mt-6">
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
          onAddVaccinationLog={onAddVaccination}
          onAddMedicalLog={onAddMedical}
          context="health"
        />
      </div>
    </div>
  );
}
