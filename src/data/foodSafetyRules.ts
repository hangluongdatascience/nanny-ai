export interface FoodSafetyRule {
  foodNamesVi: string[];
  foodNamesEn: string[];
  minimumAgeMonths: number;
  riskVi: string;
  riskEn: string;
  recommendationVi: string;
  recommendationEn: string;
}

export const foodSafetyRules: FoodSafetyRule[] = [
  {
    foodNamesVi: ["mật ong", "mat ong"],
    foodNamesEn: ["honey"],
    minimumAgeMonths: 12,
    riskVi: "ngộ độc botulinum ở trẻ sơ sinh (infant botulism) do vi khuẩn Clostridium botulinum có thể sinh độc tố cực kỳ nguy hiểm trong đường ruột chưa hoàn thiện của trẻ.",
    riskEn: "infant botulism caused by Clostridium botulinum spores which can produce deadly toxins in an infant's immature digestive system.",
    recommendationVi: "Tuyệt đối không cho trẻ dưới 12 tháng tuổi dùng mật ong dưới bất kỳ hình thức nào. Trì hoãn hoàn toàn đến sau 12 tháng tuổi.",
    recommendationEn: "Absolutely avoid honey in any form for infants under 12 months. Delay until after the 1st birthday."
  },
  {
    foodNamesVi: ["sữa tươi", "sua tuoi"],
    foodNamesEn: ["fresh milk", "cow milk", "cow's milk", "whole milk"],
    minimumAgeMonths: 12,
    riskVi: "hàm lượng protein và khoáng chất quá cao gây quá tải cho thận chưa phát triển hoàn thiện của trẻ, đồng thời cản trở hấp thu sắt gây nguy cơ thiếu máu.",
    riskEn: "excessive protein and minerals that strain the infant's immature kidneys, and lack of iron while inhibiting iron absorption, leading to anemia risk.",
    recommendationVi: "Không sử dụng sữa tươi làm thức uống chính cho trẻ dưới 12 tháng tuổi. Có thể dùng lượng nhỏ nấu ăn dặm sau 6 tháng tuổi nhưng bú mẹ hoặc sữa công thức là chính.",
    recommendationEn: "Do not offer fresh cow's milk as a primary drink before 12 months. Small amounts in cooking are acceptable after 6 months, but breastmilk or formula remains the core."
  },
  {
    foodNamesVi: ["hải sản sống", "hai san song", "đồ sống", "do song", "thịt sống", "thit song", "cá sống", "ca song"],
    foodNamesEn: ["raw seafood", "sushi", "raw fish", "raw meat", "undercooked"],
    minimumAgeMonths: 60,
    riskVi: "nhiễm khuẩn đường ruột cực kỳ nghiêm trọng, nhiễm ký sinh trùng (Salmonella, Vibrio, sán dây) có thể gây ngộ độc đe dọa tính mạng trẻ nhỏ.",
    riskEn: "severe foodborne illnesses and parasitic infections (such as Salmonella, Vibrio, tapeworms) which can be life-threatening for young children.",
    recommendationVi: "Tất cả thịt, cá, hải sản cho trẻ nhỏ phải được nấu chín hoàn toàn (nhiệt độ tâm đạt chuẩn). Tránh đồ sống hoàn toàn cho đến khi hệ miễn dịch trưởng thành (ít nhất 5 tuổi).",
    recommendationEn: "Ensure all meat, fish, and seafood are fully and thoroughly cooked. Avoid raw or undercooked animal products completely for infants and toddlers."
  },
  {
    foodNamesVi: ["các loại hạt nguyên hạt", "cac loai hat nguyen hat", "hạt nguyên hạt", "hat nguyen hat", "hạt lạc", "hạt điều", "hạt hạnh nhân", "hạt óc chó"],
    foodNamesEn: ["whole nuts", "whole peanuts", "almonds", "cashews", "whole seeds"],
    minimumAgeMonths: 60,
    riskVi: "nguy cơ dị vật đường thở (hóc dị vật) cực kỳ cao, có thể gây ngạt thở cấp tính nguy kịch ở trẻ em dưới 5 tuổi do đường thở nhỏ và phản xạ nhai nuốt chưa hoàn thiện.",
    riskEn: "extreme choking hazard for children under 5 years of age due to small airways and developing chewing/swallowing coordination.",
    recommendationVi: "Không cho trẻ dưới 5 tuổi ăn hạt nguyên hạt hoặc các mẩu hạt lớn. Nên xay nhuyễn mịn thành bơ hạt (như bơ lạc, bơ hạt điều) hoặc bột mịn và pha loãng trước khi cho bé ăn.",
    recommendationEn: "Do not give whole nuts or large nut pieces to children under 5. Serve nuts ground into smooth nut butters or fine flours, diluted appropriately."
  },
  {
    foodNamesVi: ["mực", "múc", "bạch tuộc", "bach tuoc", "mực ống", "muc ong"],
    foodNamesEn: ["squid", "octopus", "calamari"],
    minimumAgeMonths: 12,
    riskVi: "kết cấu dai, khó nhai nhuyễn dễ dẫn đến nguy cơ hóc nghẹn đường thở nghiêm trọng, đồng thời hải sản thân mềm có tỷ lệ gây phản ứng dị ứng cao.",
    riskEn: "tough, rubbery texture which is very difficult for infants to chew properly, posing a major choking risk; high potential for allergic reactions.",
    recommendationVi: "Tránh cho trẻ ăn mực hoặc bạch tuộc dai trước 12 tháng tuổi. Sau 12 tháng, chỉ cho ăn khi đã được cắt thật nhỏ, băm nhuyễn hoặc nấu cực kỳ mềm.",
    recommendationEn: "Avoid giving rubbery squid or octopus before 12 months. After 1 year, serve only when finely minced, pureed, or cooked until extremely soft."
  },
  {
    foodNamesVi: ["nội tạng", "noi tang", "gan động vật", "tim động vật", "phèo phổi", "lòng mề"],
    foodNamesEn: ["organ meat", "liver", "kidney", "gizzard"],
    minimumAgeMonths: 8,
    riskVi: "nguy cơ tích tụ độc tố (nếu nguồn gốc không sạch), lượng Vitamin A quá cao trong gan có thể gây quá liều nếu ăn nhiều, và kết cấu nội tạng thường dai gây hóc.",
    riskEn: "potential accumulation of heavy metals or toxins, and excessively high Vitamin A concentrations (especially in liver) which can be harmful in high doses.",
    recommendationVi: "Chỉ giới thiệu nội tạng (như gan gà, gan lợn sạch) từ 8 tháng tuổi trở lên với tần suất hạn chế (tối đa 1 lần/tuần), băm thật nhuyễn mịn và phải đảm bảo nguồn gốc tuyệt đối an toàn.",
    recommendationEn: "Only introduce clean organ meats (like safe chicken/pork liver) from 8 months onwards, limited to once a week. Mince finely and verify trusted organic sources."
  },
  {
    foodNamesVi: ["đồ ăn mặn", "do an man", "muối", "nước mắm", "mì chính", "hạt nêm", "nhieu muoi", "nhiều muối"],
    foodNamesEn: ["salt", "salted food", "sodium", "fish sauce", "msg"],
    minimumAgeMonths: 12,
    riskVi: "gây gánh nặng và tổn thương lên chức năng thận chưa trưởng thành của trẻ, đồng thời tạo thói quen ăn mặn không tốt cho tim mạch sau này.",
    riskEn: "excessive sodium overload which damages the infant's immature kidneys and builds unhealthy high-sodium taste preferences.",
    recommendationVi: "Tuyệt đối không nêm thêm muối, nước mắm, hạt nêm hay mì chính vào đồ ăn dặm của trẻ dưới 12 tháng tuổi. Lượng natri tự nhiên trong thực phẩm đã đủ cho nhu cầu của bé.",
    recommendationEn: "Do not add any salt, fish sauce, or seasoning to food for babies under 12 months. Natural sodium in ingredients is fully sufficient."
  },
  {
    foodNamesVi: ["nguy cơ hóc", "nguy co hoc", "hóc nghẹn", "hoc nghen", "nho nguyên quả", "cà chua bi nguyên quả", "thạch", "kẹo cứng", "keo cung"],
    foodNamesEn: ["choking hazard", "choking", "whole grapes", "jelly", "hard candy", "cherry tomatoes"],
    minimumAgeMonths: 36,
    riskVi: "vật tròn, trơn, dai hoặc cứng dễ bít kín hoàn toàn đường thở của bé, gây ngạt cấp tính nguy kịch.",
    riskEn: "round, slippery, chewy, or hard textures can completely block the child's airway, leading to critical acute asphyxiation.",
    recommendationVi: "Tránh xa kẹo cứng, thạch dai, nho nguyên quả, cà chua bi nguyên quả. Phải cắt dọc nho hoặc cà chua thành các miếng nhỏ thuôn dài trước khi cho bé tự ăn.",
    recommendationEn: "Avoid hard candies, tough jellies, whole grapes, or whole cherry tomatoes. Always slice round items vertically into long, thin quarters before serving."
  }
];
