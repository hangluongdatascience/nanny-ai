# NANNY - Ghi chú kiến trúc cho mình

Tài liệu này viết theo kiểu dễ hiểu để nắm nhanh app đang hoạt động như thế nào: các agent nói chuyện với nhau ra sao, khi nào dùng Gemini thật, khi nào fallback mock, và dữ liệu của bé được lưu ở đâu.

---

## 1. Tổng quan luồng app

NANNY là app React chạy trên trình duyệt, có một server Node/Express nhỏ ở local để xử lý API AI.

```mermaid
flowchart TD
  User[Mẹ dùng app trên trình duyệt] --> UI[React UI]
  UI --> LS[(LocalStorage trong trình duyệt)]
  UI --> API[Express API: server.ts]
  API --> Orchestrator[OrchestratorAgent]
  Orchestrator --> Agents[Specialized Agents]
  Agents --> Safety[SafetyGuardAgent]
  Safety --> API
  API --> UI
```

Ý chính:

- Form, bảng, biểu đồ chạy ở React.
- Dữ liệu chăm bé được lưu trước hết trong `localStorage` của trình duyệt.
- Khi mẹ bấm cho phép AI phân tích, UI gửi dữ liệu hiện tại lên API local `/api/chat`.
- API gọi `OrchestratorAgent`.
- Orchestrator quyết định gọi agent nào.
- Kết quả cuối luôn đi qua `SafetyGuardAgent` để thêm cảnh báo an toàn.

---

## 2. Các agent trong NANNY

```mermaid
flowchart LR
  Q[Câu hỏi của mẹ] --> O[OrchestratorAgent]

  O -->|Cân nặng, chiều cao, vòng đầu| G[GrowthAgent]
  O -->|Ngủ, bú, bỉm, phân, EASY| R[RoutineAgent]
  O -->|Ăn dặm, dị ứng, thực phẩm| N[NutritionAgent]
  O -->|Tiêm, sốt, bệnh, khám| H[HealthAgent]
  O -->|Lẫy, bò, ngồi, nói, mốc phát triển| D[DevelopmentAgent]

  G --> S[SafetyGuardAgent]
  R --> S
  N --> S
  H --> S
  D --> S

  S --> A[Câu trả lời cuối cùng]
```

Vai trò từng agent:

- `OrchestratorAgent`: người điều phối. Đọc câu hỏi và chọn agent phù hợp.
- `GrowthAgent`: cân nặng, chiều cao, vòng đầu, biểu đồ tăng trưởng.
- `RoutineAgent`: ngủ, bú, bỉm, phân, nếp sinh hoạt.
- `NutritionAgent`: ăn dặm, món ăn, phản ứng, dị ứng, an toàn thực phẩm.
- `HealthAgent`: vaccine, sốt sau tiêm, lịch khám, bệnh sử.
- `DevelopmentAgent`: mốc phát triển như lẫy, bò, ngồi, đứng, nói.
- `SafetyGuardAgent`: lớp kiểm tra cuối, nhắc rằng NANNY không chẩn đoán/thay bác sĩ.

---

## 3. Khi nào dùng Gemini thật, khi nào dùng mock?

Server đọc API key từ file `.env`:

```env
GEMINI_API_KEY=...
```

Luồng quyết định:

```mermaid
flowchart TD
  API[/api/chat] --> HasKey{Có GEMINI_API_KEY?}

  HasKey -->|Có| Gemini[Google Gemini API]
  Gemini --> OK{Gọi model thành công?}
  OK -->|Có| Online[Online agent response simulated=false]
  OK -->|Lỗi| Offline[Fallback offline mock simulated=true]

  HasKey -->|Không| Offline

  Offline --> Mock[Mock/local agent logic]
  Online --> Response[Trả response về UI]
  Mock --> Response
```

Cách biết local đang dùng gì:

- Nếu response API có:

```json
"simulated": false
```

thì đang dùng Gemini thật.

- Nếu response API có:

```json
"simulated": true
```

thì đang dùng mock/offline agent.

Lưu ý:

- Không submit file `.env` có key thật.
- Chỉ submit `.env.example`.
- Người chấm tự thêm API key nếu muốn test online.

---

## 4. Câu hỏi gợi ý hoạt động thế nào?

Hiện tại các câu hỏi gợi ý trong UI là text được gửi vào `/api/chat`.

Ví dụ:

```text
What physical milestones to expect at this age?
```

UI gửi câu này lên server, rồi `OrchestratorAgent` tự đoán intent.

