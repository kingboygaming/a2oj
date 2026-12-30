# DNA ZOO — Baseline Audit

> **Mục tiêu:** Xác minh baseline D1–D10 đủ nhất quán để bước vào pre-production, và xác định chính xác chỗ nào **chưa đủ** để implementation.
> **Phạm vi:** Chỉ đọc tài liệu. Không sửa code, không tạo prototype, không sửa A2OJ.
> **Nguồn chính:** `tmp/dna-zoo-owner-decisions/`, `tmp/dna-zoo-design/`, `tmp/dna-zoo-independent-review/`.

## 1. Nguồn đã audit

| Nguồn | Vai trò | Trạng thái |
|---|---|---|
| `DNA_ZOO_CONSOLIDATED_OWNER_DECISION_BASELINE.md` | Baseline tổng hợp D1–D10 | **EVIDENCE — nguồn hiệu lực** |
| `OWNER_DECISION_LOG.md` | Log trạng thái quyết định | EVIDENCE |
| `APPROVED_CORE_RULES.md` | Nội dung/điều kiện/ranh giới từng quyết định | EVIDENCE |
| `UNRESOLVED_DECISIONS.md` | Tracker quyết định chưa chốt | EVIDENCE |
| `DECISION_DEPENDENCY_MAP.md` | Phụ thuộc giữa quyết định | EVIDENCE |
| `tmp/dna-zoo-design/*` | Concept docs gốc | EVIDENCE — **không phải quyết định** |
| `tmp/dna-zoo-independent-review/*` | Review độc lập, điều kiện/rủi ro | EVIDENCE — **không phải quyết định** |
| `tmp/dna-zoo-decision-spec/*` | Quy trình workshop | EVIDENCE — **không phải quyết định** |

## 2. Xác minh trạng thái D1–D10

| ID | Lựa chọn APPROVED | Ngày | Audit |
|---|---|---|---|
| D1 | `D1-A'` — Fusion-first + decision layer tối giản | 2026-12-08 | **Hợp lệ** — có nội dung, điều kiện, ranh giới |
| D2 | `D2-A2` — 2D có chiều sâu (Layered/Parallax) | 2026-12-08 | **Hợp lệ** |
| D3 | `D3-A1` — Whimsical Bio-Lab + Specimen Card Identity | 2026-12-08 | **Hợp lệ** — style bible vẫn là điều kiện đề xuất, chưa duyệt |
| D4 | `D4-A` — Always Valuable, No New Currency | 2026-12-08 | **Hợp lệ** |
| D5 | `D5-A'` — Goal-driven Showcase nhẹ | 2026-12-08 | **Hợp lệ** |
| D6 | `D6-A` — Không hard timer/energy gate | 2026-12-08 | **Hợp lệ** |
| D7 | `D7-A` — Integration-ready nhưng độc lập trước | 2026-12-08 | **Hợp lệ** |
| D8 | `D8-A` — Không kết nối learning reward trong MVP | 2026-12-08 | **Hợp lệ** |
| D9 | `D9-A` — Titan progress + 1 milestone + reveal nhẹ | 2026-12-08 | **Hợp lệ** — milestone cụ thể chưa chốt |
| D10 | `D10-A'` — Vertical Slice tối giản | 2026-12-08 | **Hợp lệ** |

**Kết luận xác minh:** Không có quyết định D1–D10 nào ở trạng thái PENDING/AWAITING_OWNER. Không phát hiện quyết định nào bị ghi nhận sai ngày/trạng thái. Không có mâu thuẫn trực tiếp giữa các quyết định.

## 3. Kiểm tra nhất quán chéo

