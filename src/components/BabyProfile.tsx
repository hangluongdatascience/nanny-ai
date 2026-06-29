import React, { useState } from 'react';
import { BabyInfo } from '../types';
import { Baby, Calendar, Heart, Sparkles, Scale, Ruler } from 'lucide-react';

interface BabyProfileProps {
  babyInfo: BabyInfo | null;
  onSave: (info: BabyInfo) => void;
}

export default function BabyProfile({ babyInfo, onSave }: BabyProfileProps) {
  const [isEditing, setIsEditing] = useState(!babyInfo);
  const [name, setName] = useState(babyInfo?.name || '');
  const [birthDate, setBirthDate] = useState(babyInfo?.birthDate || new Date().toISOString().split('T')[0]);
  const [gender, setGender] = useState<'boy' | 'girl'>(babyInfo?.gender || 'girl');
  const [birthWeight, setBirthWeight] = useState(babyInfo?.birthWeight?.toString() || '3.2');
  const [birthHeight, setBirthHeight] = useState(babyInfo?.birthHeight?.toString() || '50');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      name: name.trim(),
      birthDate,
      gender,
      birthWeight: birthWeight ? parseFloat(birthWeight) : undefined,
      birthHeight: birthHeight ? parseFloat(birthHeight) : undefined,
    });
    setIsEditing(false);
  };

  const getBabyAgeText = () => {
    if (!babyInfo) return '';
    const birth = new Date(babyInfo.birthDate);
    const now = new Date();
    const diffTime = now.getTime() - birth.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'Chưa sinh (Dự sinh sắp tới)';
    if (diffDays === 0) return 'Hôm nay bé mới chào đời!';

    const months = Math.floor(diffDays / 30.437);
    const remainingDays = Math.floor(diffDays % 30.437);

    if (months === 0) {
      return `${diffDays} ngày tuổi`;
    }
    return `${months} tháng ${remainingDays} ngày tuổi (${diffDays} ngày)`;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" id="baby-profile-card">
      {/* Visual Header with Modern premium design */}
      <div className="p-6 bg-white border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 rounded-xl bg-slate-50 text-slate-600 shrink-0 shadow-xs">
            <Baby className="w-5 h-5 text-rose-400" />
          </div>
          <div>
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-slate-400 font-mono">🏰 Vương Quốc Bé Yêu</span>
            <h2 className="text-xl font-bold font-serif text-slate-850 mt-0.5">{babyInfo ? babyInfo.name : 'Chưa cập nhật'}</h2>
          </div>
        </div>

        {babyInfo && !isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="px-4 py-1.5 text-xs font-bold text-slate-600 hover:text-slate-800 border border-slate-200 hover:border-slate-350 rounded-full transition-all bg-white hover:bg-slate-50 shadow-xs cursor-pointer"
            id="edit-profile-btn"
          >
            ✏️ Chỉnh sửa
          </button>
        )}
      </div>

      <div className="p-6">
        {!isEditing && babyInfo ? (
          <div className="space-y-6">
            {/* Age Banner - Styled cleanly and softly */}
            <div className="p-4 rounded-2xl text-center bg-slate-50 border border-slate-200 flex items-center justify-center gap-2 shadow-xs">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
              <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                Hôm nay <span className="font-bold text-slate-850 font-serif">{babyInfo.name}</span> đã lớn khôn <span className="underline decoration-amber-400 decoration-2 font-bold text-slate-800">{getBabyAgeText()}</span> rồi đó!
              </p>
            </div>

            {/* Stats list with modern clean icons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col items-center text-center shadow-2xs hover:scale-102 transition-all">
                <span className="text-lg mb-1">📅</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Ngày sinh</span>
                <span className="font-extrabold text-slate-700 mt-1 text-sm">
                  {new Date(babyInfo.birthDate).toLocaleDateString('vi-VN', {
                    day: 'numeric',
                    month: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col items-center text-center shadow-2xs hover:scale-102 transition-all">
                <span className="text-lg mb-1">{babyInfo.gender === 'boy' ? '👦' : '👧'}</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Giới tính</span>
                <span className="font-extrabold text-slate-700 mt-1 text-sm">
                  {babyInfo.gender === 'boy' ? 'Bé trai' : 'Bé gái'}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col items-center text-center shadow-2xs hover:scale-102 transition-all">
                <span className="text-lg mb-1">⚖️</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Cân nặng lúc sinh</span>
                <span className="font-extrabold text-slate-700 mt-1 text-sm">
                  {babyInfo.birthWeight ? `${babyInfo.birthWeight} kg` : '-- kg'}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-white border border-slate-200 flex flex-col items-center text-center shadow-2xs hover:scale-102 transition-all">
                <span className="text-lg mb-1">📐</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Chiều dài sinh</span>
                <span className="font-extrabold text-slate-700 mt-1 text-sm">
                  {babyInfo.birthHeight ? `${babyInfo.birthHeight} cm` : '-- cm'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6" id="baby-profile-form">
            <h3 className="text-xs font-bold text-slate-650 uppercase tracking-wider font-mono flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-slate-400" /> Nhập thông tin ban đầu của em bé
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Name */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase font-mono tracking-wider">Họ tên bé / Biệt danh <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Đậu Đậu"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-800 hover:border-slate-350 transition-all text-slate-800 text-sm placeholder-slate-400 bg-white"
                />
              </div>

              {/* Gender selection */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase font-mono tracking-wider">Giới tính</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setGender('girl')}
                    className={`py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      gender === 'girl'
                        ? 'border-pink-200 bg-pink-300 text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Bé gái ♀
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender('boy')}
                    className={`py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      gender === 'boy'
                        ? 'border-sky-300 bg-sky-400 text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Bé trai ♂
                  </button>
                </div>
              </div>

              {/* Birthdate */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase font-mono tracking-wider">Ngày sinh</label>
                <input
                  type="date"
                  required
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-400 hover:border-slate-350 transition-all text-slate-800 text-sm bg-white"
                />
              </div>

              {/* Weight & Height at Birth */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase font-mono tracking-wider">Cân nặng sinh (kg)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    max="15"
                    value={birthWeight}
                    onChange={(e) => setBirthWeight(e.target.value)}
                    placeholder="3.2"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-400 hover:border-slate-350 transition-all text-slate-800 text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase font-mono tracking-wider">Chiều dài sinh (cm)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="30"
                    max="80"
                    value={birthHeight}
                    onChange={(e) => setBirthHeight(e.target.value)}
                    placeholder="50"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-400 hover:border-slate-350 transition-all text-slate-800 text-sm bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-2">
              {babyInfo && (
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4.5 py-2.5 rounded-full text-slate-400 hover:text-slate-650 text-xs font-bold hover:bg-slate-100 transition-all cursor-pointer"
                >
                  🔮 Hủy bỏ
                </button>
              )}
              <button
                type="submit"
                className="px-6 py-2.5 bg-gradient-to-r from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400 text-white rounded-full transition-all shadow-sm font-bold text-xs cursor-pointer"
              >
                ✨ Lưu thông tin bé
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
