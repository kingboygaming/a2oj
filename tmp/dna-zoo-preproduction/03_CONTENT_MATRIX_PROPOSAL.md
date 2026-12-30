# DNA ZOO — Content Matrix Proposal (MVP)

> **Trạng thái:** **OD-01 APPROVED (2026-12-10) cho content matrix.** 10 DNA / 18 form entries / 17 exact recipes / 8 starter + 2 RP unlock là **source of truth cho M1**; T1–T3 data theo matrix.
> **Vẫn PROPOSED:** §7 Titan thresholds/reveal/reward chi tiết (OD-05). **§6 goals đã APPROVED (OD-04).** **Duplicate currency per form đã APPROVED (OD-03):** 9 Coins / 8 RP, cố định theo form.
> **Phạm vi:** 10 DNA, 18 discovered forms, 17 fusion recipes, 3 goals, 1 Titan milestone.
> **Ràng buộc:** D10-A' (8–10 DNA, 12–18 forms, 2 slots, 1 biome, 3 goals, 1 Titan progress), D4-A (no new currency/no fail), D5-A' (trait/element goals), D9-A (Titan milestone nhẹ).
> **Lưu ý:** Tên form/DNA/lore/flavor là **PROVISIONAL** (đổi không cần quyết định mới). Element/body/signature/điều kiện recipe là dữ liệu cơ chế — đổi phải trình Owner.

## 1. Tổng quan content

| Hạng mục | Số lượng | Ghi chú |
|---|---:|---|
| DNA tổng | 10 | 8 starter + 2 RP unlock |
| Form fusion | 17 | 10 Standard + 5 Variant + 2 Rare |
| Titan form | 1 | Milestone reveal, không phải recipe thường |
| Tổng discovered forms | 18 | 12–18 theo D10 |
| Exact recipes | 17 | Mỗi form fusion có ≥1 recipe |
| Fallback | 28 cặp còn lại (30 khi F16/F17 recipe chưa mở) | Nearest-match; pool F01–F15; không random |
| Goals | 3 | 2 Research + 1 Exhibit |
| Biome | 1 | Verdant Lab Grove (working name) |
| Display slots | 6 → 8 | 2 slot mua bằng Coins |
| Storage | 8 → 16 | 2 upgrade bằng Coins |
| Elements | 6 | Fire, Water, Earth, Air, Nature, Crystal |
| Body archetypes | 6 | Beast, Avian, Aquatic, Reptile, Plant, Insectoid |
| Signature traits | 6 | Swift, Predator, Armored, KeenSight, Regenerative, Luminescent |

## 2. DNA samples (10)

| ID | Tên working | Element | Body | Signature | Unlock | Vai trò |
|---|---|---|---|---|---|---|
| D01 | Ember Fox | Fire | Beast | Swift | Starter | Aggressive/speed fusion |
| D02 | Tide Shark | Water | Aquatic | Predator | Starter | Aquatic predator |
| D03 | Stone Tortoise | Earth | Reptile | Armored | Starter | Defense/tank |
| D04 | Gale Eagle | Air | Avian | KeenSight | Starter | Air/precision |
| D05 | Fern Stag | Nature | Beast | Regenerative | Starter | Nature/support |
| D06 | Crystal Moth | Crystal | Insectoid | Luminescent | Starter | Crystal/rare visual |
| D07 | Marsh Frog | Water | Aquatic | Regenerative | Starter | Water/support |
| D08 | Dune Cactus | Earth | Plant | Armored | Starter | Plant/defense |
| D09 | Storm Hare | Air | Beast | Swift | 50 RP | Air/speed unlock |
| D10 | Ash Salamander | Fire | Reptile | Regenerative | 80 RP | Fire/regen unlock |

**Starter set:** D01–D08. **Unlockable:** D09 (50 RP), D10 (80 RP). Cấu trúc này đã được chốt tại OD-01 (2026-12-10); đổi sang 10 starter cần quyết định Owner mới.

## 3. Forms (18)

> `Class`: Standard / Variant / Rare / Titan. Đây là nhãn trình bày, không phải hệ rarity phức tạp.

