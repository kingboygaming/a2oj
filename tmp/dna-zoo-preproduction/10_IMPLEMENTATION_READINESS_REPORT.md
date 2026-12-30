# DNA ZOO — Implementation Readiness Report

> **Trạng thái:** **PROPOSED — báo cáo cho Owner. KHÔNG phải authorization.**
> **Kết luận ngắn:** **Chưa sẵn sàng để implementation ngay.** OD-01, OD-02, OD-03 và OD-04 đã APPROVED (2026-12-10); còn **4 quyết định P0** (OD-05–OD-08) và **1 gate** (OD-09) phải được Owner chốt trước dòng code đầu tiên.
> **Điều đã xảy ra trong giai đoạn này:** chỉ tạo tài liệu trong `tmp/dna-zoo-preproduction/`. Không sửa code, không tạo prototype, không chạm A2OJ.

## 1. Tóm tắt điều hành

| Câu hỏi | Trả lời |
|---|---|
| Baseline D1–D10 có đủ rõ để làm spec? | **Có.** 10/10 APPROVED, nhất quán, không mâu thuẫn trực tiếp. |
| Spec/architecture/roadmap đã có? | **Có**, trong 11 tài liệu pre-production. |
| Có thể bắt đầu code ngay? | **Không.** Còn 4 quyết định P0 (OD-05–OD-08) + Implementation Gate (OD-09). |
| Có thể bắt đầu M1 sau khi Owner chốt P0? | **Có**, với phạm vi giới hạn trong `09`. |
| Có rủi ro chạm A2OJ? | **Thấp** nếu chọn app riêng (OD-07-A); **cao** nếu chọn route trong A2OJ. |
| Có quyết định nào bị FABLE tự phê duyệt? | **Không.** OD-01, OD-02, OD-03, OD-04 do Owner duyệt; các nội dung còn lại vẫn PROPOSED. |

## 2. Đã sẵn sàng (ready)

| Hạng mục | Bằng chứng | Đánh giá |
|---|---|---|
| Baseline quyết định | `DNA_ZOO_CONSOLIDATED_OWNER_DECISION_BASELINE.md`, `APPROVED_CORE_RULES.md`, `OWNER_DECISION_LOG.md` | **Ready** — D1–D10 APPROVED 2026-12-08 |
| Audit baseline | `01_BASELINE_AUDIT.md` — 15 phát hiện, phân loại rõ | **Ready** |
| Gameplay spec | `02_GAMEPLAY_SPECIFICATION.md` — loop, decision layers, economy, goals, Titan, edge cases | **Ready as proposal** |
| Content matrix | `03_CONTENT_MATRIX_PROPOSAL.md` — 10 DNA, 18 forms, 17 recipe, fallback, reachability check | **Ready as proposal** |
| Style bible | `04_MINIMAL_STYLE_BIBLE.md` — identity, tokens, creature rules, UI language, asset budget | **Ready as proposal** |
| Technical architecture | `05_TECHNICAL_ARCHITECTURE.md` — app isolation, domain, save, PlatformPort, tests | **Ready as proposal** |
| Production roadmap | `06_MVP_PRODUCTION_ROADMAP.md` — M0–M4, gates, effort ranges, risks | **Ready as proposal** |
| QA/acceptance | `07_QA_AND_ACCEPTANCE_PLAN.md` — test matrix, playtest, gate checklists | **Ready as proposal** |
| Decision gaps | `08_OWNER_DECISION_GAPS.md` — OD-01…OD-17 | **Ready** |
| First milestone | `09_PLAYABLE_PROTOTYPE_MILESTONE.md` — scope, exit criteria, demo script | **Ready as proposal** |
| Scope guard | Checklist trong `06` §9 + `01` §6 | **Ready** |

## 3. Chưa sẵn sàng (missing)

### 3.1. Blocking trước M1

