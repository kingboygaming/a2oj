# DECISION_DEPENDENCY_MAP.md

## DNA ZOO — Decision Dependency Map

| Quyết định | Phụ thuộc vào | Ảnh hưởng tới | Ghi chú |
|---|---|---|---|
| D1 (APPROVED) | - | D4, D5, D10, D9 | Fusion-first + decision layer tối giản (max 1-2 cơ chế) |
| D4 (APPROVED) | D1 (APPROVED) | D10, economy feel, duplicate UX | Always Valuable, No New Currency; duplicate -> RP/Coins + Codex/Mastery; có diminishing returns |
| D10 (APPROVED) | D1 (APPROVED), D4 (APPROVED) | D2, D3, D5, D7, D9 | Vertical slice: 8-10 DNA, 12-18 forms, 1 biome, 6-8 slots, 3 goals/contracts nhẹ, 1 Titan progress, local save |
| D5 (APPROVED) | D1 (APPROVED), D10 (APPROVED) | UX màn hình zoo, goal UI, progression feel | Goal-driven showcase nhẹ; trait/element goals; không sim sâu; không task-list máy móc |
| D2 (APPROVED) | D10 (APPROVED), năng lực team (UNKNOWN) | D3, D7, production cost | 2D layered/parallax; không full 3D MVP |
| D3 (APPROVED) | D2 (APPROVED), D1 (APPROVED) | Art pipeline, readability, brand, UI style | Whimsical Bio-Lab + Specimen Card Identity |
| D6 (APPROVED) | D4 (APPROVED), D10 (APPROVED) | Retention/frustration, session pacing | Không hard timer/energy gate trong MVP; pacing bằng tài nguyên/mục tiêu nội tại |
| D8 (APPROVED) | - | Trust/fairness/product boundary, D7 integration policy | Không nối reward học tập với DNA ZOO trong MVP; D8-B chỉ xem xét sau bằng quyết định riêng |
| D9 (APPROVED) | D10 (APPROVED), D1 (APPROVED) | Content pacing, Titan asset/progress | Titan progress rõ, đạt ít nhất 1 cột mốc trong MVP, reveal nhẹ 2D/Specimen Card; không full asset/cinematic |
| D7 (APPROVED) | D1,D2(APPROVED),D10 + audit kỹ thuật (UNKNOWN) | Deployment/data/auth/perf (tương lai) | Integration-ready nhưng độc lập trước; không tích hợp thực tế MVP; tích hợp tương lai cần quyết định Owner riêng |

### OD — Pre-implementation

| Quyết định | Phụ thuộc vào | Ảnh hưởng tới | Ghi chú |
|---|---|---|---|
| OD-01 (APPROVED 2026-12-10) | D10-A', D1-A', D4-A, D5-A', D9-A | OD-02, OD-03, OD-04, OD-05, M1 data/test, M2 asset count | Matrix 10 DNA/18 form entries/17 recipe; 8 starter + 2 RP unlock; tên/flavor PROVISIONAL; element/body/signature ổn định |
| OD-02 (APPROVED 2026-12-10) | OD-01 (APPROVED), D1-A', D4-A | Fusion resolver, Codex discovery feel, giá trị DNA unlock | Exact-first + fallback deterministic; pool F01–F15, F16/F17 chỉ qua recipe; không self-fusion; preview A1. **K-1 đã đóng** (D10 độc quyền F17; D09 F10+F16) |
| OD-03 (APPROVED 2026-12-10) | OD-01 (APPROVED), OD-02 (APPROVED), D4-A, D6-A | Reward UI, duplicate feel, progression pacing | Số baseline giữ nguyên; duplicate theo form 9/8; diminishing 1.0→0.15 + floor min 1; số dư cuối game là **chủ đích**; Deep Scan 10 RP × 3 hint; bỏ Research Grant. **K-3 đã đóng** (mở lại M2 nếu playtest xấu) |
| OD-04 (APPROVED 2026-12-10) | OD-01 (APPROVED), OD-03 (APPROVED), D1-A', D5-A', D10-A' | Goal UI/logic, Titan T2 (OD-05), decision layer 1 | 3 goals (2 Research + 1 Exhibit); target/unlock/reward giữ nguyên; claim thủ công, idempotent; C3 chỉ 60 Coins; **K-2 đã đóng** (la bàn đầu game; mở lại M2 nếu playtest xấu); T2/T1 → OD-05 |
| OD-05 (PENDING) | OD-01 (APPROVED), D9-A, D10-A' | Titan progress/reveal, M2 asset | Chưa rõ T1–T3 có tuần tự |
| OD-06 (PENDING) | D1-A', D5-A', D3-A1 | UI/IA, M1 screens | — |
| OD-07 (PENDING) | D7-A, D10-A' | App isolation, save schema, M1 | Đề xuất app riêng `dna-zoo/` |
| OD-08 (PENDING) | OD-06, OD-07, D3-A1 | Prototype scope, M2 asset timing | — |
| OD-09 (PENDING) | OD-01…OD-08 | Quyền bắt đầu M1 | Gate chỉ M1 |

**Trạng thái:** Tất cả D1-D10 đã APPROVED. OD-01, OD-02, OD-03, OD-04 đã APPROVED (2026-12-10); OD-05…OD-09 vẫn PENDING → Implementation Gate chưa được cấp. Tích hợp A2OJ thực tế (nếu có) là quyết định Owner riêng trong tương lai, ngoài D7-A.
