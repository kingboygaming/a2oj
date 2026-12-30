# DNA ZOO — Gameplay Specification (Pre-production)

> **Trạng thái:** **PROPOSED** — trừ các phần đã được **OD-01 APPROVED (content matrix)**, **OD-02 APPROVED (fusion resolver §7)**, **OD-03 APPROVED (economy §9)**, **OD-04 APPROVED (goals §10)** ngày 2026-12-10. Các mục `OD-xx` còn lại vẫn chờ Owner.
> **Nền tảng bắt buộc:** D1-A', D2-A2, D3-A1, D4-A, D5-A', D6-A, D7-A, D8-A, D9-A, D10-A'.
> **Quy tắc:** Mọi con số/flow cụ thể trong tài liệu này là đề xuất để triển khai MVP; không phải quyết định đã chốt. Các mục cần Owner duyệt được đánh dấu `OD-xx` và tổng hợp tại `08_OWNER_DECISION_GAPS.md`.

## 1. Design pillars (bám D1/D3/D10)

1. **Fusion-first:** Giá trị chính là ghép DNA để khám phá form mới; zoo là nơi trưng bày thành quả.
2. **Readable discovery:** Người chơi suy luận được một phần kết quả từ element/body/signature trait; không phải xổ số thuần.
3. **Always valuable:** Mọi fusion đều cho form + tiến trình; duplicate vẫn có RP/Coins + Codex/Mastery; không mất tài nguyên vô nghĩa.
4. **Goal-guided, not task-list:** 3 goals gắn trait/element, giúp chọn DNA có mục đích; không phải danh sách việc vặt.
5. **Light showcase:** 1 biome, 6–8 display slots, storage; không sim sở thú, không visitor/decoration economy.
6. **No pressure:** Không timer/energy/cooldown; người chơi tự quyết định nhịp.
7. **Web-native:** 2D layered, nhẹ, responsive, không phụ thuộc 3D/A2OJ.

## 2. Trải nghiệm mục tiêu

### 2.1. Session lý tưởng (15–25 phút)

1. Mở game, thấy 8 DNA starter + 3 goals + Titan progress.
2. Đọc goal/hint, chọn 2 DNA có lý do.
3. Fuse, xem reveal, nhận form mới hoặc duplicate có giá trị.
4. Đặt form vào zoo hoặc storage; hoàn thành exhibit goal.
5. Mở Codex, thấy form mới/hint mới; tiến gần Titan.
6. Lặp lại 3–6 fusion; dừng ở trạng thái có mục tiêu rõ cho lần sau.

### 2.2. Điều người chơi phải hiểu sau 5 phút

- Muốn ra form khác thì đổi **element/body/signature trait**.
- Duplicate không làm mất gì; vẫn có RP/Coins + Mastery.
- 3 goals cho biết nên thử hướng nào.
- Titan là mục tiêu dài hạn, có progress nhìn thấy.

## 3. Core loop

```text
[Lab]
  -> chọn goal/hint muốn theo
  -> chọn 2 DNA
  -> xem preview + Codex hint
  -> Fuse
  -> reveal form (mới / variant / duplicate)
  -> nhận reward + Mastery
  -> đặt vào Zoo hoặc Storage
  -> cập nhật goal / Codex / Titan progress
  -> quay lại Lab
```

### 3.1. Micro-loop (30–60 giây)

- Chọn 2 DNA → Fuse → reveal → place/store.
- Không có animation bắt buộc dài; reveal 1.5–3 giây, skip được sau lần đầu.

### 3.2. Session loop (15–25 phút)

- 3–6 fusion.
- 1–2 goal claim.
- 1 lần sắp xếp exhibit.
- 1 mốc Codex/Titan progress.
- Autosave sau mỗi hành động.

### 3.3. Progression loop (MVP)

- Khám phá 12–18 forms.
- Hoàn thành 3 goals.
- Mở 2 DNA cuối + slot storage/display.
- Đạt 1 Titan milestone.
- **Hết MVP.** Không có nội dung post-MVP trong phạm vi này.

## 4. Màn hình / IA

