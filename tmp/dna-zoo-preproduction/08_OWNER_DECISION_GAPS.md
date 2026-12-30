# DNA ZOO — Owner Decision Gaps (Pre-implementation)

> **Trạng thái:** **OD-01, OD-02, OD-03, OD-04 APPROVED; OD-05…OD-17 vẫn PROPOSED — chờ Owner.**
> **Mục đích:** Trả lời chính xác: “Còn thiếu quyết định nào trước khi được viết code?”
> **Phân biệt quan trọng:**
> - **D1–D10 = APPROVED** (trụ cột/phạm vi). Không thay đổi trong tài liệu này.
> - **OD-01…OD-17 = chi tiết triển khai dưới D1–D10.** Đây **không phải** quyết định mới về tầm nhìn; chúng cụ thể hóa baseline. Chỉ Owner chốt.
> - Nếu một OD mâu thuẫn D1–D10 → **D1–D10 thắng**; OD phải sửa lại.

## 1. Cách dùng

- Mỗi OD có: **đã có gì**, **thiếu gì**, **lựa chọn**, **đề xuất**, **chặn milestone nào**.
- Owner có thể: **Approve đề xuất**, **Approve có sửa**, hoặc **Reject/yêu cầu phương án khác**.
- Không có mục nào được coi là chốt cho đến khi Owner ghi rõ trong quyết định.

## 2. Ưu tiên

| Nhóm | OD | Chặn gì | Cần trước |
|---|---|---|---|
| **P0 — Bắt buộc trước khi code** | OD-01, OD-02, OD-03, OD-04, OD-05, OD-06, OD-07, OD-08, OD-09 | M1 | Implementation Gate |
| **P1 — Trước khi sản xuất asset** | OD-10, OD-11, OD-12, OD-13 | M2 | Content Gate |
| **P2 — Trước playtest/release** | OD-14, OD-15, OD-16, OD-17 | M3/M4 | Playtest/MVP Gate |

> **Tối thiểu để bắt đầu M1:** OD-01, OD-02, OD-03, OD-04 (đã APPROVED); còn OD-05, OD-06, OD-07, OD-08, OD-09.
> OD-05 có thể chấp thuận **số tạm** cho prototype, miễn ghi rõ “sẽ chốt lại trước M2”.

## 3. P0 — Quyết định chặn M1

### OD-01 — Content matrix (10 DNA / 18 form entries / 17 recipe) — **APPROVED 2026-12-10**

- **Đã có:** D10-A' cho 8–10 DNA, 12–18 forms. `03_CONTENT_MATRIX_PROPOSAL.md` đề xuất 10/18/17.
- **Owner đã chốt:** **A + D** — 10 DNA; 18 form entries (17 fusion + 1 Titan); 17 exact recipes; 8 starter + 2 RP unlock; 3 light goals; T1–T3 data; matrix là **source of truth cho M1**.
- **Tên/lore/flavor:** **PROVISIONAL** — đổi không cần quyết định mới. Element/body/signature/điều kiện recipe: đổi phải trình Owner.
- **Design debt chuyển tiếp:** K-1 (D10 không có form độc quyền) → **đã đóng tại OD-02 (2026-12-10)**; K-3 (RP dư) → **đã đóng tại OD-03 (2026-12-10, generous-by-design)**; K-2 → **đã đóng tại OD-04 (2026-12-10, la bàn đầu game; mở lại M2 nếu playtest xấu)**.
- **Không duyệt bởi OD-01:** fallback/scoring, economy numbers, goal wording, Titan thresholds, UI, stack, fidelity, gate.
- **Chặn:** đã gỡ cho M1 data; M2 asset count theo matrix.
- **Trạng thái:** **APPROVED** (record: `tmp/dna-zoo-owner-decisions/OD-01_CONTENT_MATRIX_DECISION_RECORD.md`)

### OD-02 — Fusion resolution, self-fusion, preview confidence — **APPROVED 2026-12-10**