| ID | Tên working | Class | Element(s) | Body | Traits | Recipe | Duplicate currency |
|---|---|---|---|---|---|---|---|
| F01 | Cinder Lynx | Standard | Fire / Air | Beast | Swift, KeenSight | D01 + D09 | Coins |
| F02 | Tidejaw | Standard | Water | Aquatic | Predator, Regenerative | D02 + D07 | RP |
| F03 | Mossback Tortoise | Standard | Earth / Nature | Reptile | Armored, Regenerative | D03 + D05 | Coins |
| F04 | Skyray | Standard | Water / Air | Avian | KeenSight, Swift | D02 + D04 | RP |
| F05 | Glimmermoth | Standard | Fire / Crystal | Insectoid | Luminescent, Swift | D01 + D06 | Coins |
| F06 | Thornfrog | Standard | Water / Earth | Aquatic | Regenerative, Armored | D07 + D08 | RP |
| F07 | Dune Stag | Standard | Nature / Earth | Beast | Regenerative, Armored | D05 + D08 | Coins |
| F08 | Storm Tortoise | Standard | Earth / Air | Reptile | Armored, Swift | D03 + D09 | RP |
| F09 | Ash Eagle | Standard | Fire / Air | Avian | KeenSight, Regenerative | D04 + D10 | Coins |
| F10 | Crystal Hare | Standard | Crystal / Air | Beast | Luminescent, Swift | D06 + D09 | RP |
| F11 | Solar Lynx | Variant | Fire / Nature | Beast | Swift, Regenerative | D01 + D05 | Coins |
| F12 | Abyssjaw | Variant | Water / Fire | Aquatic | Predator, Regenerative | D02 + D10 | RP |
| F13 | Ancient Mossback | Variant | Earth | Reptile | Armored, Regenerative | D03 + D08 | Coins |
| F14 | Prismwing | Variant | Air / Crystal | Avian | KeenSight, Luminescent | D04 + D06 | RP |
| F15 | Ember Moth | Variant | Crystal / Fire | Insectoid | Luminescent, Regenerative | D06 + D10 | Coins |
| F16 | Storm Sovereign | Rare | Air | Avian | Swift, KeenSight | D04 + D09 + C1 | RP |
| F17 | Bloomkeeper | Rare | Earth / Fire | Plant | Regenerative, Armored | D08 + D10 + C3 | Coins |
| F18 | Mossback Colossus | Titan | Earth / Nature | Reptile / Plant | Armored, Regenerative, Luminescent | Titan T3 | — |

**Ghi chú:**

- F01–F17 là 17 form fusion; F18 là Titan milestone.
- F11–F15 là variant authored, không phải random mutation.
- F16/F17 là rare goal-gated; trước khi goal hoàn thành, cặp DNA tương ứng rơi vào fallback.
- F18 không có recipe; chỉ mở bằng T3.
- **Cột `Duplicate currency` — APPROVED (OD-03):** cố định theo form, không theo cặp. **9 form trả Coins / 8 form trả RP.** Tỉ lệ này là một phần của baseline tuning M1; đổi phân bổ là đổi thiết kế, phải trình Owner.

## 4. Exact recipes (17)

| Recipe | Input | Output | Điều kiện | Ghi chú |
|---|---|---|---|---|
| R01 | D01 + D09 | F01 Cinder Lynx | — | Air/Fire beast |
| R02 | D02 + D07 | F02 Tidejaw | — | Water predator |
| R03 | D03 + D05 | F03 Mossback Tortoise | — | Earth/Nature tank |
| R04 | D02 + D04 | F04 Skyray | — | Water/Air avian |
| R05 | D01 + D06 | F05 Glimmermoth | — | Fire/Crystal insect |
| R06 | D07 + D08 | F06 Thornfrog | — | Water/Earth support |
| R07 | D05 + D08 | F07 Dune Stag | — | Nature/Earth beast |
| R08 | D03 + D09 | F08 Storm Tortoise | — | Earth/Air tank |
| R09 | D04 + D10 | F09 Ash Eagle | — | Fire/Air avian |
| R10 | D06 + D09 | F10 Crystal Hare | — | Crystal/Air beast |
| R11 | D01 + D05 | F11 Solar Lynx | — | Variant của F01 |
| R12 | D02 + D10 | F12 Abyssjaw | — | Variant của F02 |
| R13 | D03 + D08 | F13 Ancient Mossback | — | Variant của F03 |
| R14 | D04 + D06 | F14 Prismwing | — | Variant của F04 |
| R15 | D06 + D10 | F15 Ember Moth | — | Variant của F05 |
| R16 | D04 + D09 | F16 Storm Sovereign | **C1 complete** | Rare; trước C1 fallback |
| R17 | D08 + D10 | F17 Bloomkeeper | **C3 complete** | Rare; trước C3 fallback |