| # | Thiếu | Vì sao blocking | Gỡ bằng |
|---|---|---|---|
| B-01 | ~~Chốt content matrix (OD-01)~~ | **Đã gỡ 2026-12-10** — OD-01 APPROVED; matrix là source of truth M1 | `03` + `OD-01_CONTENT_MATRIX_DECISION_RECORD.md` |
| B-02 | ~~Chốt luật fusion + self-fusion (OD-02)~~ | **Đã gỡ 2026-12-10** — OD-02 APPROVED; resolver deterministic, pool F01–F15, không self-fusion | `02` §7 + `05` §6 + `OD-02_FUSION_RESOLUTION_DECISION_RECORD.md` |
| B-03 | ~~Chốt duplicate currency/economy numbers (OD-03)~~ | **Đã gỡ 2026-12-10** — OD-03 APPROVED; baseline số + 9/8 theo form, diminishing + floor min 1, K-3 đóng (generous-by-design) | `02` §9 + `03` §3 + `OD-03_ECONOMY_DECISION_RECORD.md` |
| B-04 | ~~Chốt 3 goals (OD-04)~~ | **Đã gỡ 2026-12-10** — OD-04 APPROVED; 3 goals (2 Research + 1 Exhibit), target/unlock/reward chốt; claim idempotent; K-2 đóng | `02` §10 + `03` §6 + `OD-04_GOALS_DECISION_RECORD.md` |
| B-05 | Chốt Titan T1–T3 (OD-05) | Titan progress là phần của loop | Owner duyệt `02` §13 + `03` §7 |
| B-06 | Chốt UX flow/screen set (OD-06) | Không có IA thì không dựng UI | Owner duyệt `02` §4 |
| B-07 | Chốt app root/stack/save schema (OD-07) | Quyết định cách ly A2OJ + nền kỹ thuật | Owner duyệt `05` |
| B-08 | Chốt prototype fidelity (OD-08) | Tránh làm asset final quá sớm | Owner duyệt `09` §2 |
| B-09 | Cấp Implementation Gate (OD-09) | Không có quyền code | Owner cấp gate M1 |

### 3.2. Blocking trước M2/M3/M4

| # | Thiếu | Chặn | Gỡ bằng |
|---|---|---|---|
| B-10 | Style bible duyệt | M2 asset | OD-10 |
| B-11 | Art budget/team/lịch | M2 timeline | OD-11 |
| B-12 | Hi-fi UI spec/state matrix | M2 polish | OD-12 |
| B-13 | A11y/perf budgets | M2/M4 gate | OD-13 |
| B-14 | Playtest protocol/thresholds | M3 gate | OD-14 |
| B-15 | Brand/audience/localization/monetization | M4 | OD-15 |
| B-16 | Telemetry/privacy | M3/M4 | OD-16 |
| B-17 | Scope freeze/release criteria | M4 | OD-17 |

### 3.3. UNKNOWN (không phải lỗi tài liệu, nhưng phải nêu)

| # | Unknown | Ảnh hưởng | Cách xử lý |
|---|---|---|---|
| U-01 | Team size/skill | Effort/lịch | OD-11 |
| U-02 | Art capacity/outsource | M2 scope | OD-11 |
| U-03 | Ngân sách | Asset/audio/tool | OD-11/OD-17 |
| U-04 | Device matrix thực tế của người chơi | Perf target | OD-13 |
| U-05 | Audience thực (học sinh A2OJ hay khác) | Tone/copy/playtest | OD-15 |
| U-06 | Mức độ “fun” thực tế của resolver | Toàn bộ MVP | M1 prototype + playtest |

## 4. Quyết định cần Owner phê duyệt

### 4.1. Nhóm bắt buộc để mở Implementation Gate

| OD | Nội dung | Đề xuất của FABLE | Trạng thái |
|---|---|---|---|
| OD-01 | 10 DNA / 18 form entries / 17 recipe; 8 starter + 2 unlock | Approve | **APPROVED 2026-12-10** (tên PROVISIONAL) |
| OD-02 | Exact-first + fallback deterministic; pool F01–F15; không self-fusion; preview High/Medium/Low | Approve | **APPROVED 2026-12-10** |
| OD-03 | Duplicate theo form (9 Coins / 8 RP) + diminishing `1.0→0.15` + floor min 1; K-3 generous-by-design; Deep Scan 10 RP × 3 hint | Approve (A + A1) | **APPROVED 2026-12-10** |
| OD-04 | 2 Research + 1 Exhibit; C1/C2/C3 | Approve (A + A1) | **APPROVED 2026-12-10** |
| OD-05 | T1 6 forms / T2 2 goals / T3 12 forms + Nature+Armored | Approve | PENDING |
| OD-06 | Lab/Zoo/Codex/Result/Settings/Onboarding; 1-click | Approve | PENDING |
| OD-07 | App riêng `dna-zoo/`, Vite+React+TS, localStorage v1 | Approve | PENDING |
| OD-08 | Placeholder đúng token; asset final ở M2 | Approve | PENDING |
| OD-09 | Gate **chỉ M1** | Approve | PENDING |

### 4.2. Nhóm cần trước M2 (có thể chốt song song M1)

OD-10 (style bible), OD-11 (budget/team), OD-12 (hi-fi UI), OD-13 (a11y/perf).

### 4.3. Nhóm cần trước M3/M4

OD-14 (playtest), OD-15 (brand/localization/monetization), OD-16 (telemetry), OD-17 (scope freeze/release).

