import React, { useState } from 'react';
import { BabyInfo, GrowthLog, RoutineLog, FoodLog, VaccinationLog, MedicalLog } from '../types';
import { WHO_STANDARDS, calculateAgeInMonths } from '../data/whoStandards';
import { translations, Language } from '../lib/i18n';
import { LineChart, Plus, Trash2, TrendingUp, AlertCircle, CheckCircle2, Award } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart as RechartsLineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import AIAssistant from './AIAssistant';

interface GrowthChartProps {
  lang: Language;
  babyInfo: BabyInfo;
  growthLogs: GrowthLog[];
  onAddLog: (log: Omit<GrowthLog, 'id'>) => void;
  onDeleteLog: (id: string) => void;
  // AI Context Support
  routineLogs: RoutineLog[];
  foodLogs: FoodLog[];
  vaccinationLogs: VaccinationLog[];
  medicalLogs: MedicalLog[];
  onAddRoutineLog: (log: Omit<RoutineLog, 'id'>) => void;
  onAddFoodLog: (log: Omit<FoodLog, 'id'>) => void;
  onAddVaccinationLog: (log: Omit<VaccinationLog, 'id'>) => void;
  onAddMedicalLog: (log: Omit<MedicalLog, 'id'>) => void;
}

type ChartTab = 'weight' | 'height' | 'head';