**Tổng:** 17 exact recipes. 10 DNA → 45 cặp khác nhau; 28 cặp còn lại dùng fallback nearest-match.

## 5. Fallback nearest-match (APPROVED — OD-02)

Khi không có exact recipe khả dụng (hoặc recipe bị goal gate):

1. **Candidate pool cố định:** `F01–F15`. `F16`/`F17` **không bao giờ** nằm trong pool fallback.
2. So cặp DNA với profile từng form trong pool.
3. Điểm:
   - `+2` cho mỗi element trùng;
   - `+2` nếu body trùng;
   - `+1` cho mỗi signature trùng.
4. Chọn form điểm cao nhất.
5. Tie-break theo **ordinal cố định `F01 → F17`**, độc lập với thứ tự/thành phần pool. Thay đổi thứ tự pool **không được** làm đổi tie-break.
6. Kết quả deterministic; không random. Không self-fusion.

**Ví dụ (đã kiểm bằng mô phỏng, khớp golden test):**

- `D04 + D09` trước C1 (pool = F01–F15): F01 và F04 cùng 6 điểm → tie-break **F01**. Sau C1: exact recipe → **F16** (recipe thắng, không qua pool).
- `D08 + D10` trước C3 (pool = F01–F15): F03 và F13 cùng 6 điểm → tie-break **F03**. Sau C3: exact recipe → **F17**.
- `D01 + D08`: trước và sau C3 đều → **F01** (hoà 5 điểm F01/F07/F11). Đây là **cặp duy nhất** đổi kết quả so với trước OD-02 (trước đây sau C3 ra F17 qua fallback).

**Phân bố preview trên 30 cặp fallback (chưa có goal):** High 7 / Medium 11 / Low 12. Không cặp fallback nào trả F16/F17.

> Snapshot test `F-10` là nguồn chuẩn; ví dụ trên chỉ để đọc nhanh.

**Hệ quả cần kiểm tra:**

- Tất cả 45 cặp đều resolve về F01–F17.
- Không có cặp nào rơi vào form không tồn tại.
- Mọi form F01–F17 có ít nhất 1 exact recipe; fallback chỉ là đường phụ.

## 6. Goals (3) — APPROVED (OD-04)

| ID | Loại | Wording | Target | Reward | Hint |
|---|---|---|---|---|---|
| C1 | Research Contract | “Winged Specimen” — Khám phá một form có **KeenSight** và **Swift**. | F04 Skyray (D02+D04) hoặc F16 | 30 RP | Mở hint F16 |
| C2 | Research Contract | “Armored Genome” — Khám phá một form có **Armored** và **Regenerative**. | F03/F06/F13/F17 | 40 Coins | Mở hint F13 |
| C3 | Exhibit Milestone | “Biome Showcase” — Trưng bày 3 forms, có ít nhất 2 element khác nhau, trong đó có ít nhất 1 form **Regenerative**. | Bất kỳ 3 forms phù hợp | 60 Coins | Mở hint F17 |

**Unlock order (APPROVED — OD-04):** C1 từ đầu; C2 sau discovery đầu tiên; C3 sau 3 discoveries. Không timer/expiry. Không kéo dài C3 bằng điều kiện mới.

**Claim/idempotency (APPROVED — OD-04):** claim thủ công; reward ID `goal:C1`, `goal:C2`, `goal:C3`; mỗi goal nhận một lần; reload/gửi lại/claim đồng thời không cộng trùng. C3 chỉ trả **60 Coins**, **không** cấp Titan step/currency.

**K-2 (đóng tại OD-04):** goals là **la bàn đầu game**; hoàn thành cả 3 sau ~3 fusion là chủ đích MVP (giả định cần playtest; mở lại M2 nếu quá nhanh/thiếu định hướng).

**Tại sao không phải task-list:**

- Mỗi goal gắn trait/element và hướng dẫn chọn DNA/exhibit.
- Không yêu cầu thu thập item/currency riêng.
- Không có chuỗi nhiệm vụ dài; đúng 3 goals.

## 7. Titan milestone