- **Đã có:** D1-A' fusion-first + max 1–2 decision layers; D4-A always valuable.
- **Owner đã chốt (A + A1):** exact recipe ưu tiên → deterministic fallback; `+2/+2/+1`; tie-break ordinal `F01→F17` độc lập pool; không random; **không self-fusion** (domain + UI + lý do).
- **Pool fallback:** cố định `F01–F15`; `F16`/`F17` chỉ qua exact recipe + goal gate → **K-1 đã đóng**.
- **Preview:** High = exact khả dụng hoặc gap ≥ 2; Medium = gap 1; Low = gap 0; không %, không tên form chưa khám phá; High/Medium/Low là heuristic, không phải xác suất.
- **Snapshot 45 cặp:** chỉ `D01+D08` đổi kết quả (trước đây sau C3 ra F17 qua fallback; nay F01).
- **Chặn:** đã gỡ cho M1 resolver.
- **Trạng thái:** **APPROVED** (record: `tmp/dna-zoo-owner-decisions/OD-02_FUSION_RESOLUTION_DECISION_RECORD.md`)

### OD-03 — Duplicate currency, economy numbers, diminishing, Deep Scan — **APPROVED (2026-12-10)**

- **Chốt (A + A1):** giữ số `02 §9` + cột `duplicateCurrency` trong `03` làm **baseline tuning M1**; tuning trong playtest chỉ được trong bất biến và phải ghi tuning log.
- `duplicateCurrency` cố định **theo form** (9 Coins / 8 RP), không theo cặp; không currency thứ ba.
- Diminishing `1.0/0.6/0.4/0.25/0.15` theo form; **`floor` sau nhân, tối thiểu 1** (loại `ceil` vì phá bất biến); discovery không diminishing; duplicate Mastery +1; discovery > tổng **5 duplicate đầu** (18/13 < 20); từ #6 = 1 đơn vị, không Mastery; duplicate farming không tốt hơn discovery.
- **K-3 đóng (quyết định thiết kế):** MVP **generous-by-design**, không scarcity; RP là nhịp mở khoá sớm, không phải hard gate; giữ D09 50 RP / D10 80 RP; **không** thêm sink chỉ để tiêu hết; dư cuối game là chủ đích. **Mở lại ở M2** nếu playtest cho thấy người chơi bỏ qua D09/D10 hoặc thấy unlock vô nghĩa.
- **Deep Scan:** 10 RP/hint, tối đa **3 hint/playthrough**, chỉ form chưa discovered, không lộ tên.
- **Bỏ Research Grant**; không fusion cost/attempt limit/timer/daily/passive/currency mới.
- **Idempotency:** `rewardId` duy nhất; goal claim một lần; reload không cộng trùng; E-series cập nhật (E-01…E-12).
- **Chặn còn lại:** M1/M2 cần các OD-05…OD-09; OD-03 không duyệt goal wording (OD-04), Titan (OD-05), UI (OD-06), stack (OD-07), fidelity (OD-08), gate (OD-09).
- **Nguồn:** `OD-03_ECONOMY_DECISION_RECORD.md`; `02` §9; `03` §3; `05` §7; `07` §5.
- **Trạng thái:** **APPROVED 2026-12-10**

### OD-04 — 3 goals: wording, target, order, reward — **APPROVED (2026-12-10)**

- **Đã có:** D5-A' (Research/Contract + Collection/Exhibit; ≤ 3 goals; trait/element; không task-list); D10-A' (3 goals nhẹ).
- **Owner đã chốt (A + A1):** đúng **3 goals** (2 Research + 1 Exhibit); target giữ nguyên — C1 `KeenSight` + `Swift`; C2 `Armored` + `Regenerative`; C3 trưng bày 3 forms, ≥2 element, ≥1 `Regenerative`. Không goal thứ 4/item/fetch quest.
- **Unlock:** C1 từ đầu; C2 sau discovery đầu; C3 sau 3 discoveries. Không kéo dài C3 bằng điều kiện mới.
- **Claim/reward:** claim thủ công; không expiry/timer; ID `goal:C1`, `goal:C2`, `goal:C3`; **30 RP / 40 Coins / 60 Coins**; claim idempotent (reload/gửi lại/claim đồng thời không cộng trùng).
- **Hint:** C1 → F16, C2 → F13, C3 → F17; không lộ tên form chưa discovered.
- **K-2 đóng bằng design statement:** goals là **la bàn đầu game**, không phải progression dài hạn; hoàn thành cả 3 sau ~3 fusion là chủ đích MVP nhưng là **giả định cần playtest** (không tuyên bố đã vui). **Mở lại M2** nếu goals quá nhanh/thiếu định hướng/mất động lực.
- **Titan boundary:** C3 chỉ trả **60 Coins**, **không** cấp Titan step/currency; ghi nhận **T2 có thể đạt trước T1**; thresholds/thứ tự T1–T3 → **OD-05**.
- **Nguồn:** `OD-04_GOALS_DECISION_RECORD.md`; `02` §10; `03` §6; `05` §8; `07` §6.
- **Trạng thái:** **APPROVED 2026-12-10**