| Màn hình | Mục đích | Thành phần chính |
|---|---|---|
| **Lab** | Fusion + chọn DNA + goal/hint | DNA inventory, 2 fusion slots, preview panel, Fuse button, goal strip |
| **Zoo** | Trưng bày + exhibit goal + Titan plaque | 1 biome layered scene, 6–8 display slots, storage drawer, goal panel |
| **Codex** | Bộ sưu tập + hint + Mastery | 18 entries, filter, detail card, Titan entry |
| **Result overlay** | Reveal + reward | Specimen Card, trait chips, reward, Place/Store/Fuse again |
| **Settings** | An toàn/tiện ích | Sound, reduced motion, reset save, version |
| **Onboarding overlay** | Dạy loop | 4–5 bước, skippable sau lần đầu |

**Quy tắc IA:**

- Lab ↔ Zoo ↔ Codex trong 1 click.
- Không có màn hình timer/energy.
- Không có màn hình shop phức tạp; unlock slot/DNA nằm trong Zoo/Codex hoặc panel nhỏ.
- Mobile: stack dọc; desktop: 3 cột Lab.

## 5. Hai decision layers (D1-A')

### Layer 1 — Chọn hướng nghiên cứu (goal/hint)

- 3 goals hiển thị; mỗi goal nêu **trait/element mục tiêu**, không nêu recipe chính xác.
- Người chơi chọn goal nào để ưu tiên; có thể theo nhiều goal cùng lúc, nhưng chỉ một goal được “ghim” để hiện hint nổi bật.
- Không cần “activate” goal; không có timer; không có nhiệm vụ học tập.

### Layer 2 — Chọn cặp DNA

- Người chơi chọn 2 DNA dựa trên:
  - element/body/signature trait hiển thị;
  - Codex hint đã mở;
  - preview tendency (không lộ form chính xác nếu chưa khám phá);
  - mục tiêu goal và nhu cầu trưng bày.