| Cặp | Kết quả | Ghi chú |
|---|---|---|
| D1 ↔ D5 | **Nhất quán** | Fusion-first; zoo showcase/goal nhẹ; max 1–2 decision layers |
| D1 ↔ D10 | **Nhất quán** | 2 DNA slots; 3 goals; 1 Titan progress; không deep sim |
| D4 ↔ D5 | **Nhất quán** | Reward dùng RP/Coins + Codex/Mastery; không currency mới |
| D4 ↔ D6 | **Nhất quán** | Không fail/loss; không timer pressure; pacing bằng tài nguyên |
| D4 ↔ D9 | **Nhất quán** | Titan không tạo currency/event system riêng |
| D2 ↔ D3 | **Nhất quán** | 2D layered + illustration/sprite + Specimen Card |
| D2 ↔ D10 | **Nhất quán** | Scope nhỏ, web-friendly, không full 3D |
| D3 ↔ D5 | **Nhất quán** | Habitat giữ Bio-Lab identity; goals/exhibit UI dùng specimen language |
| D6 ↔ D10 | **Nhất quán** | Không timer/energy; không expedition ngoài scope |
| D7 ↔ D8 | **Nhất quán** | Độc lập, local save, không learning reward |
| D7 ↔ D10 | **Nhất quán** | Không tích hợp A2OJ thực tế; MVP tự đứng |
| D8 ↔ D9 | **Nhất quán** | Titan progress không phụ thuộc learning activity |
| D9 ↔ D10 | **Nhất quán** | 1 Titan progress; reveal nhẹ; không full asset bắt buộc |

**Không phát hiện mâu thuẫn quyết định.** Các “mâu thuẫn” còn lại là giữa **concept docs gốc** và **baseline đã chốt**, không phải giữa các quyết định.

## 4. Phát hiện audit

### F-01 — “8–10 DNA ban đầu” chưa phân biệt starter pool và total pool

- **Mức độ:** Major (blocking cho content/prototype).
- **Quan sát:** D10 ghi “8–10 DNA ban đầu”, nhưng không nói 8–10 là số DNA người chơi nhận lúc bắt đầu, hay tổng số DNA trong slice.
- **Ảnh hưởng:** Content matrix, onboarding, unlock progression, test “all DNA reachable”.
- **Đề xuất:** 8 DNA starter + 2 DNA unlockable bằng RP = 10 DNA tổng. Nếu Owner muốn cả 10 starter, không tăng scope content, chỉ đổi phân phối.
- **Cần Owner:** Có — OD-01. *(Đã chốt 2026-12-10: 8 starter + 2 RP unlock.)*

### F-02 — Tỷ lệ 3 goals chưa chốt

- **Mức độ:** Major.
- **Quan sát:** D5 cho phép Research/Contract Objective + Collection/Exhibit Milestone; D10 chốt “3 contracts/goals nhẹ”. Chưa chốt bao nhiêu contract, bao nhiêu exhibit milestone.
- **Đề xuất:** 2 Research Contracts + 1 Exhibit Milestone = 3 goals. Không thêm goal thứ 4.
- **Cần Owner:** Có — OD-04. *(Đã chốt 2026-12-10: A + A1 — 2 Research + 1 Exhibit; C1/C2/C3 giữ target/unlock; claim thủ công, reward 30 RP/40 Coins/60 Coins; K-2 đóng.)*

### F-03 — “Duplicate → RP hoặc Coins” chưa có quy tắc chọn

- **Mức độ:** Major.
- **Quan sát:** D4-A dùng “hoặc”, không nói khi nào RP, khi nào Coins. Nếu mỗi duplicate cho cả hai, có thể bị hiểu là vượt nghĩa “hoặc”; nếu chỉ một, cần bảo đảm không dead-end.
- **Đề xuất:** Mỗi form có `duplicateCurrency` cố định (RP hoặc Coins) + Codex/Mastery; first discovery có thể thưởng cả hai. ~~Khi Coins < phí fusion, áp dụng “Research Grant” miễn phí để không dead-end.~~ *(OD-03 đã bỏ Research Grant; không có fusion cost nên không cần.)* Chi tiết tại `02_GAMEPLAY_SPECIFICATION.md`.
- **Cần Owner:** Có — OD-03. *(Đã chốt 2026-12-10: 9 Coins / 8 RP theo form; bỏ Research Grant.)*

### F-04 — Chưa có style bible được duyệt

- **Mức độ:** Major (blocking cho asset production, không blocking cho logic prototype).
- **Quan sát:** D3 yêu cầu FABLE **đề xuất** style bible tối thiểu; bản thân style bible chưa được Owner duyệt.
- **Đề xuất:** `04_MINIMAL_STYLE_BIBLE.md` là v0.1 proposal. M1 có thể dùng placeholder theo token/style target; asset production thật cần OD-10.
- **Cần Owner:** Có — OD-10 (trước M2).

### F-05 — Vị trí vật lý của module độc lập chưa chốt

