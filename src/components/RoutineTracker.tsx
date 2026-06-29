import React, { useState } from 'react';
import { BabyInfo, RoutineLog, GrowthLog, FoodLog, VaccinationLog, MedicalLog } from '../types';
import { WHO_NUTRITION_RECOMMENDATIONS, calculateAgeInMonths } from '../data/whoStandards';
import { translations, Language } from '../lib/i18n';
import { Plus, Trash2, Moon, Coffee, Cake, AlertTriangle, Smile, Droplets, Heart } from 'lucide-react';
import AIAssistant from './AIAssistant';

interface RoutineTrackerProps {
  lang: Language;
  babyInfo: BabyInfo | null;
  routineLogs: RoutineLog[];
  onAddLog: (log: Omit<RoutineLog, 'id'>) => void;
  onDeleteLog: (id: string) => void;
  // AI Context Support
  growthLogs: GrowthLog[];
  foodLogs: FoodLog[];
  vaccinationLogs: VaccinationLog[];
  medicalLogs: MedicalLog[];
  onAddGrowthLog: (log: Omit<GrowthLog, 'id'>) => void;
  onAddFoodLog: (log: Omit<FoodLog, 'id'>) => void;
  onAddVaccinationLog: (log: Omit<VaccinationLog, 'id'>) => void;
  onAddMedicalLog: (log: Omit<MedicalLog, 'id'>) => void;
}

type EventType = 'sleep' | 'feed_milk' | 'feed_solid' | 'diaper';