| Bước | Điều kiện | Reveal | Reward |
|---|---|---|---|
| T1 | Khám phá 6 forms | Silhouette + 1 dòng lore | Không currency |
| T2 | Hoàn thành 2/3 goals | Specimen Card fragment + progress | Không currency |
| T3 | Khám phá 12 forms + trưng bày form có **Nature** + **Armored** | Specimen Card milestone + plaque + Codex F18 | 80 Coins + 40 RP (một lần) |

**Form đủ điều kiện T3:** F03 Mossback Tortoise (Earth/Nature, Armored) hoặc F07 Dune Stag (Nature/Earth, Armored).

**Không có:**

- Full Titan creature asset bắt buộc.
- Titan hunt/event/timer/currency riêng.
- Complex rarity/leaderboard.

## 8. Reachability check

| Kiểm tra | Kết quả |
|---|---|
| Mọi DNA D01–D10 xuất hiện trong ≥1 recipe | **Pass** — tất cả đều có |
| Mọi form F01–F17 có ≥1 exact recipe | **Pass** |
| F18 có đường mở riêng (T3) | **Pass** |
| C1 đạt được bằng starter DNA | **Pass** — D02+D04 → F04 |
| C2 đạt được bằng starter DNA | **Pass** — D03+D05 → F03 |
| C3 đạt được bằng starter DNA | **Pass** — F02/F03/F06/F07 đều có Regenerative; chọn 3 forms ≥2 element |
| T3 đạt được trước khi có F18 | **Pass** — F03/F07 có Nature + Armored |
| 12 forms trước T3 | **Pass** — 17 fusion forms; không cần F18 |
| Không có form “chỉ tồn tại trên giấy” | **Pass** — 17 recipes + fallback |
| Không có currency thứ 3 | **Pass** — chỉ Coins/RP |

## 9. Content QA focus

- Mọi recipe trả đúng form; mọi fallback deterministic.
- F16/F17 chỉ xuất hiện qua exact recipe sau khi goal tương ứng complete; **không bao giờ** qua fallback.
- Duplicate reward đúng `duplicateCurrency` + diminishing.
- Goal C1/C2/C3 progress đúng; claim một lần.
- T1/T2/T3 threshold đúng; T3 permanent sau reveal.
- Codex hint không spoil recipe trước discovery.
- Tất cả 18 entries có silhouette/card state.
- Không có nội dung nào ngoài 10 DNA/18 forms.

## 10. Asset implications (cho M2)

| Asset | Số lượng | Ghi chú |
|---|---:|---|
| DNA card/icon | 10 | Element/body/signature rõ |
| Creature Specimen Card | 18 | F18 có card milestone |
| Creature sprite/idle | 17 | F18 không bắt buộc full sprite |
| Biome layers | 3–4 | Background/midground/foreground/parallax |
| Display slot markers | 8 | 6 mở + 2 khóa |
| Storage UI | 1 | Drawer/grid |
| Goal cards | 3 | Specimen/contract style |
| Titan plaque | 1 | Sau T3 |
| VFX | 3–4 | Fuse, discovery, duplicate, Titan |
| SFX | 3–5 | Optional; không bắt buộc MVP |

## 11. Open decisions

**Đã chốt (OD-01, 2026-12-10):**
- ~~8 starter + 2 unlock hay 10 starter~~ → **8 starter + 2 RP unlock**.
- ~~17 recipe + form profile có phải source of truth~~ → **Có, cho M1**.
- ~~Tên/lore/element/body/signature cuối cùng~~ → **Tên/lore/flavor PROVISIONAL**; element/body/signature ổn định (đổi phải trình Owner).

**Còn mở:**
- **OD-02:** ~~fallback scoring/tie-break; self-fusion; preview confidence; xử lý K-1~~ → **APPROVED 2026-12-10** (pool F01–F15; K-1 đóng).
- **OD-03:** ~~duplicateCurrency per form + reward/sink numbers + diminishing + Deep Scan~~ → **APPROVED 2026-12-10** (9 Coins / 8 RP; floor min 1; K-3 đóng; Deep Scan 3 hint; bỏ Research Grant).
- **OD-04:** ~~wording/target/reward/unlock order của 3 goals (xử lý K-2)~~ → **APPROVED 2026-12-10** (2 Research + 1 Exhibit; claim thủ công, idempotent `goal:C1/C2/C3`; K-2 đóng; T2/T1 → OD-05).
- **OD-05:** T1–T3 conditions/reveal/reward; T1–T3 có tuần tự không.