export default function GrowthChart({
  lang,
  babyInfo,
  growthLogs,
  onAddLog,
  onDeleteLog,
  routineLogs,
  foodLogs,
  vaccinationLogs,
  medicalLogs,
  onAddRoutineLog,
  onAddFoodLog,
  onAddVaccinationLog,
  onAddMedicalLog
}: GrowthChartProps) {
  const t = translations[lang];
  const [activeTab, setActiveTab] = useState<ChartTab>('weight');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [headCircumference, setHeadCircumference] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const whoData = babyInfo.gender === 'boy' ? WHO_STANDARDS.boy : WHO_STANDARDS.girl;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    const w = parseFloat(weight);
    const h = parseFloat(height);
    const hc = headCircumference ? parseFloat(headCircumference) : undefined;

    if (isNaN(w) || w <= 0) {
      setErrorMessage(lang === 'en' ? 'Please enter a valid weight (greater than 0).' : 'Vui lòng nhập cân nặng hợp lệ (lớn hơn 0).');
      return;
    }
    if (isNaN(h) || h <= 0) {
      setErrorMessage(lang === 'en' ? 'Please enter a valid height (greater than 0).' : 'Vui lòng nhập chiều cao hợp lệ (lớn hơn 0).');
      return;
    }
    if (hc !== undefined && (isNaN(hc) || hc <= 0)) {
      setErrorMessage(lang === 'en' ? 'Please enter a valid head circumference (greater than 0).' : 'Vui lòng nhập vòng đầu hợp lệ (lớn hơn 0).');
      return;
    }

    const calculatedAge = calculateAgeInMonths(babyInfo.birthDate, date);
    
    // Warn if calculatedAge is negative
    if (new Date(date) < new Date(babyInfo.birthDate)) {
      setErrorMessage(lang === 'en' ? 'Measurement date cannot be before baby\'s birth date.' : 'Ngày đo không được trước ngày sinh của bé.');
      return;
    }

    onAddLog({
      date,
      ageInMonths: calculatedAge,
      weight: w,
      height: h,
      headCircumferenceCm: hc
    });

    setWeight('');
    setHeight('');
    setHeadCircumference('');
  };

  // Sort logs by age/date for logical connection in chart
  const sortedLogs = [...growthLogs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const yMin = activeTab === 'weight' ? 2 : activeTab === 'height' ? 40 : 30;
  const yMax = activeTab === 'weight' ? 14 : activeTab === 'height' ? 85 : 52;

  const width = 600;
  const heightDim = 320;
  const padding = { top: 20, right: 30, bottom: 45, left: 45 };
  const xMax = 12;

  const getX = (age: number) => {
    return padding.left + (age / xMax) * (width - padding.left - padding.right);
  };

  const getY = (value: number) => {
    const scale = heightDim - padding.top - padding.bottom;
    const pct = (value - yMin) / (yMax - yMin);
    return heightDim - padding.bottom - pct * scale;
  };

  const getLogValue = (log: GrowthLog) => {
    return activeTab === 'weight' ? log.weight : activeTab === 'height' ? log.height : log.headCircumferenceCm;
  };

  const getStandardValue = (pt: (typeof whoData)[number], key: 'min' | 'median' | 'max') => {
    if (activeTab === 'weight') return key === 'min' ? pt.weightMin : key === 'median' ? pt.weightMedian : pt.weightMax;
    if (activeTab === 'height') return key === 'min' ? pt.heightMin : key === 'median' ? pt.heightMedian : pt.heightMax;
    return key === 'min' ? (pt.headMin || 32) : key === 'median' ? (pt.headMedian || 40) : (pt.headMax || 48);
  };

  const chartData = Array.from(new Set([
    ...whoData.map((pt) => pt.ageInMonths),
    ...sortedLogs.map((log) => log.ageInMonths)
  ]))
    .sort((a, b) => a - b)
    .map((age) => {
      const standard = whoData.reduce((closest, current) => {
        return Math.abs(current.ageInMonths - age) < Math.abs(closest.ageInMonths - age) ? current : closest;
      }, whoData[0]);
      const matchingLog = sortedLogs.find((log) => log.ageInMonths === age);

      return {
        age,
        lower: getStandardValue(standard, 'min'),
        median: getStandardValue(standard, 'median'),
        upper: getStandardValue(standard, 'max'),
        baby: matchingLog ? getLogValue(matchingLog) : undefined
      };
    });

  const generatePath = (standardKey: 'Min' | 'Median' | 'Max') => {
    return whoData.map((pt) => {
      const val = standardKey === 'Min'
        ? getStandardValue(pt, 'min')
        : standardKey === 'Median'
          ? getStandardValue(pt, 'median')
          : getStandardValue(pt, 'max');
      return `${getX(pt.ageInMonths)},${getY(val)}`;
    }).join(' L ');
  };

  const pathMin = generatePath('Min');
  const pathMedian = generatePath('Median');
  const pathMax = generatePath('Max');

  const babyLogPath = sortedLogs.length > 0
    ? sortedLogs.map((log) => {
        const val = getLogValue(log);
        return val !== undefined ? `${getX(log.ageInMonths)},${getY(val)}` : '';
      }).filter(Boolean).join(' L ')
    : '';

  // Get status recommendation for latest baby log
  const getGrowthStatus = () => {
    if (growthLogs.length === 0) return null;
    const latest = sortedLogs[sortedLogs.length - 1];
    
    // Find closest WHO age index standard
    const closestAgeIndex = Math.min(Math.round(latest.ageInMonths), 12);
    const standard = whoData[closestAgeIndex];

    const currentVal = activeTab === 'weight' ? latest.weight : activeTab === 'height' ? latest.height : latest.headCircumferenceCm;
    if (currentVal === undefined) return null;

    let minVal = 0;
    let maxVal = 0;
    let medianVal = 0;

    if (activeTab === 'weight') {
      minVal = standard.weightMin;
      maxVal = standard.weightMax;
      medianVal = standard.weightMedian;
    } else if (activeTab === 'height') {
      minVal = standard.heightMin;
      maxVal = standard.heightMax;
      medianVal = standard.heightMedian;
    } else {
      minVal = standard.headMin || 32;
      maxVal = standard.headMax || 48;
      medianVal = standard.headMedian || 40;
    }

    const unit = activeTab === 'weight' ? 'kg' : 'cm';
    const typeLabel = activeTab === 'weight' ? t.weightLabel : activeTab === 'height' ? t.heightLabel : t.headCircumference;

    let statusType: 'normal' | 'low' | 'high' = 'normal';
    let message = '';

    if (currentVal < minVal) {
      statusType = 'low';
      message = t.lowStatus;
    } else if (currentVal > maxVal) {
      statusType = 'high';
      message = t.highStatus;
    } else {
      statusType = 'normal';
      message = t.idealStatus;
    }

    return {
      latestValue: currentVal,
      medianValue: medianVal,
      diffPercent: (((currentVal - medianVal) / medianVal) * 100).toFixed(1),
      statusType,
      message,
      unit,
      typeLabel
    };
  };

  const statusInfo = getGrowthStatus();

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" id="growth-tracker">
      {/* Title block */}
      <div className="p-6 border-b border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1 px-2.5 text-[9px] font-extrabold bg-slate-100 text-slate-600 rounded-full font-mono uppercase border border-slate-200">👑 {t.whoStandard}</span>
            <span className="text-xs font-bold text-slate-400 italic">✨ {lang === 'en' ? "Fairytale Milestone Growth" : "Nhật ký lớn khôn thần tiên"}</span>
          </div>
          <h2 className="text-lg font-bold font-serif text-slate-800 flex items-center gap-1.5 mt-1.5">
            📈 <TrendingUp className="w-4 h-4 text-rose-400 inline-block" /> {t.growthTitle}
          </h2>
        </div>

        {/* Tab switchers */}
        <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200/50 self-start sm:self-auto overflow-x-auto">
          <button
            onClick={() => setActiveTab('weight')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'weight'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {t.weightChart}
          </button>
          <button
            onClick={() => setActiveTab('height')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'height'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {t.heightChart}
          </button>
          <button
            onClick={() => setActiveTab('head')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'head'
                ? 'bg-white text-slate-800 shadow-sm'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {t.headCircumferenceChart}
          </button>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 grid-flow-row-dense lg:grid-cols-12 gap-8">
        {/* Input measurement form */}
        <div className="lg:col-span-4 bg-slate-50 p-5 rounded-xl border border-slate-100 flex flex-col justify-between">
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-slate-500" /> {lang === 'en' ? "Add Metrics" : "Thêm Số Đo Mới"}
            </h3>

            {errorMessage && (
              <div className="p-3 text-[11px] bg-red-50 text-red-600 rounded-lg border border-red-100 flex items-start gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{t.measureDate}</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-800 transition-all text-slate-800"
              />
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{t.weightLabel}</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="Ví dụ: 6.8"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-800 transition-all text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{t.heightLabel}</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder="Ví dụ: 65"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-800 transition-all text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{t.headCircumference} ({lang === 'en' ? "Optional" : "Không bắt buộc"})</label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="Ví dụ: 41.5"
                  value={headCircumference}
                  onChange={(e) => setHeadCircumference(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-800 transition-all text-slate-800"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-gradient-to-r from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 active:translate-y-0.5 cursor-pointer"
            >
              {t.addMeasure}
            </button>
          </form>

          {/* Guidelines info inside sidebar */}
          <div className="mt-6 p-4 rounded-lg bg-white border border-slate-100 text-[11px] text-slate-500 leading-relaxed flex gap-2">
            <AlertCircle className="w-4 h-4 text-slate-450 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-slate-700">{lang === 'en' ? "Guideline Tips:" : "Mẹo định kỳ:"}</p>
              <p className="mt-1">
                {lang === 'en' 
                  ? "The WHO advises measuring your baby at the exact same hour of day each month to draw the most medically accurate progress curves."
                  : "Tổ chức Y tế Thế giới (WHO) khuyên mẹ nên đo chỉ số bé vào cùng một khung giờ cố định định kỳ hàng tháng để có dải biểu đồ so sánh chính xác nhất."}
              </p>
            </div>
          </div>
        </div>

        {/* Chart Screen */}
        <div className="lg:col-span-8 flex flex-col justify-between">
          <div className="h-[300px] min-w-0 rounded-xl border border-slate-100 bg-white p-3 mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsLineChart data={chartData} margin={{ top: 12, right: 18, bottom: 12, left: 0 }}>
                <CartesianGrid stroke="#f1f5f9" strokeDasharray="3 3" />
                <XAxis
                  dataKey="age"
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  tickFormatter={(value) => `${value}${lang === 'en' ? 'm' : 't'}`}
                  type="number"
                  domain={[0, 12]}
                />
                <YAxis domain={[yMin, yMax]} tick={{ fill: '#64748b', fontSize: 11 }} width={36} />
                <Tooltip
                  formatter={(value, name) => {
                    const labels: Record<string, string> = {
                      lower: lang === 'en' ? 'WHO lower range' : 'Ngưỡng dưới WHO',
                      median: lang === 'en' ? 'WHO median' : 'Trung vị WHO',
                      upper: lang === 'en' ? 'WHO upper range' : 'Ngưỡng trên WHO',
                      baby: lang === 'en' ? "Baby's record" : 'Số đo của bé'
                    };
                    const labelName = typeof name === 'string' ? name : String(name);
                    return [`${value} ${activeTab === 'weight' ? 'kg' : 'cm'}`, labels[labelName] || labelName];
                  }}
                  labelFormatter={(value) => lang === 'en' ? `Age ${value} months` : `${value} tháng tuổi`}
                  contentStyle={{ borderRadius: 12, borderColor: '#e2e8f0', fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
                <Line name={lang === 'en' ? 'WHO lower' : 'WHO dưới'} type="monotone" dataKey="lower" stroke="#cbd5e1" strokeDasharray="4 4" dot={false} strokeWidth={1.5} />
                <Line name={lang === 'en' ? 'WHO median' : 'WHO trung vị'} type="monotone" dataKey="median" stroke="#64748b" dot={false} strokeWidth={2} />
                <Line name={lang === 'en' ? 'WHO upper' : 'WHO trên'} type="monotone" dataKey="upper" stroke="#cbd5e1" strokeDasharray="4 4" dot={false} strokeWidth={1.5} />
                <Line name={lang === 'en' ? "Baby's record" : 'Số đo của bé'} type="monotone" dataKey="baby" stroke="#0f172a" strokeWidth={2.5} connectNulls dot={{ r: 4, strokeWidth: 2, fill: '#ffffff' }} activeDot={{ r: 6 }} />
              </RechartsLineChart>
            </ResponsiveContainer>
          </div>
          <div className="overflow-x-auto">
            {/* Custom Interactive SVG Graph */}
            <div className="min-w-[500px] select-none" style={{ position: 'relative' }}>
              <svg viewBox={`0 0 ${width} ${heightDim}`} className="w-full h-auto">
                {/* Background gridlines for Age Months */}
                {Array.from({ length: 13 }).map((_, i) => (
                  <g key={i}>
                    <line
                      x1={getX(i)}
                      y1={padding.top}
                      x2={getX(i)}
                      y2={heightDim - padding.bottom}
                      stroke="#f1f5f9"
                      strokeWidth={1}
                    />
                    <text
                      x={getX(i)}
                      y={heightDim - padding.bottom + 16}
                      fill="#94a3b8"
                      fontSize={11}
                      fontFamily="monospace"
                      textAnchor="middle"
                    >
                      {i}{lang === 'en' ? 'm' : 't'}
                    </text>
                  </g>
                ))}

                {/* Y-axis standard text labels */}
                {Array.from({ length: 5 }).map((_, i) => {
                  const val = yMin + (i * (yMax - yMin)) / 4;
                  return (
                    <g key={i}>
                      <line
                        x1={padding.left}
                        y1={getY(val)}
                        x2={width - padding.right}
                        y2={getY(val)}
                        stroke="#f1f5f9"
                        strokeWidth={1}
                      />
                      <text
                        x={padding.left - 8}
                        y={getY(val) + 4}
                        fill="#94a3b8"
                        fontSize={10}
                        fontFamily="monospace"
                        textAnchor="end"
                      >
                        {val.toFixed(0)}
                      </text>
                    </g>
                  );
                })}

                {/* Legend Guidelines labels in chart */}
                <text x={width - padding.right - 10} y={getY(activeTab === 'weight' ? 12.5 : activeTab === 'height' ? 79 : 47.5)} fill="#94a3b8" fontSize={8.5} fontWeight="bold" textAnchor="end">
                  +2 SD ({lang === 'en' ? "Upper Limit" : "Giới hạn trên"})
                </text>
                <text x={width - padding.right - 10} y={getY(activeTab === 'weight' ? 9.6 : activeTab === 'height' ? 75.7 : 44.2) - 6} fill="#475569" fontSize={8.5} fontWeight="bold" textAnchor="end">
                  Median ({lang === 'en' ? "WHO Standard" : "Chuẩn WHO"})
                </text>
                <text x={width - padding.right - 10} y={getY(activeTab === 'weight' ? 7.8 : activeTab === 'height' ? 71 : 40.8) + 10} fill="#94a3b8" fontSize={8.5} fontWeight="bold" textAnchor="end">
                  -2 SD ({lang === 'en' ? "Lower Limit" : "Giới hạn dưới"})
                </text>

                {/* WHO shaded area band (between min and max) */}
                <path
                  d={`M ${whoData.map(pt => `${getX(pt.ageInMonths)},${getY(activeTab === 'weight' ? pt.weightMin : activeTab === 'height' ? pt.heightMin : (pt.headMin || 32))}`).join(' L ')} 
                      L ${[...whoData].reverse().map(pt => `${getX(pt.ageInMonths)},${getY(activeTab === 'weight' ? pt.weightMax : activeTab === 'height' ? pt.heightMax : (pt.headMax || 48))}`).join(' L ')} Z`}
                  fill="#f1f5f9"
                  fillOpacity={0.65}
                />

                {/* WHO Paths */}
                <path d={`M ${pathMin}`} fill="none" stroke="#cbd5e1" strokeWidth={1} strokeDasharray="3 3" />
                <path d={`M ${pathMedian}`} fill="none" stroke="#64748b" strokeWidth={1.5} />
                <path d={`M ${pathMax}`} fill="none" stroke="#cbd5e1" strokeWidth={1} strokeDasharray="3 3" />

                {/* Baby Log Line */}
                {babyLogPath && (
                  <path
                    d={`M ${babyLogPath}`}
                    fill="none"
                    stroke="#0f172a"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="drop-shadow-sm"
                  />
                )}

                {/* Baby Log Points dots */}
                {sortedLogs.map((log) => {
                  const val = activeTab === 'weight' ? log.weight : activeTab === 'height' ? log.height : log.headCircumferenceCm;
                  if (val === undefined) return null;
                  const x = getX(log.ageInMonths);
                  const y = getY(val);
                  return (
                    <g key={log.id} className="group cursor-pointer">
                      <circle
                        cx={x}
                        cy={y}
                        r={4.5}
                        fill="#0f172a"
                        stroke="#ffffff"
                        strokeWidth={1.5}
                      />
                      <circle
                        cx={x}
                        cy={y}
                        r={10}
                        fill="#0f172a"
                        fillOpacity={0}
                        className="hover:fill-opacity-10 transition-all"
                      />
                      {/* Floating tooltip label inside SVG */}
                      <rect
                        x={x - 25}
                        y={y - 25}
                        width={50}
                        height={16}
                        rx={4}
                        fill="#1e293b"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      />
                      <text
                        x={x}
                        y={y - 14}
                        fill="#ffffff"
                        fontSize={8}
                        fontWeight="bold"
                        textAnchor="middle"
                        className="opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity"
                      >
                        {val} {activeTab === 'weight' ? 'kg' : 'cm'}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Interactive Health Status Summary */}
          {statusInfo ? (
            <div className="mt-4 p-4 rounded-xl border border-slate-100 bg-slate-50/50 text-slate-800">
              <div className="flex items-start gap-3">
                {statusInfo.statusType === 'low' ? (
                  <AlertCircle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                ) : statusInfo.statusType === 'high' ? (
                  <Award className="w-5 h-5 text-slate-700 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-slate-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <h4 className="font-bold text-[10px] uppercase tracking-wider text-slate-400 font-mono">{t.whoAnalysis}</h4>
                  <p className="text-xs font-semibold mt-1 text-slate-800">
                    {lang === 'en' ? "Latest log" : "Số đo gần nhất"}: <span className="font-bold text-slate-950">{statusInfo.latestValue} {statusInfo.unit}</span> ({lang === 'en' ? "Diff" : "Khác biệt"}: <span className="font-bold text-slate-900">{statusInfo.diffPercent}%</span>)
                  </p>
                  <p className="text-xs mt-1 leading-relaxed text-slate-550">{statusInfo.message}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-100 text-center text-xs text-slate-500">
              {t.emptyGrowth}
            </div>
          )}
        </div>
      </div>

      {/* History table list */}
      {growthLogs.length > 0 && (
        <div className="border-t border-slate-100 overflow-hidden">
          <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-100">
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">{t.growthHistory}</h3>
          </div>
          <div className="max-h-[220px] overflow-y-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-bold bg-slate-50/20">
                  <th className="p-3 pl-6 font-semibold uppercase tracking-wider text-[10px]">{lang === 'en' ? "Measurement Date" : "Ngày ghi nhận"}</th>
                  <th className="p-3 font-semibold uppercase tracking-wider text-[10px] font-mono">{lang === 'en' ? "Age (Months)" : "Tháng tuổi"}</th>
                  <th className="p-3 font-semibold uppercase tracking-wider text-[10px]">{t.weightChart}</th>
                  <th className="p-3 font-semibold uppercase tracking-wider text-[10px]">{t.heightChart}</th>
                  <th className="p-3 font-semibold uppercase tracking-wider text-[10px]">{t.headCircumferenceChart}</th>
                  <th className="p-3 pr-6 text-right font-semibold uppercase tracking-wider text-[10px]">{lang === 'en' ? "Actions" : "Thao tác"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {sortedLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/30">
                    <td className="p-3 pl-6 font-semibold text-slate-800">
                      {new Date(log.date).toLocaleDateString('vi-VN')}
                    </td>
                    <td className="p-3 text-slate-500 font-mono">
                      {log.ageInMonths} {lang === 'en' ? "months" : "tháng"}
                    </td>
                    <td className="p-3 font-medium text-slate-800">
                      {log.weight} kg
                    </td>
                    <td className="p-3 font-medium text-slate-800">
                      {log.height} cm
                    </td>
                    <td className="p-3 font-medium text-slate-800">
                      {log.headCircumferenceCm ? `${log.headCircumferenceCm} cm` : '-'}
                    </td>
                    <td className="p-3 pr-6 text-right">
                      <button
                        onClick={() => onDeleteLog(log.id)}
                        className="p-1 text-slate-400 hover:text-slate-800 rounded hover:bg-slate-100 transition-all inline-flex cursor-pointer"
                        title={lang === 'en' ? "Delete" : "Xóa"}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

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
          onAddGrowthLog={onAddLog}
          onAddRoutineLog={onAddRoutineLog}
          onAddFoodLog={onAddFoodLog}
          onAddVaccinationLog={onAddVaccinationLog}
          onAddMedicalLog={onAddMedicalLog}
          context="growth"
        />
      </div>
    </div>
  );
}