- **Mức độ:** Major (blocking cho M1 setup).
- **Quan sát:** D7-A yêu cầu module/game độc lập, không tích hợp A2OJ, nhưng không chốt app root, build tool, hay cách ly repo.
- **Đề xuất:** App standalone `dna-zoo/` với package riêng; không import từ A2OJ; local build. Chi tiết tại `05_TECHNICAL_ARCHITECTURE.md`.
- **Cần Owner:** Có — OD-07.

### F-06 — “1 cột mốc Titan có ý nghĩa” chưa được định nghĩa

- **Mức độ:** Major.
- **Quan sát:** D9 yêu cầu ít nhất 1 milestone trong MVP, nhưng không chốt điều kiện, mức reveal, hay cách hiển thị.
- **Đề xuất:** 3 bước progress; milestone có ý nghĩa là “T3 — Sanctuary Acknowledged”: 12 forms + trưng bày form có Nature + Armored (T2 = 2/3 goals là bước trước), reveal bằng Specimen Card + plaque, không cần full Titan asset.
- **Cần Owner:** Có — OD-05.

### F-07 — Concept docs chứa cơ chế would-be timer/energy/expedition

- **Mức độ:** Major (rủi ro scope).
- **Quan sát:** `CORE_GAMEPLAY_DESIGN.md`, `ZOO_MANAGEMENT_DESIGN.md`, `MVP_PROPOSAL.md` có expedition, visitor income, passive income, daily reward, timer nhẹ.
- **Đánh giá:** Các nội dung này **không được kế thừa** vào MVP vì D6-A/D10-A' loại timer/expedition/hệ thống phụ. Pre-production phải chủ động loại bỏ.
- **Cần Owner:** Không cần quyết định mới; đây là tuân thủ D6/D10. Nếu Owner muốn thêm, cần quyết định mới và mở scope.

### F-08 — Concept docs chứa nội dung bị D4/D10 thay thế

- **Mức độ:** Major (rủi ro hiểu sai).
- **Quan sát:** DNA Shard/Fragment/byproduct, random mutation, stability risk, 3-slot fusion, 12–16 DNA, 20–30 sinh vật, 2–3 biome, visitor NPC, decoration grid, learning reward.
- **Đánh giá:** Đây là **concept cũ**, không phải baseline. Không được đưa vào spec/implementation nếu chưa có quyết định Owner mới.
- **Cần Owner:** Không — chỉ cần tuân thủ baseline.

### F-09 — Brand/audience/localization chưa chốt

- **Mức độ:** Moderate.
- **Quan sát:** “DNA ZOO” là tên làm việc; audience chính được giả định là học sinh A2OJ nhưng chưa được Owner xác nhận; ngôn ngữ UI chưa chốt.
- **Ảnh hưởng:** Tone, copy, font, asset text, playtest.
- **Đề xuất:** Giữ “DNA ZOO” làm working title; UI tiếng Việt là mặc định cho MVP nội bộ; tiếng Anh/đa ngôn ngữ là post-MVP trừ khi Owner quyết định khác. Cần OD-15.
- **Cần Owner:** Có — trước M2/release.

### F-10 — Chưa có quyết định monetization

- **Mức độ:** Moderate.
- **Quan sát:** Concept không chốt monetization; D4 cấm currency mới và fail/loss. Không có pay-to-win trong baseline.
- **Đề xuất:** MVP không monetization, không ads, không premium currency. Nếu sau này có, cần quyết định Owner riêng.
- **Cần Owner:** Không bắt buộc cho M1; nên xác nhận “no monetization in MVP” trong OD-15/OD-17.

### F-11 — Chưa có quyết định telemetry/analytics

- **Mức độ:** Moderate.
- **Quan sát:** D7/D8 nhấn mạnh độc lập, local save, không ảnh hưởng A2OJ. Chưa chốt có telemetry hay không.
- **Đề xuất:** MVP local-only, không network, không telemetry. Playtest thu thập qua moderator/ghi chú. Nếu cần analytics sau, phải có quyết định riêng về privacy/data.
- **Cần Owner:** Có — OD-16 trước M3.

### F-12 — Chưa có năng lực team/budget/lịch

- **Mức độ:** Major (ảnh hưởng roadmap).
- **Quan sát:** Review xác định đây là UNKNOWN. Không có số liệu team, art budget, thời gian.
- **Đề xuất:** Roadmap dùng effort S/M/L và person-day ranges có ghi chú “indicative”; không cam kết ngày. Sau OD-07/OD-11 sẽ recalibrate.
- **Cần Owner:** Có — OD-11/OD-17.