### OD-05 — Titan T1–T3: điều kiện, reveal, reward

- **Đã có:** D9-A (progress rõ, ≥ 1 milestone trong MVP, reveal nhẹ, không full asset bắt buộc, không hệ thống riêng); D10-A' (1 Titan progress).
- **Thiếu:**
  - T1 = 6 forms, T2 = 2/3 goals, T3 = 12 forms + Nature/Armored display?
  - “Milestone có ý nghĩa” = T3?
  - Reveal = Specimen Card + plaque + Codex entry (không full sprite) có đủ?
  - Reward 80 Coins + 40 RP một lần?
- **Lựa chọn:**
  - **A (đề xuất):** Duyệt T1–T3 trong `02` §13 + `03` §7; T3 là milestone; reveal card/plaque.
  - B: Đổi điều kiện/ngưỡng.
  - C: Yêu cầu thêm static full-body Titan (tăng art scope — cần cân nhắc D9).
- **Đề xuất:** A.
- **Chặn:** M1 (điều kiện tạm), M2 (reveal asset).
- **Trạng thái:** **PENDING**

### OD-06 — UX flow & screen set (low-fi)

- **Đã có:** D1-A' (2 decision layers), D5-A' (zoo showcase nhẹ), D3-A1 (specimen language).
- **Thiếu:**
  - Screen set Lab/Zoo/Codex/Result/Settings/Onboarding có đúng?
  - Luồng 1-click giữa 3 màn hình?
  - Mobile layout (stack dọc) có ổn?
  - “Pending Result” khi storage đầy có được duyệt?
- **Lựa chọn:**
  - **A (đề xuất):** Duyệt IA trong `02` §4 + `05` §12.
  - B: Yêu cầu wireframe chi tiết trước khi code (thêm thời gian M1).
  - C: Đổi flow (ví dụ gộp Zoo/Codex) — cần cân nhắc D5/D3.
- **Đề xuất:** A; wireframe chi tiết thuộc OD-12 (M2).
- **Chặn:** M1.
- **Trạng thái:** **PENDING**

### OD-07 — Tech stack, app location, save schema

- **Đã có:** D7-A (module độc lập, integration-ready, không tích hợp A2OJ); D10-A' (local save/load).
- **Thiếu:**
  - App root `dna-zoo/` độc lập hay route trong A2OJ?
  - Vite hay Next.js static?
  - Zustand hay store tự viết?
  - Save schema v1 + migration policy.
  - Có được thêm file vào repo A2OJ không (dù chỉ thư mục mới)?
- **Lựa chọn:**
  - **A (đề xuất):** App riêng `dna-zoo/`, Vite + React + TS, Zustand, versioned localStorage; **không** sửa file A2OJ hiện có.
  - B: Route cô lập trong A2OJ (chấp nhận rủi ro D7-A).
  - C: Monorepo package.
- **Đề xuất:** A.
- **Chặn:** M1.
- **Trạng thái:** **PENDING**

### OD-08 — Prototype fidelity (placeholder vs style bible)

- **Đã có:** D2-A2/D3-A1 (2D layered, Bio-Lab identity); D3 yêu cầu style bible proposal (chưa duyệt).
- **Thiếu:**
  - M1 dùng placeholder mức nào? (silhouette/token/màu token)
  - Có cần style test trước M1 không, hay sau?
  - Có được dùng asset tạm không match style bible?
- **Lựa chọn:**
  - **A (đề xuất):** M1 dùng placeholder đúng token/màu/shape language nhưng **không** asset final; style test ở đầu M2.
  - B: Làm style test trước M1 (tăng thời gian, giảm rủi ro art).
  - C: Dùng asset “gần final” ngay M1 (đắt, dễ phải làm lại).
