import { VaccinationLog, MedicalLog } from "../../types";

// Health tools convert vaccine and clinic records into compact context blocks
// for both Gemini prompts and deterministic offline health summaries.

export function formatVaccinationLogs(vaccinationLogs: VaccinationLog[], lang: 'vi' | 'en' = 'vi'): string {
  if (!vaccinationLogs || vaccinationLogs.length === 0) {
    return lang === 'en' ? "No vaccination entries recorded." : "Chưa có lịch sử tiêm chủng.";
  }
  const isEn = lang === 'en';
  return vaccinationLogs.map(log => {
    return isEn
      ? `- Vaccine: ${log.vaccineName}, Dose: ${log.dose}, Date: ${log.date}, Fever: ${log.fever}, Notes: ${log.notes || 'None'}`
      : `- Vắc xin: ${log.vaccineName}, Mũi tiêm: ${log.dose}, Ngày tiêm: ${log.date}, Sốt: ${log.fever}, Ghi chú: ${log.notes || 'Không'}`;
  }).join("\n");
}

export function formatMedicalLogs(medicalLogs: MedicalLog[], lang: 'vi' | 'en' = 'vi'): string {
  if (!medicalLogs || medicalLogs.length === 0) {
    return lang === 'en' ? "No medical journal entries recorded." : "Chưa có nhật ký bệnh án.";
  }
  const isEn = lang === 'en';
  return medicalLogs.map(log => {
    return isEn
      ? `- Date: ${log.date}, Diagnosis: ${log.diagnosis}, Medication: ${log.medication}, Notes: ${log.notes || 'None'}`
      : `- Ngày: ${log.date}, Chẩn đoán: ${log.diagnosis}, Thuốc điều trị: ${log.medication}, Ghi chú: ${log.notes || 'Không'}`;
  }).join("\n");
}