### F-13 — Tiêu chí “fun” chưa đo được

- **Mức độ:** Major.
- **Quan sát:** Chưa có playtest protocol hay success thresholds.
- **Đề xuất:** `07_QA_AND_ACCEPTANCE_PLAN.md` có protocol đề xuất (5–8 người, 20–30 phút, pass/fail). Cần OD-14.
- **Cần Owner:** Có — trước M2 exit.

### F-14 — Save format/migration chưa chốt

- **Mức độ:** Moderate.
- **Quan sát:** D10 chốt local save/load, nhưng chưa có schema/versioning/corruption handling.
- **Đề xuất:** Versioned JSON trong localStorage, có backup key, validation, migration; không PII. Chi tiết tại `05_TECHNICAL_ARCHITECTURE.md`.
- **Cần Owner:** Có — OD-07.

### F-15 — Accessibility/performance targets chưa chốt

- **Mức độ:** Moderate.
- **Quan sát:** D2 ưu tiên web performance/responsive/low-end, nhưng chưa có budget cụ thể.
- **Đề xuất:** WCAG 2.2 AA; 60fps target/30fps low-end; JS/asset budgets; device matrix. Cần OD-13.
- **Cần Owner:** Có — trước M2.

## 5. Nội dung được phép kế thừa (approved)

Chỉ các nội dung sau được coi là đầu vào bắt buộc cho spec:

- Fusion-first, 2 DNA slots, max 1–2 decision layers, Contract/Research Objective + Codex Hint.
- Always Valuable, no new currency, no fail/loss, diminishing returns, duplicate không vượt discovery.
- 8–10 DNA, 12–18 forms, 1 biome, 6–8 display slots, storage, 3 goals nhẹ, 1 Titan progress.
- Coins + RP, local save/load, onboarding.
- 2D layered/parallax; không full 3D/free camera.
- Whimsical Bio-Lab + Specimen Card Identity.
- Không hard timer/energy; pacing bằng tài nguyên/goals.
- Không learning reward; không A2OJ integration; không sửa A2OJ.
- Titan progress + 1 milestone + reveal nhẹ; không full asset bắt buộc.

## 6. Nội dung KHÔNG được kế thừa (chưa approved / bị thay thế)

| Nội dung trong concept docs | Lý do loại |
|---|---|
| DNA Shard/Fragment/byproduct như currency/item thứ 3 | D4 cấm currency mới; byproduct có thể gây hiểu sai |
| Random mutation / stability risk bắt buộc | D1 chưa đưa vào MVP; D4 không fail; D10 không yêu cầu |
| 3-slot fusion | D10 chốt 2 slots |
| 12–16 DNA / 20–30 sinh vật / 2–3 biome | D10 chốt 8–10 DNA / 12–18 forms / 1 biome |
| Visitor NPC, visitor requests, appeal optimization | D5 loại bỏ |
| Decoration grid/economy | D5 loại bỏ |
| Passive income/expedition/daily reward/timer nhẹ | D6/D10 loại bỏ |
| Learning reward / giải bài → DNA/Coins/RP | D8 cấm |
| A2OJ integration thực tế | D7 chưa cho phép |
| Full 3D/free camera/Three.js vì “đã có dependency” | D2 cấm |
| Full Titan asset/cinematic/complex animation bắt buộc | D9/D10 không bắt buộc |
| Combat/PvP/trading/marketplace | Ngoài scope; không được duyệt |

## 7. Kết luận audit

**Baseline D1–D10:**

- **Đầy đủ để bước vào pre-production:** Có. Các quyết định lõi rõ, nhất quán, có ranh giới.
- **Đủ để implementation ngay:** **Không.** Còn 15 phát hiện, trong đó các mục F-01…F-06 và F-12…F-15 cần Owner quyết định chi tiết trước khi code.
- **Rủi ro lớn nhất:** Hiểu sai concept docs cũ (shard/mutation/timer/2–3 biome) và tự mở rộng scope. Pre-production docs phải thay thế rõ các nội dung đó.

**Điều kiện chuyển tiếp:** Owner phê duyệt tối thiểu nhóm OD trong `08_OWNER_DECISION_GAPS.md` trước khi cấp Implementation Gate cho M1. *(Cập nhật 2026-12-10: OD-01 đã APPROVED; còn OD-02…OD-09.)*