> **Không OD nào được coi là approved cho đến khi Owner ghi rõ.** FABLE không tự chuyển trạng thái.

## 5. Đề xuất Implementation Gate (scope chính xác)

### 5.1. Được phép

Nếu Owner cấp gate, phạm vi **chỉ** gồm:

1. Tạo app độc lập `dna-zoo/` theo OD-07-A (hoặc phương án Owner chọn).
2. Implement M1 trong `09_PLAYABLE_PROTOTYPE_MILESTONE.md`:
   - content 10/18/17 + goals + Titan data;
   - domain resolver/economy/goals/titan + test;
   - state + local save/load/backup/reset;
   - 6 screens + onboarding + result overlay;
   - placeholder art đúng token;
   - e2e smoke + demo evidence.
3. Viết test/README trong app `dna-zoo/`.
4. Báo cáo Prototype Gate + video demo cho Owner.

### 5.2. Không được phép

- Sửa/xóa/di chuyển bất kỳ file nào của A2OJ hiện có.
- Thêm route/dependency vào A2OJ.
- Tích hợp auth/DB/judge/contest/learning của A2OJ.
- Thêm biome/currency/expedition/visitor/decoration/timer/energy/cooldown.
- Dùng 3D/Three.js/R3F.
- Làm asset final/style bible production.
- Monetization/telemetry/network/cloud save.
- M2/M3/M4 hoặc post-MVP.
- Tự chuyển bất kỳ OD/PROPOSED nào thành APPROVED.

### 5.3. Điều kiện của gate

1. Gate **hết hạn** khi M1 exit criteria được đánh giá (pass hoặc fail).
2. Mọi thay đổi ngoài scope phải dừng và xin Owner.
3. Nếu phát hiện mâu thuẫn D1–D10 → dừng, báo Owner, không tự diễn giải.
4. Nếu OD-07 chọn phương án B (route trong A2OJ), gate phải ghi rõ file nào được thêm và cam kết không sửa module khác.

## 6. Đánh giá rủi ro readiness

| Rủi ro | Mức | Ghi chú |
|---|---|---|
| Làm trước khi chốt OD → rework | **Cao** | Vì vậy gate yêu cầu P0 trước |
| Hiểu sai concept docs cũ | **Trung bình** | Đã có mục “không kế thừa” trong `01` §6 |
| Scope drift khi thấy prototype | **Cao** | Gate + checklist + Owner approval |
| Art không kịp | **Trung bình** | Placeholder M1; style test M2 |
| Resolver không vui | **Trung bình** | Test 45 cặp + playtest |
| Chạm A2OJ | **Thấp–TB** | Phụ thuộc OD-07 |
| Save mất dữ liệu test | **Thấp** | Backup + validation từ M1 |

## 7. Điều kiện chuyển sang implementation

Owner được đề nghị:

1. **Đọc** báo cáo này + `08_OWNER_DECISION_GAPS.md`.
2. **Chốt** OD-05…OD-09 (OD-01, OD-02, OD-03, OD-04 đã APPROVED 2026-12-10).
3. **Cấp** Implementation Gate M1 theo §5, hoặc yêu cầu chỉnh tài liệu.
4. Nếu cấp: ghi rõ trong một quyết định Owner (ngày, phạm vi, điều kiện).

**Nếu chưa cấp:** không có code nào được viết; tài liệu giữ nguyên trạng thái PROPOSED.

## 8. Xác minh giai đoạn này

| Kiểm tra | Kết quả |
|---|---|
| Có thay đổi code sản phẩm? | **Không** |
| Có tạo prototype? | **Không** |
| Có sửa A2OJ? | **Không** |
| Có tích hợp A2OJ? | **Không** |
| Có thêm dependency? | **Không** |
| Có thay đổi D1–D10? | **Không** |
| Có tự phê duyệt nội dung mới? | **Không** |
| File thay đổi | Chỉ thư mục `tmp/` (untracked) |

## 9. Kết luận

- **Pre-production: COMPLETE.** Đủ tài liệu để Owner ra quyết định có cơ sở.
- **Implementation: NOT AUTHORIZED.** OD-01, OD-02, OD-03, OD-04 APPROVED; cần OD-05…OD-09 + gate.
- **Đề xuất:** cấp gate **chỉ cho M1 Playable Prototype**, không cấp M2+.

## 10. Điểm dừng

FABLE **dừng tại đây**. Không viết code, không tạo prototype, không mở rộng scope, không tự chốt quyết định.

Chờ Owner:

1. Quyết định OD-05…OD-09 (OD-01, OD-02, OD-03, OD-04 đã chốt).
2. Cấp hoặc từ chối Implementation Gate M1.