export default function RoutineTracker({
  lang,
  babyInfo,
  routineLogs,
  onAddLog,
  onDeleteLog,
  growthLogs,
  foodLogs,
  vaccinationLogs,
  medicalLogs,
  onAddGrowthLog,
  onAddFoodLog,
  onAddVaccinationLog,
  onAddMedicalLog
}: RoutineTrackerProps) {
  const t = translations[lang];
  const [type, setType] = useState<EventType>('feed_milk');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(new Date().toTimeString().split(' ')[0].substring(0, 5));
  const [hours, setHours] = useState('1');
  const [minutes, setMinutes] = useState('30');
  const [amount, setAmount] = useState('120');
  const [notes, setNotes] = useState('');
  
  // Diaper states
  const [diaperType, setDiaperType] = useState<'wet' | 'dirty' | 'both'>('wet');
  const [stoolColor, setStoolColor] = useState<'yellow' | 'green' | 'brown' | 'pale'>('yellow');
  const [stoolCondition, setStoolCondition] = useState<'loose' | 'normal' | 'hard' | 'slimy'>('normal');

  const [errorMessage, setErrorMessage] = useState('');

  const ageInMonths = babyInfo ? calculateAgeInMonths(babyInfo.birthDate, date) : 0;
  
  // Find WHO recommendations
  let ageKey = '0_3';
  if (ageInMonths > 3 && ageInMonths <= 5) ageKey = '4_5';
  else if (ageInMonths > 5 && ageInMonths <= 8) ageKey = '6_8';
  else if (ageInMonths > 8 && ageInMonths <= 11) ageKey = '9_11';
  else if (ageInMonths > 11) ageKey = '12_plus';

  const recommended = WHO_NUTRITION_RECOMMENDATIONS[ageKey];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!time) {
      setErrorMessage(lang === 'en' ? 'Please choose a valid starting time.' : 'Vui lòng điền thời gian bắt đầu.');
      return;
    }

    const payload: Omit<RoutineLog, 'id'> = {
      date,
      time,
      type,
      notes: notes.trim() || undefined
    };

    if (type === 'sleep') {
      const dur = parseInt(hours) * 60 + parseInt(minutes);
      if (dur <= 0) {
        setErrorMessage(lang === 'en' ? 'Sleep duration must be greater than 0.' : 'Thời gian ngủ phải lớn hơn 0 phút.');
        return;
      }
      payload.duration = dur;
    } else if (type === 'feed_milk') {
      const amt = parseInt(amount);
      if (isNaN(amt) || amt <= 0) {
        setErrorMessage(lang === 'en' ? 'Milk volume must be greater than 0.' : 'Lượng sữa phải lớn hơn 0 ml.');
        return;
      }
      payload.amount = amt;
    } else if (type === 'diaper') {
      payload.diaperType = diaperType;
      if (diaperType === 'dirty' || diaperType === 'both') {
        payload.stoolColor = stoolColor;
        payload.stoolCondition = stoolCondition;
      }
    }

    onAddLog(payload);
    setNotes('');
  };

  // Filter logs for selected date
  const selectedDateLogs = routineLogs.filter((log) => log.date === date);

  // Compute stats
  const totalSleepHours = parseFloat(
    (selectedDateLogs
      .filter((l) => l.type === 'sleep')
      .reduce((sum, curr) => sum + (curr.duration || 0), 0) / 60).toFixed(1)
  );

  const totalMilkAmount = selectedDateLogs
    .filter((l) => l.type === 'feed_milk')
    .reduce((sum, curr) => sum + (curr.amount || 0), 0);

  const totalSolidMealsCount = selectedDateLogs.filter((l) => l.type === 'feed_solid').length;
  const totalDiaperChangesCount = selectedDateLogs.filter((l) => l.type === 'diaper').length;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" id="routine-tracker">
      {/* Tracker Header */}
      <div className="p-6 border-b border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold font-serif text-slate-800 flex items-center gap-1.5">
            🏰 <Smile className="w-5 h-5 text-rose-400 inline-block -mt-1" /> {t.routineTitle}
          </h2>
          <p className="text-xs text-slate-400 mt-1 leading-normal italic font-medium">✨ {t.routineSlogan}</p>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-2.5">
          <span className="text-xs text-slate-500 font-bold font-serif">{lang === 'en' ? "📅 Royal Calendar:" : "📅 Nhật ký ngày:"}</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3.5 py-1.5 rounded-full border border-slate-200 text-xs text-slate-700 bg-white shadow-xs focus:outline-none focus:ring-1 focus:ring-slate-300 focus:border-slate-400"
          />
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Log Form Block */}
        <div className="lg:col-span-5 bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between shadow-xs">
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono flex items-center gap-1.5">
              👑 <Plus className="w-3.5 h-3.5 text-slate-500" /> {lang === 'en' ? "Record Magic Event" : "Ghi chép sự kiện"}
            </h3>

            {errorMessage && (
              <div className="p-3 text-[11px] bg-red-50 text-red-600 rounded-xl border border-red-100 flex items-start gap-1.5 font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Type selector buttons with icons */}
            <div>
              <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-2 font-mono">{t.typeActivity}</label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'feed_milk', label: t.feedMilk, icon: Coffee },
                  { id: 'feed_solid', label: t.feedSolid, icon: Cake },
                  { id: 'sleep', label: t.sleep, icon: Moon },
                  { id: 'diaper', label: t.diaper, icon: Droplets }
                ].map((act) => {
                  const Icon = act.icon;
                  const isSelected = type === act.id;
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => setType(act.id as any)}
                      className={`py-2 px-1.5 rounded-xl text-[10px] font-extrabold flex flex-col items-center gap-1.5 border transition-all cursor-pointer truncate ${
                        isSelected
                          ? 'border-pink-200 bg-gradient-to-r from-pink-300 to-rose-300 text-white shadow-xs'
                          : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-100/50'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{act.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Start Time Field */}
            <div>
              <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{t.startTime}</label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-slate-300 focus:border-slate-400 text-slate-750 font-semibold"
              />
            </div>

            {/* Dynamic fields based on event selection */}
            {type === 'sleep' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{t.sleepHours}</label>
                  <select
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    className="w-full px-2 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-1 focus:ring-slate-300 focus:border-slate-400 text-slate-750 font-semibold cursor-pointer"
                  >
                    {Array.from({ length: 13 }).map((_, i) => (
                      <option key={i} value={i}>{i}h</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{t.sleepMinutes}</label>
                  <select
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                    className="w-full px-2 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-800 text-slate-850 font-medium cursor-pointer"
                  >
                    <option value="0">00m</option>
                    <option value="15">15m</option>
                    <option value="30">30m</option>
                    <option value="45">45m</option>
                  </select>
                </div>
              </div>
            )}

            {type === 'feed_milk' && (
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{t.milkVolume}</label>
                <input
                  type="number"
                  step="5"
                  min="10"
                  max="500"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-slate-800 text-slate-850 font-medium"
                />
              </div>
            )}

            {type === 'feed_solid' && (
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{lang === 'en' ? "Solid Foods" : "Bữa ăn dặm"}</label>
                <div className="text-[10px] text-slate-600 font-bold py-2.5 px-3 bg-white border border-slate-200 rounded-lg text-center font-mono">
                  {t.solidMealDesc}
                </div>
              </div>
            )}

            {type === 'diaper' && (
              <div className="space-y-3.5 bg-white p-3.5 rounded-xl border border-slate-200/60">
                {/* Diaper Action Type */}
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono">{t.diaperType}</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: 'wet', label: t.diaperWet },
                      { id: 'dirty', label: t.diaperDirty },
                      { id: 'both', label: t.diaperBoth }
                    ].map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDiaperType(d.id as any)}
                        className={`py-1 rounded text-[10px] font-bold border cursor-pointer ${
                          diaperType === d.id
                            ? 'border-pink-300 bg-pink-300 text-white'
                            : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Stool fields for dirty diapers */}
                {(diaperType === 'dirty' || diaperType === 'both') && (
                  <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono">{t.stoolColor}</label>
                      <select
                        value={stoolColor}
                        onChange={(e: any) => setStoolColor(e.target.value)}
                        className="w-full p-1.5 text-[10.5px] rounded border border-slate-200 bg-white focus:outline-none"
                      >
                        <option value="yellow">💛 {t.yellow}</option>
                        <option value="green">💚 {t.green}</option>
                        <option value="brown">🤎 {t.brown}</option>
                        <option value="pale">🤍 {t.pale}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1 font-mono">{t.stoolCondition}</label>
                      <select
                        value={stoolCondition}
                        onChange={(e: any) => setStoolCondition(e.target.value)}
                        className="w-full p-1.5 text-[10.5px] rounded border border-slate-200 bg-white focus:outline-none"
                      >
                        <option value="normal">✨ {t.normalStool}</option>
                        <option value="loose">💧 {t.loose}</option>
                        <option value="hard">🧱 {t.hardStool}</option>
                        <option value="slimy">🌫️ {t.slimyStool}</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-mono">{t.detailsNotes}</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={
                  type === 'sleep'
                    ? t.placeholderSleep
                    : type === 'feed_milk'
                    ? t.placeholderMilk
                    : type === 'diaper'
                    ? t.placeholderDiaper
                    : t.placeholderSolid
                }
                rows={2}
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-rose-500 text-slate-800 placeholder-slate-400 resize-none leading-relaxed"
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

        {/* Real-time comparison with WHO standards dashboard */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">{t.whoCompareRoutine} ({recommended.ageLabel})</h3>
              <span className="text-[10px] bg-slate-150 px-2 py-0.5 rounded font-bold text-slate-600 font-mono">{(ageInMonths).toFixed(1)} {lang === 'en' ? 'mo' : 't'}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* Compare SLEEP */}
              <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider font-mono">{t.sleepTarget}</span>
                    <Moon className="w-3 h-3 text-slate-400" />
                  </div>
                  <p className="text-base font-bold text-slate-900 mt-2">
                    {totalSleepHours} {lang === 'en' ? 'hrs' : 'giờ'}
                  </p>
                  <p className="text-[9px] text-slate-400 mt-1">
                    WHO: {recommended.sleepHoursMin} - {recommended.sleepHoursMax}h
                  </p>
                </div>

                <div className="mt-3">
                  {totalSleepHours >= recommended.sleepHoursMin && totalSleepHours <= recommended.sleepHoursMax ? (
                    <span className="inline-flex px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-slate-100 text-slate-800 border border-slate-200">{t.sleepAchieved}</span>
                  ) : totalSleepHours < recommended.sleepHoursMin && totalSleepHours > 0 ? (
                    <span className="inline-flex px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-slate-100 text-slate-650 border border-slate-150">{t.sleepShort}</span>
                  ) : totalSleepHours === 0 ? (
                    <span className="inline-flex px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-slate-50 text-slate-400 border border-slate-100">{t.unrecorded}</span>
                  ) : (
                    <span className="inline-flex px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-slate-100 text-slate-800 border border-slate-200">{t.exceeded}</span>
                  )}
                </div>
              </div>

              {/* Compare MILK AMOUNT */}
              <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider font-mono">{t.milkTarget}</span>
                    <Coffee className="w-3 h-3 text-slate-400" />
                  </div>
                  <p className="text-base font-bold text-slate-900 mt-2">
                    {totalMilkAmount} ml
                  </p>
                  <p className="text-[9px] text-slate-400 mt-1">
                    WHO: {recommended.milkVolumeMin} - {recommended.milkVolumeMax}ml
                  </p>
                </div>

                <div className="mt-3">
                  {totalMilkAmount >= recommended.milkVolumeMin && totalMilkAmount <= recommended.milkVolumeMax ? (
                    <span className="inline-flex px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-slate-100 text-slate-800 border border-slate-200">{t.milkAchieved}</span>
                  ) : totalMilkAmount < recommended.milkVolumeMin && totalMilkAmount > 0 ? (
                    <span className="inline-flex px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-slate-100 text-slate-650 border border-slate-150">{t.milkShort}</span>
                  ) : totalMilkAmount === 0 ? (
                    <span className="inline-flex px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-slate-50 text-slate-400 border border-slate-100">{t.unrecorded}</span>
                  ) : (
                    <span className="inline-flex px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-slate-100 text-slate-800 border border-slate-200">{t.exceeded}</span>
                  )}
                </div>
              </div>

              {/* Compare SOLID MEALS */}
              <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider font-mono">{t.solidTarget}</span>
                    <Cake className="w-3 h-3 text-slate-400" />
                  </div>
                  <p className="text-base font-bold text-slate-900 mt-2">
                    {totalSolidMealsCount} {lang === 'en' ? 'feeds' : 'cữ'}
                  </p>
                  <p className="text-[9px] text-slate-400 mt-1">
                    WHO: {recommended.solidsMeals} {lang === 'en' ? 'meals' : 'bữa'}
                  </p>
                </div>

                <div className="mt-3">
                  {totalSolidMealsCount === recommended.solidsMeals ? (
                    <span className="inline-flex px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-slate-100 text-slate-800 border border-slate-200">{t.solidsAchieved}</span>
                  ) : recommended.solidsMeals === 0 && totalSolidMealsCount > 0 ? (
                    <span className="inline-flex px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-slate-150 text-slate-600">{t.solidsEarly}</span>
                  ) : totalSolidMealsCount < recommended.solidsMeals ? (
                    <span className="inline-flex px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-slate-100 text-slate-650 border border-slate-150">{t.solidsShort}</span>
                  ) : (
                    <span className="inline-flex px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-slate-100 text-slate-850 border border-slate-200">{t.exceeded}</span>
                  )}
                </div>
              </div>

              {/* Diaper Changes Count */}
              <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center">
                    <span className="text-[9.5px] text-slate-400 font-bold uppercase tracking-wider font-mono">{t.diaper}</span>
                    <Droplets className="w-3 h-3 text-slate-400" />
                  </div>
                  <p className="text-base font-bold text-slate-900 mt-2">
                    {totalDiaperChangesCount} {lang === 'en' ? 'times' : 'lần'}
                  </p>
                  <p className="text-[9px] text-slate-400 mt-1">
                    {lang === 'en' ? "Normal: 6-8 times" : "Bình thường: 6-8 lần"}
                  </p>
                </div>

                <div className="mt-3">
                  {totalDiaperChangesCount >= 6 ? (
                    <span className="inline-flex px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-100">{lang === 'en' ? "Well Hydrated" : "Đủ nước"}</span>
                  ) : totalDiaperChangesCount > 0 ? (
                    <span className="inline-flex px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-amber-50 text-amber-800 border border-amber-100">{lang === 'en' ? "Keep tracking" : "Tiếp tục đo"}</span>
                  ) : (
                    <span className="inline-flex px-1.5 py-0.5 rounded text-[8.5px] font-bold bg-slate-50 text-slate-400 border border-slate-100">{t.unrecorded}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* WHO Advice message panel */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-700 flex flex-col leading-relaxed">
            <h4 className="font-bold uppercase tracking-wider text-[10px] text-slate-500 mb-1 font-mono">{t.whoAgeAdvice}</h4>
            <p className="opacity-95 text-slate-600">{recommended.guidance}</p>
          </div>
        </div>
      </div>

      {/* Daily timeline List of events */}
      <div className="border-t border-slate-100 overflow-hidden">
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
            {t.timelineTitle} {new Date(date).toLocaleDateString('vi-VN')}
          </h3>
          <span className="text-xs text-slate-400">{lang === 'en' ? "Found" : "Tìm thấy"} <span className="font-bold text-slate-750">{selectedDateLogs.length}</span> {lang === 'en' ? "activities" : "sự kiện"}</span>
        </div>

        {selectedDateLogs.length > 0 ? (
          <div className="max-h-[250px] overflow-y-auto divide-y divide-slate-100">
            {selectedDateLogs.sort((a,b) => b.time.localeCompare(a.time)).map((log) => (
              <div key={log.id} className="p-4 flex items-center justify-between hover:bg-slate-50/20 transition-all">
                <div className="flex items-start gap-4">
                  <div className="p-2 rounded-lg mt-0.5 shrink-0 bg-slate-100 text-slate-650">
                    {log.type === 'sleep' ? (
                      <Moon className="w-4 h-4" />
                    ) : log.type === 'feed_milk' ? (
                      <Coffee className="w-4 h-4" />
                    ) : log.type === 'feed_solid' ? (
                      <Cake className="w-4 h-4" />
                    ) : (
                      <Droplets className="w-4 h-4" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-slate-800 uppercase tracking-wide">
                        {log.type === 'sleep' && `😴 ${t.sleep}: ${Math.floor(log.duration! / 60)}h ${log.duration! % 60}m`}
                        {log.type === 'feed_milk' && `🍼 ${t.feedMilk}: ${log.amount} ml`}
                        {log.type === 'feed_solid' && `🥣 ${t.feedSolid}`}
                        {log.type === 'diaper' && `🧷 ${t.diaper}: ${
                          log.diaperType === 'wet' ? t.diaperWet : log.diaperType === 'dirty' ? t.diaperDirty : t.diaperBoth
                        }`}
                      </span>
                      <span className="text-[9px] font-bold font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-450 uppercase">
                        {log.time}
                      </span>
                    </div>

                    {/* Stool details */}
                    {log.type === 'diaper' && (log.diaperType === 'dirty' || log.diaperType === 'both') && (
                      <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-500 font-mono">
                        <span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-700">🎨 {
                          log.stoolColor === 'yellow' ? t.yellow : log.stoolColor === 'green' ? t.green : log.stoolColor === 'brown' ? t.brown : t.pale
                        }</span>
                        <span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-700">🔬 {
                          log.stoolCondition === 'normal' ? t.normalStool : log.stoolCondition === 'loose' ? t.loose : log.stoolCondition === 'hard' ? t.hardStool : t.slimyStool
                        }</span>
                      </div>
                    )}

                    {log.notes && (
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        &ldquo;{log.notes}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteLog(log.id)}
                  className="p-1.5 text-slate-350 hover:text-slate-800 rounded hover:bg-slate-100 transition-all cursor-pointer"
                  title={lang === 'en' ? "Delete" : "Xóa"}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-slate-400 bg-slate-50/20">
            {t.emptyTimeline}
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
          onAddRoutineLog={onAddLog}
          onAddFoodLog={onAddFoodLog}
          onAddVaccinationLog={onAddVaccinationLog}
          onAddMedicalLog={onAddMedicalLog}
          context="routine"
        />
      </div>
    </div>
  );
}
