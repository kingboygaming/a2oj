# REVIEW_EVIDENCE_INDEX.md

## DNA ZOO — Chỉ mục bằng chứng review

> Mục tiêu: phân biệt rõ cái gì đã đọc/xác minh, cái gì suy luận, cái gì chưa biết.

---

## 1. Phạm vi đã đọc

### Concept docs (đọc đầy đủ)
1. `tmp/dna-zoo-design/GAME_VISION.md`
2. `tmp/dna-zoo-design/CORE_GAMEPLAY_DESIGN.md`
3. `tmp/dna-zoo-design/DNA_FUSION_SYSTEM.md`
4. `tmp/dna-zoo-design/CREATURE_DESIGN_SYSTEM.md`
5. `tmp/dna-zoo-design/ZOO_MANAGEMENT_DESIGN.md`
6. `tmp/dna-zoo-design/VISUAL_DIRECTION_COMPARISON.md`
7. `tmp/dna-zoo-design/ART_DIRECTION_PROPOSALS.md`
8. `tmp/dna-zoo-design/A2OJ_INTEGRATION_REVIEW.md`
9. `tmp/dna-zoo-design/MVP_PROPOSAL.md`
10. `tmp/dna-zoo-design/OWNER_DECISION_WORKSHOP.md`

### Repo context tối thiểu (đọc/xác minh)
- `package.json` (đầu file, dependencies/scripts)
- `README.md` (đầu file)
- Danh sách `src/app` (top-level names)
- Kiểm tra tồn tại `tmp/dna-zoo-design` và `tmp/dna-zoo-independent-review`

## 2. Bằng chứng VERIFIED

| ID | Bằng chứng | Nguồn |
|---|---|---|
| V-001 | A2OJ là Next.js/React app, có scripts dev/build/start | `package.json` |
| V-002 | Dependencies gồm `three`, `@react-three/fiber`, `@react-three/drei` | `package.json` |
| V-003 | A2OJ định vị là online judge lớp/khối chuyên Tin; có login teacher/student; có chess arena | `README.md` |
| V-004 | Có route/module `chess` | `src/app/chess` |
| V-005 | Có các route `battle`, `gacha`, `world` (tồn tại) | `src/app` listing |
| V-006 | Concept DNA ZOO gồm 10 tài liệu với D1-D10 PENDING | `tmp/dna-zoo-design/*` |
| V-007 | Concept gốc khuyến nghị Fusion-first, 2.5D, Whimsical Bio-Lab, MVP 12–16 DNA / 20–30 sinh vật / 2 habitats / 1 Đại Thú | `CORE_GAMEPLAY_DESIGN.md`, `VISUAL_DIRECTION_COMPARISON.md`, `ART_DIRECTION_PROPOSALS.md`, `MVP_PROPOSAL.md` |
| V-008 | Không có sửa đổi vào tài liệu concept gốc trong đợt review này | Chỉ tạo file mới trong `tmp/dna-zoo-independent-review/` |

## 3. REASONED (suy luận có cơ sở)

| ID | Suy luận | Cơ sở |
|---|---|---|
| R-001 | Fusion-first hiện có nguy cơ thành brute-force combo nếu thiếu decision layer | Loop trong CORE_GAMEPLAY_DESIGN chỉ có chọn 2 DNA + dự đoán mờ |
| R-002 | Zoo hiện thiên showcase/inventory nếu không có objective | ZOO_MANAGEMENT_DESIGN có place/move/income nhưng ít mục tiêu bố trí |
| R-003 | 2D/2D-depth an toàn hơn 2.5D cho MVP khi team/art chưa xác minh | So sánh production/scalability/device risk |
| R-004 | 3D full không phù hợp MVP | Cost pipeline + browser perf + content scale |
| R-005 | Chưa nên tích hợp thực tế vào A2OJ ngay lúc này | Concept chưa playtest, nhiều PENDING |
| R-006 | Không nên nối reward học tập với game ở MVP | Rủi ro fairness/distraction trong bối cảnh judge/contest |

## 4. ASSUMPTION (cần kiểm chứng)

| ID | Giả định | Tác động nếu sai |
|---|---|---|
| A-001 | Audience chính là học sinh A2OJ 10–18 | Tone/UI/độ sâu cần đổi |
| A-002 | Team nhỏ/vừa, không có pipeline 3D đầy đủ | Có thể chọn 2.5D/3D low-poly nếu team mạnh |
| A-003 | Thiết bị người chơi gồm máy yếu | Nếu toàn máy mạnh, ràng buộc perf giảm |
| A-004 | MVP cần ưu tiên ship nhanh để test loop | Nếu mục tiêu là demo wow, visual weight đổi |

## 5. UNKNOWN (chưa đủ thông tin)

| ID | Điều chưa biết | Cách kiểm chứng |
|---|---|---|
| U-001 | Năng lực art 2D/isometric/3D của team | Hỏi Owner/team + art test nhỏ |
| U-002 | Ngân sách/thời gian MVP | Owner xác nhận |
| U-003 | `battle/gacha/world` có phải game modules không, mức độ hoàn thiện | Audit code/QA route |
| U-004 | Auth/DB có sẵn cho game save không | Audit schema/auth code |
| U-005 | Mức độ quan tâm của học sinh với creature collection | Playtest/khảo sát |
| U-006 | Performance budget thực tế trên thiết bị mục tiêu | Device test/profiling |

## 6. Giới hạn kiểm chứng

- Không có playtest, prototype, telemetry, hay benchmark thực tế.
- Không chạy code game (vì chưa có) và không audit sâu toàn bộ A2OJ.
- Không tạo concept art thật; chỉ đánh giá bằng mô tả.
- Các điểm số/trọng số là công cụ ra quyết định tương đối, không phải dữ liệu đo đạc.