- Trade-off thực tế: theo goal để mở rare/hint vs thử combo mới để mở Codex vs lặp combo để lấy Mastery/duplicate reward.
- **Không có mutation-risk toggle** trong MVP (D1-A' chưa bắt buộc). Không thêm stability meter.

### Không tính là decision layer thứ 3

- Chọn slot trưng bày / storage là **biểu đạt + hoàn thành exhibit goal**, không phải hệ thống quyết định chiến lược mới.
- Chọn claim goal là thao tác nhận thưởng, không phải quyết định.

## 6. DNA model (rút gọn để đọc được)

Mỗi DNA có:

| Trường | Vai trò | Ví dụ |
|---|---|---|
| `id`, `name` | Định danh/hiển thị | `D01`, Ember Fox |
| `element` | 1 element chính | Fire, Water, Earth, Air, Nature, Crystal |
| `body` | 1 body archetype | Beast, Avian, Aquatic, Reptile, Plant, Insectoid |
| `signature` | 1 trait chữ ký | Swift, Predator, Armored, KeenSight, Regenerative, Luminescent |
| `flavor` | Lore/màu sắc/hình dáng | Dùng cho art, không dùng cho resolution |
| `unlock` | Starter hoặc RP unlock | Starter / 50 RP / 80 RP |

**Không dùng trong MVP:** tier rarity phức tạp, stability score, hidden rarity weight, multi-element fusion math, gene editor.

**Lý do rút gọn:** Review F1/F2 chỉ ra hệ nhiều trục nhưng thiếu luật ưu tiên sẽ khó hiểu/khó debug. 3 trục + nội dung authored là đủ cho 10 DNA/18 forms.

## 7. Fusion resolution (APPROVED — OD-02)

### 7.1. Input

- 2 DNA khác nhau. **Self-fusion bị chặn** (domain validation + UI, kèm lý do) — OD-02.
- Trạng thái player: forms đã khám phá, goals đã hoàn thành, hints đã mở.

### 7.2. Rule

1. **Exact recipe:** Nếu cặp DNA khớp một recipe authored và điều kiện goal (nếu có) đã đạt → form tương ứng.
2. **Goal-gated recipe chưa đạt:** Bỏ qua recipe đó; chuyển sang fallback.
3. **Fallback nearest-match:** Chấm điểm cặp DNA với profile của các form trong **pool fallback cố định `F01–F15`**:
   - `F16`/`F17` **không bao giờ** nằm trong pool fallback; chỉ nhận qua exact recipe + goal gate (OD-02, đóng K-1).
   - +2 mỗi element trùng;
   - +2 nếu body trùng;
   - +1 mỗi signature trùng;
   - tie-break theo **ordinal cố định `F01 → F17`**, độc lập với thứ tự/thành phần pool.
4. **Kết quả:** form thắng. Nếu form đã có trong Codex → duplicate; nếu chưa → discovery.
5. **Không random** trong MVP. Không có “fail”, không có shard, không có currency mới.

### 7.3. Preview trước khi Fuse (APPROVED — OD-02, option A1)

- Nếu cặp đã khám phá: hiện “Known result: [form]” (chỉ khi form đã discovered).
- Nếu chưa: hiện **tendency** (element/body/trait dự kiến) + confidence:
  - **High:** exact recipe khả dụng **hoặc** gap điểm best − second-best ≥ 2;
  - **Medium:** gap = 1;
  - **Low:** gap = 0 (hoà, tie-break quyết định).
- Recipe bị goal-gate chưa đạt **không** được hiện High (điểm theo fallback).
- Không hiện % chính xác, không hiện tên form chưa khám phá.
- **High/Medium/Low là heuristic signal dựa trên luật resolver** — không phải xác suất thành công hay độ chính xác đã kiểm chứng; không được mô tả như dự đoán chắc chắn. Điều chỉnh cách diễn giải sau playtest phải ghi nhận và trình Owner nếu làm đổi luật.
- Hint panel lấy từ goal/mastery/Deep Scan.

### 7.4. Ví dụ

- `D01 Ember Fox + D09 Storm Hare` → exact recipe → `F01 Cinder Lynx`.
- `D04 Gale Eagle + D09 Storm Hare`:
  - trước C1: fallback → **F01** (F01 và F04 hoà 6 điểm; tie-break ordinal);
  - sau C1: exact rare recipe → `F16 Storm Sovereign`.
- `D01 + D08`: → **F01** ở mọi trạng thái goal (đây là cặp duy nhất đổi so với snapshot trước OD-02).

## 8. Outcome types

| Outcome | Điều kiện | Giá trị | Codex |
|---|---|---|---|
| **New form** | Form chưa có trong Codex | Discovery reward + reveal | Thêm entry đầy đủ |
| **Variant** | Form variant authored, chưa có | Discovery reward + reveal | Entry variant |
| **Duplicate** | Form đã có | RP **hoặc** Coins + Mastery; diminishing | Mastery +1 |
| **Goal-gated rare** | Exact recipe + goal complete | Discovery/duplicate theo form | Entry rare |
| **Titan milestone** | Đủ điều kiện Titan | Reveal nhẹ + plaque + Codex | Titan entry |

**Không có:** fail, mất DNA, mất Coins/RP, “fusion byproduct” shard, random mutation, “bad roll”.

## 9. Economy (APPROVED — OD-03)

### 9.1. Currency

- **Coins:** mở display slot/storage; không mua DNA bằng Coins trong MVP.
- **RP:** mở 2 DNA cuối; Deep Scan hint (10 RP, tối đa 3 hint/playthrough).
- **Không currency thứ 3.** Không shard/fragment/gem.
- **Nguyên tắc OD-03:** MVP là **generous-by-design**, không hướng tới scarcity; RP là nhịp mở khoá sớm, không phải hard gate; tài nguyên dư cuối game là **chủ đích** (K-3 đóng). Không thêm sink chỉ để tiêu hết.

### 9.2. Nguồn

| Nguồn | Coins | RP | Ghi chú |
|---|---:|---:|---|
| First discovery (standard/variant) | 20 | 20 | Một lần/form |
| First discovery (rare) | 40 | 30 | F16/F17 |
| Duplicate (form trả Coins) | 8 | — | Theo `duplicateCurrency`; diminishing |
| Duplicate (form trả RP) | — | 6 | Theo `duplicateCurrency`; diminishing |
| Goal C1 | — | 30 | + hint F16 |
| Goal C2 | 40 | — | + hint F13 |
| Goal C3 | 60 | — | + hint F17 (không cấp Titan step — OD-04) |
| Titan milestone | 80 | 40 | Một lần; không farm |

### 9.3. Sink

| Sink | Cost | Ghi chú |
|---|---:|---|
| Display slot 7 | 40 Coins | Từ 6 → 7 |
| Display slot 8 | 60 Coins | Từ 7 → 8 |
| Storage +4 (lần 1) | 30 Coins | 8 → 12 |
| Storage +4 (lần 2) | 45 Coins | 12 → 16 |
| Unlock D09 | 50 RP | Storm Hare |
| Unlock D10 | 80 RP | Ash Salamander |
| Deep Scan hint | 10 RP | Optional; tối đa **3 hint/playthrough**; chỉ form chưa discovered |

### 9.4. Diminishing returns

- Theo **form duplicate count** (không chỉ pair), để tránh farm cùng form qua nhiều cặp.
- Multiplier: `1.0 → 0.6 → 0.4 → 0.25 → 0.15`, sau đó giữ `0.15`.
- **Làm tròn: `floor` sau khi nhân multiplier, tối thiểu 1 đơn vị** (OD-03). Không dùng `ceil` — sẽ phá bất biến discovery > duplicate.
- Floor: duplicate luôn cho ít nhất **1** đơn vị currency; **Mastery +1** trong 5 lần đầu (cap 5), sau đó không tăng.
- Discovery reward **không** bị diminishing.

### 9.5. Invariants

1. Discovery value > duplicate value tại mọi multiplier.
2. Duplicate không thể là cách farm hiệu quả hơn discovery (5 duplicate đầu — toàn bộ dải multiplier — floor cho 18 Coins / 13 RP < 20 discovery; từ duplicate #6 mỗi lần chỉ còn 1 đơn vị, luôn < discovery và không cộng Mastery).
3. Không có trạng thái mất tài nguyên mà không nhận giá trị.
4. Không có fusion cost trong baseline. Nếu playtest cho thấy brute-force lấn át, **fusion cost/attempt limit là tuning lever phải được Owner duyệt riêng**, không tự thêm.
5. Không có passive income, không có timer, không có daily reward.
6. **Không có scarcity target:** không thêm sink/hệ thống chỉ để tiêu hết Coins/RP (OD-03). Tuning số phải giữ các bất biến trên và ghi tuning log.

## 10. Goals (APPROVED — OD-04)

| ID | Loại | Mục tiêu | Điều kiện mở | Reward | Hint |
|---|---|---|---|---|---|
| **C1 — Winged Specimen** | Research Contract | Khám phá form có `KeenSight` + `Swift` | Có từ đầu | 30 RP | Hint F16 |
| **C2 — Armored Genome** | Research Contract | Khám phá form có `Armored` + `Regenerative` | Sau discovery đầu tiên | 40 Coins | Hint F13 |
| **C3 — Biome Showcase** | Exhibit Milestone | Trưng bày 3 forms, có ≥2 element khác nhau, trong đó có ≥1 `Regenerative` | Sau 3 discoveries | 60 Coins | Hint F17 |

**Quy tắc (APPROVED — OD-04):**

- Tổng đúng 3 goals (2 Research + 1 Exhibit); không thêm goal thứ 4, item/fetch quest.
- Goal progress kiểm tra sau fusion/place/store; **claim thủ công**; không expiry, không timer, không daily reset.
- Reward ID: `goal:C1`, `goal:C2`, `goal:C3`; mỗi goal nhận **một lần**; claim idempotent (reload/gửi lại/claim đồng thời không cộng trùng).
- C3 chỉ trả **60 Coins**; **không** trực tiếp cấp Titan step/currency. T2 đánh giá "2/3 goals" (OD-05).
- Hint chỉ định hướng; không tiết lộ tên form chưa discovered, không hiển thị đáp án trực tiếp.
- **K-2 (đóng tại OD-04):** goals là **la bàn đầu game**, không phải progression dài hạn. Hoàn thành cả 3 sau ~3 fusion là **chủ đích** MVP; đây là **giả định cần playtest**, không phải tuyên bố "đã vui". Mở lại ở M2 nếu playtest cho thấy goals quá nhanh/thiếu định hướng/mất động lực.
- Goal wording/target/reward đã chốt; đổi target/trait/reward phải trình Owner.

## 11. Zoo (D5-A'/D10-A')

### 11.1. Cấu trúc

- **1 biome:** “Verdant Lab Grove” (working name) — forest/lab hybrid, layered 2D.
- **6 display slots** mở đầu; **2 slot mở rộng** bằng Coins → tổng 8.
- **Storage:** 8 slot mở đầu; mở rộng +4/+4 → tối đa 16.
- **Titan plaque:** xuất hiện sau milestone; không chiếm display slot, không tạo habitat mới.

### 11.2. Hành động

| Hành động | Cách làm | Ghi chú |
|---|---|---|
| Place | Chọn form trong storage → chọn slot trống | Click/tap; drag optional |
| Move | Chọn form đang display → chọn slot/storage khác | Không mất form |
| Store | Chọn form đang display → “Store” | Vào storage |
| View card | Click/tap form | Mở Specimen Card |
| Claim goal | Nút Claim khi đủ điều kiện | Không expiry |

### 11.3. Không có trong MVP

- Visitor NPC/request, appeal optimization, decoration grid/economy, comfort/hunger/stress, passive income, zoo level, staff, pathfinding, breeding, trading.
- Không có “sinh vật chết/đói” hoặc mất form.

## 12. Codex

### 12.1. Trạng thái entry

| Trạng thái | Hiển thị | Mở bằng |
|---|---|---|
| **Unknown** | Silhouette + ID + “???” | Mặc định |
| **Hinted I** | Element/body hint | Goal/mastery/Deep Scan |
| **Hinted II** | Signature trait hint | Goal/mastery/Deep Scan |
| **Discovered** | Full Specimen Card + traits + source DNA | Fusion đầu tiên |

### 12.2. Mastery

- Mỗi form có Mastery 1–5.
- Duplicate +1 (tối đa 5).
- Mốc 3: mở Hinted II cho form đó.
- Mốc 5: stamp cosmetic trên card; không tăng sức mạnh.
- Mastery không tạo currency/stat/combat power.

### 12.3. Titan entry

- F18 chỉ xuất hiện đầy đủ sau Titan milestone.
- Trước đó: silhouette + progress hint.

## 13. Titan progression (D9-A, ràng buộc D10-A')

| Bước | Điều kiện | Reveal |
|---|---|---|
| **T1 — Signal Detected** | Khám phá 6 forms | Silhouette + 1 dòng lore |
| **T2 — Genome Mapped** | Hoàn thành 2/3 goals | Specimen Card fragment + progress |
| **T3 — Sanctuary Acknowledged** | Khám phá 12 forms + trưng bày form có `Nature` + `Armored` | **Milestone reveal**: Specimen Card đầy đủ (silhouette/lore/name working), plaque trong Zoo, Codex Titan entry |

**Ràng buộc:**

- Không cần full Titan creature asset/animation/cinematic.
- Không có Titan hunt/event/timer/currency/rarity system riêng.
- T3 là “cột mốc có ý nghĩa” tối thiểu trong MVP.
- Điều kiện cụ thể/reward/reveal level cần OD-05.

## 14. Onboarding

1. Grant 8 DNA starter (D01–D08).
2. Highlight Lab; hướng dẫn chọn `D01 + D05`.
3. Preview → Fuse → guaranteed new form `F11 Solar Lynx`.
4. Reveal Specimen Card; hướng dẫn Place vào slot 1.
5. Mở goal C1 + Codex hint; giải thích 3 goals và Titan progress.
6. Kết thúc onboarding; autosave.

**Quy tắc:**

- Không timer, không energy, không bắt chờ.
- Có thể skip sau lần đầu; reset save sẽ chạy lại onboarding.
- First fusion luôn là form mới (không duplicate) để bảo đảm “first 5 minutes”.

## 15. Progression / unlock

| Mốc | Mở khóa |
|---|---|
| Bắt đầu | 8 DNA, 6 display slots, 8 storage, Lab/Zoo/Codex, C1 |
| First discovery | C2 |
| 3 discoveries | C3 |
| 50 RP | D09 Storm Hare |
| 80 RP | D10 Ash Salamander |
| 40/60 Coins | Display slot 7/8 |
| 30/45 Coins | Storage +4/+4 |
| 6 forms | Titan T1 |
| 2/3 goals | Titan T2 |
| 12 forms + Nature/Armored display | Titan T3 (milestone) |

Không có player level/XP, không có battle pass, không có daily streak.

## 16. Edge cases

| Tình huống | Xử lý |
|---|---|
| Storage đầy | Kết quả fusion vào “Pending Result”; bắt buộc place/store/replace trước khi fuse tiếp; không mất form |
| Display đầy | Có thể store; nếu storage đầy, phải move/replace; không mất form |
| Duplicate ở Mastery 5 | Vẫn nhận currency floor + không tăng Mastery; vẫn có giá trị |
| Tất cả forms đã khám phá | Duplicate vẫn có giá trị; Titan milestone vẫn có thể đạt; không dead-end |
| Goal hoàn thành nhưng chưa claim | Giữ nguyên, claim bất cứ lúc nào |
| Save lỗi/corrupt | Backup key + fallback; cho reset có xác nhận; không mất dữ liệu âm thầm |
| Reload giữa result | Result đã được lưu vào storage/pending trước khi UI chuyển; không mất |
| Không đủ Coins/RP | Không chặn fusion (không có fusion cost); goal/slot chỉ là optional progression |
| Người chơi muốn reset | Settings → Reset save → confirm 2 bước |

## 17. Out of scope (MVP)

- Random mutation/stability risk; DNA shard/fragment; currency mới.
- 3-slot fusion; multi-generation breeding; gene editor.
- Biome thứ 2; expedition; visitor NPC/request; decoration economy; passive income.
- Timer/energy/cooldown/daily reward/streak.
- Combat/PvP/trading/marketplace/leaderboard/social share.
- Learning reward/A2OJ integration/auth/database/cloud save.
- 3D/full camera; realistic art; full Titan asset bắt buộc.
- Monetization/ads/premium currency.
- Post-MVP content/live ops.

## 18. Open decisions

Các mục cần Owner duyệt trước khi implementation:

- **OD-01:** Content matrix (10 DNA/18 forms/17 recipe) — **APPROVED 2026-12-10**; tên/lore/flavor PROVISIONAL.
- **OD-02:** Fusion resolution + self-fusion + preview confidence (+ K-1) — **APPROVED 2026-12-10** (pool F01–F15; K-1 đóng).
- **OD-03:** Duplicate currency/economy numbers/diminishing/Deep Scan — **APPROVED 2026-12-10** (K-3 đóng; floor min 1; Deep Scan 3 hint; bỏ Research Grant).
- **OD-04:** 3 goals/claim/reward/K-2 — **APPROVED 2026-12-10** (2 Research + 1 Exhibit; C3 60 Coins; K-2 đóng; T2/T1 → OD-05).
- **OD-05:** Titan T1–T3 conditions/reveal level/reward.
- **OD-06:** UX flow/screen set/wireframe.
- **OD-07:** Tech stack/app location/save schema.
- **OD-08:** Prototype fidelity (placeholder vs style bible).
- **OD-09:** Implementation Gate authorization (M1).
- Các mục OD-10…OD-17 cho M2/M3: xem `08_OWNER_DECISION_GAPS.md`.

## 19. Decision traceability

Mỗi phần spec phải truy được về quyết định APPROVED. Không phần nào được dựa trên concept doc chưa duyệt.

| Spec section | Nguồn APPROVED | Ghi chú |
|---|---|---|
| §1 Pillars | D1-A', D3-A1, D10-A' | Fusion-first, Bio-Lab identity, vertical slice |
| §2 Session | D1-A', D10-A', D6-A | 3–6 fusion, không timer |
| §3 Core loop | D1-A', D5-A' | Zoo là showcase, không sim sâu |
| §4 IA/screens | D1-A', D3-A1, D5-A' | Specimen language, 1-click |
| §5 Decision layers | **D1-A'** | Tối đa 1–2 layer; không mutation layer |
| §6 DNA model | D10-A' | Rút gọn để đọc; không rarity/stability |
| §7 Fusion resolution | D1-A', D4-A | Deterministic; luôn ra form |
| §8 Outcomes | D4-A, D10-A' | Không fail/mất tài nguyên |
| §9 Economy | D4-A, D6-A | Chỉ Coins/RP; diminishing; không timer |
| §10 Goals | D5-A', D10-A' | 3 goals; trait/element; không task-list |
| §11 Zoo | D5-A', D10-A', D2-A2, D3-A1 | 1 biome, 6–8 slot, showcase nhẹ |
| §12 Codex | D3-A1, D5-A' | Specimen card, hint, mastery (cosmetic) |
| §13 Titan | D9-A, D10-A' | 1 milestone; reveal nhẹ; không hệ thống riêng |
| §14 Onboarding | D10-A' | Có onboarding trong scope |
| §15 Progression | D10-A', D4-A | 8–10 DNA, 12–18 forms |
| §16 Edge cases | D4-A, D6-A, D10-A' | Không dead-end, không mất form |
| §17 Out of scope | D1/D2/D4/D5/D6/D7/D8/D9/D10 | Chặn mở scope |
| §18 Open decisions | Governance | Không tự phê duyệt |

**Nội dung KHÔNG có nguồn APPROVED (nên bị coi là proposal, không bắt buộc):**

- Con số cụ thể (reward, cost, threshold) — đề xuất tuning.
- Tên DNA/form/biome — working names.
- Layout chi tiết, wireframe — OD-06/OD-12.
- Palette/font — OD-10.
- Titan reveal mức cụ thể — OD-05.

