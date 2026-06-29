export interface BabyInfo {
  name: string;
  birthDate: string;
  gender: 'boy' | 'girl';
  birthWeight?: number; // kg
  birthHeight?: number; // cm
}

export interface GrowthLog {
  id: string;
  date: string;
  ageInMonths: number;
  weight: number; // kg
  height: number; // cm
  headCircumferenceCm?: number; // cm
}

export interface RoutineLog {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  type: 'sleep' | 'feed_milk' | 'feed_solid' | 'diaper';
  duration?: number; // minutes (for sleep)
  amount?: number; // ml (for milk) or g/portion size
  notes?: string;
  // Diaper specific fields
  diaperType?: 'wet' | 'dirty' | 'both';
  stoolColor?: 'yellow' | 'green' | 'brown' | 'pale';
  stoolCondition?: 'loose' | 'normal' | 'hard' | 'slimy';
}

export interface FoodLog {
  id: string;
  date: string; // YYYY-MM-DD
  mealName: string; // e.g., Cháo yến mạch, Súp gà...
  amountEaten: string; // e.g., "1/2 chén", "100ml", "80g"
  calories?: number; // kcal
  protein?: number; // g
  fat?: number; // g
  carbs?: number; // g
  notes?: string;
  // Solid food specific fields
  foodGroup?: 'carb' | 'protein' | 'veggie' | 'dairy' | 'other';
  reaction?: 'like' | 'normal' | 'dislike' | 'suspect_allergy' | 'severe_allergy';
}

export interface VaccinationLog {
  id: string;
  date: string; // YYYY-MM-DD
  dose: string; // Mũi tiêm nào (ví dụ: Mũi 1, Mũi 2, Mũi nhắc)
  vaccineName: string; // Tên vắc-xin / Tên thuốc
  fever: 'none' | 'mild' | 'high'; // Sốt không / Sốt nhẹ / Sốt cao
  duration: string; // Sốt kéo dài bao lâu (ví dụ: nửa ngày, 2 ngày, không sốt)
  anaphylaxis: boolean; // Có phản vệ không (true/false)
  nextDoseDate?: string; // Ngày hẹn mũi tiêm tiếp theo
  notes?: string; // Ghi chú phản ứng khác
}

export interface ClinicalAttachment {
  id: string;
  fileName: string;
  fileType: string;
  uploadDate: string;
  dataUrl: string; // Base64 or local URL representation
  note?: string;
}

export interface MedicalLog {
  id: string;
  date: string; // YYYY-MM-DD
  illnessCount?: number; // Lần ốm thứ mấy
  diagnosis: string; // Chẩn đoán bệnh
  medication: string; // Thuốc điều trị được kê đơn
  notes?: string; // Triệu chứng/Thông tin tái khám
  attachments?: ClinicalAttachment[]; // Attached laboratory reports/ultrasound/prescription photos
}

export interface CustomMilestoneLog {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: 'gross_motor' | 'fine_motor' | 'language' | 'cognitive_social' | 'other';
  notes?: string;
}