- **Đề xuất:** A; nếu Owner muốn giảm rủi ro art, chọn B.
- **Chặn:** M1.
- **Trạng thái:** **PENDING**

### OD-09 — Implementation Gate (M1 authorization)

- **Đã có:** Chưa có authorization nào.
- **Thiếu:** Owner có cấp phép code M1 không, với phạm vi nào?
- **Lựa chọn:**
  - **A (đề xuất):** Cấp gate **chỉ cho M1 Playable Prototype** theo `09_PLAYABLE_PROTOTYPE_MILESTONE.md`; mọi milestone sau cần gate mới.
  - B: Cấp gate M1 + M2 (rộng hơn, rủi ro cao hơn khi spec còn đổi).
  - C: Chưa cấp; yêu cầu thêm tài liệu.
- **Đề xuất:** A.
- **Chặn:** Toàn bộ implementation.
- **Trạng thái:** **PENDING**

## 4. P1 — Trước khi sản xuất asset (M2)

### OD-10 — Style bible v0.1 approval

- **Đã có:** `04_MINIMAL_STYLE_BIBLE.md` (proposal).
- **Thiếu:** Duyệt palette/typography/font license/shape rules/creature rules/UI language/style test acceptance.
- **Lựa chọn:**
  - **A (đề xuất):** Duyệt v0.1 làm baseline; cho phép tinh chỉnh trong style test.
  - B: Duyệt có sửa cụ thể.
  - C: Yêu cầu proposal khác.
- **Đề xuất:** A.
- **Chặn:** M2 asset production.
- **Trạng thái:** **PENDING**

### OD-11 — Art budget, team capacity, timeline

- **Đã có:** UNKNOWN (audit F-12).
- **Thiếu:** Bao nhiêu người, bao nhiêu ngày, ai làm art, có outsource không.
- **Lựa chọn:**
  - **A (đề xuất):** Chốt capacity tối thiểu cho M1/M2; dùng effort ranges trong `06` để lập kế hoạch.
  - B: Giảm asset scope (nhiều static card hơn sprite).
- **Đề xuất:** A + phương án B dự phòng.
- **Chặn:** M2 timeline; ảnh hưởng M3/M4.
- **Trạng thái:** **PENDING**

### OD-12 — High-fidelity UI spec / component states

- **Đã có:** IA ở OD-06; token ở `04`.
- **Thiếu:** Wireframe chi tiết + state matrix (empty/loading/disabled/error/success) + copy.
- **Lựa chọn:**
  - **A (đề xuất):** Duyệt wireframe + state matrix trước M2.
  - B: Làm song song trong M2 (rủi ro rework).
- **Đề xuất:** A.
- **Chặn:** M2 UI polish.
- **Trạng thái:** **PENDING**

### OD-13 — Accessibility & performance targets

- **Đã có:** D2-A2 ưu tiên web performance/responsive/low-end.
- **Thiếu:** Có giữ WCAG 2.2 AA không? Budget JS/asset/FPS? Device matrix?
- **Lựa chọn:**
  - **A (đề xuất):** Giữ target trong `04` §11 + `05` §13 + `07` §9–10.
  - B: Nới target cho MVP nội bộ (ghi rõ ngoại lệ).
- **Đề xuất:** A.
- **Chặn:** M2 gate, M4.
- **Trạng thái:** **PENDING**

## 5. P2 — Trước playtest/release (M3/M4)

### OD-14 — Playtest protocol & success thresholds

- **Đã có:** Đề xuất trong `07` §11.
- **Thiếu:** Chốt ngưỡng, số người, thiết bị, moderator, mức bằng chứng.
- **Lựa chọn:**
  - **A (đề xuất):** Duyệt protocol + ngưỡng 70/70/60%.
  - B: Điều chỉnh ngưỡng.
- **Đề xuất:** A.
- **Chặn:** M3 gate.
- **Trạng thái:** **PENDING**

### OD-15 — Brand, audience, localization, monetization