Vấn đề từng gặp:

- Nếu offline classifier đoán quá rộng, câu milestone có thể kéo thêm `NutritionAgent`.
- Nếu dùng Gemini thật, model hiểu nghĩa tốt hơn nên route thường đúng hơn.

Cách cải thiện lâu dài:

- Mỗi chip gợi ý nên có metadata:

```ts
{
  label: "What physical milestones to expect at this age?",
  domains: ["development"]
}
```

- Khi click chip, UI gửi `forcedDomains`.
- Server dùng `forcedDomains` thay vì đoán lại.

Đây là hướng tốt nhất nếu muốn demo ổn định tuyệt đối.

---

## 5. Dữ liệu được lưu như thế nào?

NANNY dùng `localStorage`, nghĩa là dữ liệu nằm trong trình duyệt trên máy của mẹ.

```mermaid
flowchart TD
  Form[Form nhập liệu] --> State[React state]
  State --> Effect[useEffect đồng bộ]
  Effect --> Storage[(LocalStorage)]

  Storage --> Load[App mở lại]
  Load --> State
  State --> UI[Hiển thị dashboard, chart, timeline]
```

Các key chính:

```text
care_lang
care_baby_info
care_growth_logs
care_routine_logs
care_food_logs
care_vaccination_logs
care_medical_logs
care_tried_foods
care_checked_milestones
care_custom_milestones
```

Ý nghĩa:

- `care_baby_info`: hồ sơ bé.
- `care_growth_logs`: cân nặng, chiều cao, vòng đầu.
- `care_routine_logs`: ngủ, bú, bỉm.
- `care_food_logs`: ăn dặm và phản ứng.
- `care_vaccination_logs`: lịch tiêm.
- `care_medical_logs`: lịch sử bệnh/khám.
- `care_checked_milestones`: mốc phát triển đã tick.
- `care_custom_milestones`: mốc mẹ tự ghi.
- `care_lang`: ngôn ngữ UI.

---

## 6. Luồng backup/restore

```mermaid
flowchart LR
  LS[(LocalStorage)] --> Export[Export JSON]
  Export --> File[File backup .json]
  File --> Import[Import JSON]
  Import --> Restore[Khôi phục vào React state]
  Restore --> LS
```

Export:

- Gom toàn bộ dữ liệu app.
- Tạo file `.json`.
- Mẹ có thể lưu lại để chuyển máy hoặc backup.

Import:

- Đọc file `.json`.
- Validate cơ bản.
- Ghi lại vào state.
- State tự sync về LocalStorage.

Delete:

- App chỉ xoá các key của NANNY.
- Không dùng `localStorage.clear()` nữa để tránh xoá nhầm dữ liệu app khác cùng domain.

---

## 7. Luồng AI phân tích dữ liệu hiện tại

```mermaid
flowchart TD
  Consent{Mẹ đã bấm cho phép AI phân tích?}
  Consent -->|Chưa| Block[Không gửi dữ liệu lên /api/chat]
  Consent -->|Rồi| Collect[Thu thập profile + logs hiện tại]
  Collect --> API[/api/chat]
  API --> O[OrchestratorAgent]
  O --> A[Agent phù hợp]
  A --> S[SafetyGuardAgent]
  S --> UI[Hiển thị trả lời]
```

Điểm riêng tư:

- Dữ liệu lưu local trước.
- AI chỉ phân tích sau khi mẹ bấm cho phép.
- Nếu không có API key, app dùng mock offline.
- Nếu có API key, server gửi context cần thiết đến Gemini để trả lời.

---

## 8. Tóm tắt ngắn gọn

NANNY có 3 lớp chính:

1. **UI + LocalStorage**
   - Nhập dữ liệu, lưu dữ liệu, hiển thị biểu đồ/timeline.

2. **Agent Orchestration**
   - Orchestrator chọn agent.
   - Agent chuyên môn tạo câu trả lời theo ngữ cảnh.

3. **Safety & Privacy**
   - Cần consent trước khi AI phân tích.
   - SafetyGuard thêm disclaimer.
   - `.env` chứa key không được submit.

Nếu cần giải thích cho người chấm:

> NANNY is local-first. Care data is persisted in browser LocalStorage. The AI layer is an ADK-inspired multi-agent system: the Orchestrator routes user intent to specialized agents, then SafetyGuard audits the final response. With a Gemini key, local API calls Gemini; without a key, the system falls back to deterministic mock agents for demonstration.
