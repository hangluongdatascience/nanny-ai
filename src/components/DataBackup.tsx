import React, { useRef, useState } from 'react';
import { BabyInfo, GrowthLog, RoutineLog, FoodLog, VaccinationLog, MedicalLog } from '../types';
import { translations, Language } from '../lib/i18n';
import { Download, Upload, Trash2, ShieldAlert, CheckCircle, RefreshCw } from 'lucide-react';

interface DataBackupProps {
  lang: Language;
  babyInfo: BabyInfo | null;
  growthLogs: GrowthLog[];
  routineLogs: RoutineLog[];
  foodLogs: FoodLog[];
  vaccinationLogs: VaccinationLog[];
  medicalLogs: MedicalLog[];
  onImportData: (data: {
    babyInfo: BabyInfo | null;
    growthLogs: GrowthLog[];
    routineLogs: RoutineLog[];
    foodLogs: FoodLog[];
    vaccinationLogs: VaccinationLog[];
    medicalLogs: MedicalLog[];
  }) => void;
  onClearAll: () => void;
}

export default function DataBackup({
  lang,
  babyInfo,
  growthLogs,
  routineLogs,
  foodLogs,
  vaccinationLogs,
  medicalLogs,
  onImportData,
  onClearAll
}: DataBackupProps) {
  const t = translations[lang];
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showConfirmClear, setShowConfirmClear] = useState(false);

  const handleExport = () => {
    try {
      const dataToExport = {
        babyInfo,
        growthLogs,
        routineLogs,
        foodLogs,
        vaccinationLogs,
        medicalLogs,
        exportVersion: '1.2',
        exportDate: new Date().toISOString()
      };

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(dataToExport, null, 2)
      )}`;
      
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', jsonString);
      
      const babyName = babyInfo?.name ? babyInfo.name.replace(/\s+/g, '_') : 'Be_Yeu';
      const dateStr = new Date().toISOString().split('T')[0];
      downloadAnchor.setAttribute('download', `Sổ_Tay_Chăm_Bé_${babyName}_${dateStr}.json`);
      
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      setSuccessMessage(lang === 'en' ? 'Backup file (.json) downloaded successfully! Keep this file safe to restore later.' : 'Đã tải tệp sao lưu (.json) thành công! Hãy cất giữ tệp này để có thể khôi phục bất cứ lúc nào.');
      setTimeout(() => setSuccessMessage(''), 4500);
    } catch (err) {
      setErrorMessage(lang === 'en' ? 'Error occurred exporting data.' : 'Có lỗi xảy ra khi xuất dữ liệu.');
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMessage('');
    setSuccessMessage('');
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        
        // Validation check
        if (parsed.growthLogs === undefined || parsed.routineLogs === undefined) {
          setErrorMessage(lang === 'en' ? 'Invalid backup file format. Please upload a valid .json exported from the app.' : 'Tệp sao lưu không đúng định dạng chuẩn. Vui lòng chọn tệp .json hợp lệ được xuất từ ứng dụng.');
          return;
        }

        onImportData({
          babyInfo: parsed.babyInfo || null,
          growthLogs: parsed.growthLogs || [],
          routineLogs: parsed.routineLogs || [],
          foodLogs: parsed.foodLogs || [],
          vaccinationLogs: parsed.vaccinationLogs || [],
          medicalLogs: parsed.medicalLogs || []
        });

        setSuccessMessage(lang === 'en' ? 'Data imported successfully!' : 'Khôi phục dữ liệu nhật ký thành công!');
        if (fileInputRef.current) fileInputRef.current.value = '';
        setTimeout(() => setSuccessMessage(''), 4500);
      } catch (err) {
        setErrorMessage(lang === 'en' ? 'Damaged file. Please upload a correct JSON file.' : 'Tệp lỗi hoặc không thể đọc. Vui lòng chọn tệp khác.');
      }
    };
    reader.readAsText(file);
  };

  const handleResetApp = () => {
    onClearAll();
    setShowConfirmClear(false);
    setSuccessMessage(lang === 'en' ? 'All application data has been wiped to defaults.' : 'Đã xóa toàn bộ dữ liệu hiện tại về mặc định.');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-[0_2px_8px_rgba(0,0,0,0.02)] overflow-hidden" id="backup-restore-panel">
      {/* Header section */}
      <div className="p-6 border-b border-slate-100 bg-slate-50 flex items-center gap-3">
        <div className="p-2 bg-slate-150 rounded-lg text-slate-700">
          <RefreshCw className="w-4 h-4" />
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-450 font-mono">{lang === 'en' ? "DATA SECURITY" : "An toàn dữ liệu"}</span>
          <h2 className="text-lg font-bold text-slate-900 mt-0.5">{lang === 'en' ? "Backup & Restore Journal" : "Sao Lưu & Phục Hồi Dữ Liệu"}</h2>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <p className="text-xs text-slate-500 leading-relaxed">
          {lang === 'en' 
            ? "NANNY stores your baby's logs securely offline directly on your device cache. To prevent data loss if you clear browser history or switch phones, please back up periodically as a JSON file."
            : "Ứng dụng lưu trữ mọi ghi chép của bé bảo mật offline trên thiết bị này của mẹ. Để tránh bị mất nhật ký khi xóa lịch sử bộ nhớ cache của trình duyệt hoặc đổi sang điện thoại mới, mẹ nên thỉnh thoảng sao lưu dữ liệu dưới dạng tệp tin nhé!"}
        </p>

        {successMessage && (
          <div className="p-3 bg-slate-100 border border-slate-200 text-slate-800 rounded-lg text-xs flex items-start gap-2.5 font-medium">
            <CheckCircle className="w-4 h-4 text-slate-650 shrink-0 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 bg-red-50 border border-red-100 text-red-600 rounded-lg text-xs flex items-start gap-2.5 font-medium">
            <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Export / Backup block */}
          <div className="p-5 border border-slate-100 rounded-xl bg-slate-50/50 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider font-mono">
                <Download className="w-3.5 h-3.5 text-slate-500" /> {lang === 'en' ? "Download Backup File (.json)" : "Tải về bản sao lưu (.json)"}
              </h3>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                {lang === 'en' ? "Download a file containing baby demographics, growth metrics (weight, height, head circumference), feeds, sleep, and medical attachments." : "Tải xuống tệp tin chứa dữ liệu em bé, biểu đồ tăng trưởng chiều cao cân nặng, lịch ăn bú sữa và ngủ của bé."}
              </p>
            </div>
            <button
              onClick={handleExport}
              className="mt-4 py-2 px-4 bg-gradient-to-r from-pink-300 to-rose-300 hover:from-pink-400 hover:to-rose-400 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer active:translate-y-0.5"
            >
              <Download className="w-3.5 h-3.5" /> {lang === 'en' ? "Export Data" : "Xuất dữ liệu"}
            </button>
          </div>

          {/* Import / Restore block */}
          <div className="p-5 border border-slate-100 rounded-xl bg-slate-50/50 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider font-mono">
                <Upload className="w-3.5 h-3.5 text-slate-500" /> {lang === 'en' ? "Restore Existing Journal" : "Khôi phục dữ liệu đã có"}
              </h3>
              <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                {lang === 'en' ? "Upload a (.json) backup file from your device to instantly restore and sync your baby's complete journals." : "Tải lên tệp tin dạng (.json) đã sao lưu trước đó từ thiết bị để đồng bộ và hiển thị đầy đủ nhật ký của con yêu."}
              </p>
            </div>
            
            <div className="mt-4">
              <input
                type="file"
                ref={fileInputRef}
                accept=".json"
                onChange={handleImport}
                className="hidden"
                id="import-backup-file"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2 px-4 bg-white border border-slate-300 hover:border-rose-500 hover:text-rose-600 hover:bg-rose-50/20 text-slate-800 rounded-lg text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer active:translate-y-0.5"
              >
                <Upload className="w-3.5 h-3.5" /> {lang === 'en' ? "Upload Backup File" : "Tải tệp lên khôi phục"}
              </button>
            </div>
          </div>
        </div>

        {/* Reset application */}
        <div className="border-t border-slate-100 pt-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">{lang === 'en' ? "Reset Application to Blank State" : "Khôi phục ứng dụng về trạng thái mới ban đầu"}</h4>
            <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">{lang === 'en' ? "This action permanently deletes all stored baby logs on this device cache." : "Hành động này sẽ xóa hoàn toàn bộ nhớ lưu trữ nhật ký của bé hiện có tại đây."}</p>
          </div>
          
          {showConfirmClear ? (
            <div className="flex gap-2">
              <button
                onClick={() => setShowConfirmClear(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-650 hover:bg-slate-50 transition-all cursor-pointer"
              >
                {lang === 'en' ? "Cancel" : "Hủy"}
              </button>
              <button
                onClick={handleResetApp}
                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" /> {lang === 'en' ? "Yes, delete everything" : "Đồng ý xóa toàn bộ"}
              </button>
            </div>
          ) : (
            <button
              onClick={() => setShowConfirmClear(true)}
              className="py-1.5 px-3.5 border border-red-100 rounded-lg text-xs font-semibold text-red-500 hover:bg-red-50 transition-all text-center self-start cursor-pointer"
            >
              {lang === 'en' ? "Wipe All Data" : "Xóa toàn bộ dữ liệu"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