- **Đã có:** “DNA ZOO” working title; audience giả định; chưa chốt ngôn ngữ/monetization.
- **Thiếu:**
  - Tên chính thức hay giữ working title?
  - Audience chính có phải học sinh A2OJ không?
  - UI tiếng Việt only hay song ngữ?
  - Xác nhận **không monetization/ads** trong MVP?
- **Lựa chọn:**
  - **A (đề xuất):** Giữ “DNA ZOO” working title; tiếng Việt; không monetization; học sinh A2OJ là audience chính nhưng game độc lập.
  - B: Khác theo Owner.
- **Đề xuất:** A.
- **Chặn:** M4 copy/brand; monetization phải chốt trước release.
- **Trạng thái:** **PENDING**

### OD-16 — Telemetry/analytics/privacy

- **Đã có:** D7-A/D8-A (độc lập, không ảnh hưởng A2OJ).
- **Thiếu:** Có telemetry không? Nếu có, thu gì, lưu đâu, privacy thế nào?
- **Lựa chọn:**
  - **A (đề xuất):** Không telemetry trong MVP; playtest thu qua moderator.
  - B: Telemetry tối thiểu, local-only export.
  - C: Analytics server (cần quyết định privacy riêng, không khuyến nghị MVP).
- **Đề xuất:** A.
- **Chặn:** M3/M4 nếu chọn B/C.
- **Trạng thái:** **PENDING**

### OD-17 — MVP scope freeze, release criteria, effort recalibration

- **Đã có:** D10-A'; roadmap/QA proposal.
- **Thiếu:**
  - Xác nhận “MVP = đúng danh sách D10-A', không thêm”.
  - Release criteria cuối (ai nghiệm thu, bằng chứng gì).
  - Recalibrate effort sau OD-07/OD-11.
- **Lựa chọn:**
  - **A (đề xuất):** Freeze scope theo D10-A'; nghiệm thu theo `07` §13; effort cập nhật sau OD-11.
  - B: Điều chỉnh scope (phải quyết định Owner riêng, không tự động).
- **Đề xuất:** A.
- **Chặn:** M4/MVP Gate.
- **Trạng thái:** **PENDING**

## 6. Những gì KHÔNG cần quyết định bây giờ

Các nội dung sau **không** nằm trong MVP; không đưa vào OD:

- A2OJ integration thực tế (cần quyết định riêng sau technical audit — D7-A).
- Learning reward/cosmetic linkage (D8-B — chưa duyệt, cần quyết định riêng).
- Biome thứ 2, expedition, visitor NPC, decoration economy, breeding, combat, PvP, trading, marketplace.
- Monetization nâng cao, live-ops, seasonal content, leaderboard, social.
- 3D/2.5D nâng cấp (chỉ khi có bằng chứng — D2-A2).
- Mutation risk/stability system (không bắt buộc — D1-A').
- Cloud save/account system.

## 7. Tổng hợp trạng thái

| OD | Nội dung | Nhóm | Trạng thái |
|---|---|---|---|
| OD-01 | Content matrix | P0 | **APPROVED 2026-12-10** |
| OD-02 | Fusion resolution | P0 | **APPROVED 2026-12-10** |
| OD-03 | Economy/duplicate | P0 | **APPROVED 2026-12-10** |
| OD-04 | 3 goals | P0 | **APPROVED 2026-12-10** |
| OD-05 | Titan T1–T3 | P0 | PENDING |
| OD-06 | UX flow/screens | P0 | PENDING |
| OD-07 | Tech stack/app root/save | P0 | PENDING |
| OD-08 | Prototype fidelity | P0 | PENDING |
| OD-09 | Implementation Gate | P0 | PENDING |
| OD-10 | Style bible | P1 | PENDING |
| OD-11 | Art budget/team | P1 | PENDING |
| OD-12 | Hi-fi UI spec | P1 | PENDING |
| OD-13 | A11y/perf targets | P1 | PENDING |
| OD-14 | Playtest protocol | P2 | PENDING |
| OD-15 | Brand/audience/localization/monetization | P2 | PENDING |
| OD-16 | Telemetry/privacy | P2 | PENDING |
| OD-17 | Scope freeze/release criteria | P2 | PENDING |

**Không OD nào được tự chuyển sang APPROVED.** Owner quyết định từng mục hoặc theo nhóm.
