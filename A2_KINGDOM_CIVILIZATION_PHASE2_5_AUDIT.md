# A2 KINGDOM — CIVILIZATION PHASE 2.5: AUDIT REVIEW & BLOCKER CLOSURE

> **Trạng thái:** Chỉ nghiên cứu, thiết kế và lập tài liệu. Không triển khai code, không tạo migration, không thay đổi database.
> **File:** `A2_KINGDOM_CIVILIZATION_PHASE2_5_AUDIT.md`
> **Tài liệu đầu vào:** `A2_KINGDOM_CIVILIZATION_PHASE2_ARCHITECTURE.md` (Phase 2.3 + 2.4), `prisma/schema.prisma`, `src/lib/world.ts`, `src/lib/world-research.ts`, `src/lib/world-buildings.ts`, `src/lib/world-progression.ts`, `src/lib/world-map-objects.ts`, migrations, API routes, components.

---

## 1. Executive Summary

Tôi đã đọc lại toàn bộ Phase 2.3/2.4 và kiểm chứng từng kết luận bằng source code hiện tại (không dùng line number cũ làm căn cứ duy nhất).

**Ba kết luận của tài liệu trước cần được điều chỉnh:**

1. Phase 2.3 §5.2 viết `worldResearch.upsert` có điều kiện `existing.level < targetLevel` — **INCORRECT**. Source dùng `update: { level: candidate.activeResearchLevel }` không điều kiện. Tuy nhiên, sau khi truy vết các đường gọi, tôi **không tìm thấy đường đi thực tế** làm stored level lớn hơn target trong khi pointer vẫn khớp target → mức độ là `MEDIUM`, không phải CRITICAL đã xác nhận gây mất dữ liệu.
2. Phase 2.4 đánh giá rủi ro P2002 trong `advanceWorld()` ở mức cao — cần hạ xuống `MEDIUM`. Version guard khiến hai request cùng tính reward thì request thứ hai `updateMany` trả `count = 0` và retry trước khi chạm `createMany`.
3. Phase 2.3/2.4 ghi march capacity là `BLOCKED` vì "không có hệ thống" — **INCORRECT**. Hệ thống có thật dưới dạng hằng số cố định `MAX_TROOPS_PER_MARCH = 500`, `WORLD_MAP_MARCH_TROOP_LIMIT = 500`, `MAX_TROOPS_PER_TYPE = 5_000` và cờ `WorldBase.marchActive` (một march tại một thời điểm). Cái thiếu là **capacity theo người chơi, có thể nâng cấp**, không phải "không có capacity".

**Kết luận readiness:** `NOT READY FOR PHASE 3` — không phải vì kỹ thuật chưa rõ, mà vì 10 quyết định gameplay trong Owner Approval chưa được chọn, trong đó 5 quyết định ảnh hưởng trực tiếp schema/lifecycle.

---

## 2. Phase 1 — Audit Review

| ID | Phát hiện | Vị trí | Severity | Bằng chứng | Phân tích nguyên nhân | Tác động nếu không xử lý | Hướng xử lý | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| A-01 | `upsert` ghi level không điều kiện | `src/lib/world.ts`, `processWorldResearch()`: `update: { level: candidate.activeResearchLevel }` | HIGH (tài liệu), MEDIUM (runtime) | Source cho thấy không có `current.level < target` guard; Phase 2.3 §5.2 khẳng định ngược lại | Phase 2.3 suy đoán từ pattern transaction而不是 đọc đúng câu lệnh upsert | Thiết kế sai có thể dẫn đến triển khai không có guard; nếu sau này có path ghi level cao hơn ngoài pointer, worker cũ sẽ hạ cấp | Sửa tài liệu; thêm guard Master-data-driven trong Phase 3C | **INCORRECT** (nhận định Phase 2.3), **CONFIRMED** (sự thật source) |
| A-02 | Khả năng hạ cấp level thực sự xảy ra được không? | `startWorldResearch()`, `processWorldResearch()`, `processWorldBaseAttacks()` | MEDIUM | `startWorldResearch` luôn đặt `activeResearchLevel = currentLevel + 1`; claim yêu cầu `base.activeResearchLevel === candidate.activeResearchLevel`; mọi ghi `WorldResearch.level` đều clear pointer trong cùng tx | Không có đường gọi nào làm stored level tăng mà pointer vẫn giữ level cũ | Hiện tại không chứng minh được mất dữ liệu; nhưng là rủi ro tiềm ẩn khi mở rộng | Giữ guard chống hạ cấp như defense-in-depth; không đánh dấu CRITICAL | **NEEDS INVESTIGATION** (không có đường đi confirmed) |
| A-03 | P2002 reward ledger | `advanceWorld()`: `existingRewardKeys` đọc ngoài tx, `createMany` trong tx | MEDIUM | `@@unique([buildingId, level])` trong schema; không có `skipDuplicates`, không có catch P2002 trong `advanceWorld`; chỉ `ensureBase` bắt P2002/P2034 | Hai request cùng version → một bên `updateMany count = 0` → retry trước khi `createMany`, nên P2002 khó xảy ra; vẫn còn khe hở nếu có ghi ledger ngoài luồng này | Lỗi 500 hiếm gặp; retry không graceful | Bắt P2002 → đọc lại ledger → retry; cân nhắc `skipDuplicates` cho PostgreSQL (SQLite không ủng hộ) | **CONFIRMED** (thiếu catch), **INCORRECT** (mức độ CRITICAL như Phase 2.4 diễn giải) |
| A-04 | March capacity "không tồn tại" | `world.ts` constants 101–102, `world-map-objects.ts:60`, `marchActive` guards 3918/4954/4406 | HIGH (tài liệu) | `MAX_TROOPS_PER_TYPE = 5000`, `MAX_TROOPS_PER_MARCH = 500`, `WORLD_MAP_MARCH_TROOP_LIMIT = 500`; `WorldBase.marchActive: Boolean` | Tài liệu trước tìm field `marchSlots`, không tìm thấy, nên kết luận quá mạnh | Bonus Persia/Rome bị chặn không cần thiết | Định nghĩa lại: capacity = hằng số cố định; thiết kế multiplier lên hàm tính cap trong tương lai | **INCORRECT** (kết luận cũ), **CONFIRMED** (có hệ thống) |
| A-05 | PvP defeat xóa/không hoàn research | `processWorldBaseAttacks()`, `defenderData` 1815–1845 | HIGH | `worldResearch.deleteMany({ baseId })`, pointer set null, tài nguyên defender = 350/250 không có refund | Hành vi gameplay hiện tại, không phải bug | Người chơi mất research đang chạy + tài nguyên đã chi | Đưa ra Owner Approval (giữ hay hoàn một phần) | **CONFIRMED** |
| A-06 | Worker research vs PvP defeat race | `processWorldResearch()` tx + `processWorldBaseAttacks()` tx | MEDIUM | Research tx re-read base rồi claim theo version; PvP tx re-read attacker/defender trong tx và update theo version + `activePvpAttackId` | Hai tx cùng đụng base → một bên thua `count = 0` → rollback | Không double-grant, không stuck; level có thể bị xóa ngay sau khi ghi nếu PvP thắng cùng lúc | Ghi rõ lifecycle; không cần cơ chế mới | **CONFIRMED** (an toàn) |
| A-07 | Snapshot Scheduler load | `loadWorldSnapshot()` gọi `processScheduledWorldJobs()`;相同的 gọi ở `startWorldResearch`, `performWorldMapAction`, nhiều action khác | MEDIUM | Grep thấy `processScheduledWorldJobs(now)` tại 4+ call site trong `world.ts` | Mỗi request có thể kích hoạt ~9 nhóm job; tải tăng theo request | Timeout request snapshot khi tải cao; job bị retry liên tục | Giữ kiến trúc, thêm rate limit/đo thời gian | **CONFIRMED** |
| A-08 | Ownership & cascade | `prisma/schema.prisma`: `User.worldBase WorldBase?`, `WorldBase.userId @unique`, `onDelete: Cascade`; không có `worldBase.delete` | LOW | Đã grep toàn repo; chỉ có `create` và `upsert` | Thiết kế hiện tại ổn định | Không có rủi ro mất base ngoài PvP reset in-place | Giữ ownership theo User (chờ phê duyệt) | **CONFIRMED** |
| A-09 | Schema proposal relation field | Phase 2.3 §9 + ERD §10 | LOW | `User` hiện chưa có 3 relation array proposed; schema mẫu đã khai báo chiều ngược lại ở mỗi model | Đây là đề xuất, chưa áp dụng | Nếu quên thêm field trên `User` khi migrate → Prisma validation error | Đưa vào checklist Phase 3A | **CONFIRMED** (là đề xuất) |
| A-10 | "10 quyết định gameplay" | Phase 2.4 §2.4.9 | HIGH | Bảng có đúng 10 dòng; không có dòng nào bị đánh dấu APPROVED | Chủ dự án chưa phê duyệt | Không thể viết migration cuối cùng | Tạo Owner Approval Document (Phase 3 bên dưới) | **CONFIRMED** |

**Kết luận Phase 1:** Không có phát hiện CRITICAL gây mất dữ liệu người chơi. Có 2 phát hiện INCORRECT cần sửa ngay trong tài liệu (A-01 và A-04), 1 phát hiện cần hạ mức độ (A-03), và 10 quyết định chờ Owner.

---

## 3. Phase 2 — Phase 2.5 Research & Blocker Closure

### 3.1. Research lifecycle

**Luồng hiện tại (VERIFIED):**

```mermaid
sequenceDiagram
    participant C as Client
    participant A as startWorldResearch
    participant W as WorldBase
    participant S as processScheduledWorldJobs
    participant P as processWorldResearch
    participant R as WorldResearch
    C->>A: POST /api/world/research
    A->>S: processScheduledWorldJobs(now)
    A->>W: updateMany(version, activeResearchKey:null, resource gte)
    W-->>A: count=1 → pointer + completesAt
    S->>P: sweep researchCompletesAt <= now (take 100)
    P->>W: advanceWorld(userId) → version+1
    P->>W: re-read base, so sánh candidate
    P->>W: updateMany(version, key, level, completesAt<=now) clear pointer
    P->>R: upsert level
```

**Stale worker protection:** Candidate được đọc ngoài tx, nhưng transaction re-read `WorldBase` và so sánh `activeResearchKey`, `activeResearchLevel`, `researchCompletesAt`. Worker cũ với candidate lỗi thời trả `false`. Đây là cơ chế **compare-and-swap**, không phải lock Đọc của worker thua không ghi level.

**Atomic / idempotency:** Claim + upsert nằm trong cùng `prisma.$transaction`. Nếu upsert lỗi → rollback → pointer vẫn còn → sweep sau retry. Không có trạng thái `COMPLETING` → không stuck.

**Level sync:** `startWorldResearch` luôn tính `nextLevel = currentLevel + 1`; do đó pointer level luôn lớn hơn level đã lưu. Mọi ghi `WorldResearch.level` đều đi kèm clear pointer. Đây là lý do A-02 không có đường đi confirmed gây hạ cấp.

**Kết luận nghiên cứu:** Cơ chế claim an toàn (`VERIFIED`). Guard chống hạ cấp vẫn nên thêm ở Phase 3C như defense-in-depth, nhưng **không phải blocker kỹ thuật** đã gây mất dữ liệu.

**Đề xuất cụ thể cho Phase 3C (không triển khai ở đây):**
```ts
const current = await tx.worldResearch.findUnique({
  where: { baseId_researchKey: { baseId, researchKey } },
  select: { level: true },
});
if (!current || current.level < targetLevel) {
  // create hoặc update level = targetLevel trong cùng transaction
}
```

### 3.2. Ownership architecture

| Tiêu chí | A — User | B — WorldBase | C — Tách biệt |
|---|---|---|---|
| Field | `userId` trên 3 model | `baseId` trên 3 model | `PlayerCivilization.userId`; research/milestone `userId` + `baseId` tham chiếu gameplay |
| Mở rộng | Cao | Trung bình | Cao nhưng phức tạp |
| Multiplayer / PvP | Giữ tiến trình qua reset base | Tiến trình gắn base, dễ mất khi base thay thế | Giữ tiến trình, có audit theo base |
| Đổi/chuyển tài khoản | Có nghĩa (civ là tài khoản) | Không nghĩa | Có nghĩa |
| Data lifecycle | Cascade từ User | Cascade gián tiếp | Cascade từ User + base snapshot |
| Migration | 3 model + 3 field trên User | 3 model + 3 field trên WorldBase | Nhiều field hơn |
| Bảo toàn tiến trình | Tốt nhất | Kém hơn | Tốt |

**Khuyến nghị kỹ thuật:** A, với `WorldBase.userId @unique` làm cầu nối gameplay. Trade-off: nếu Owner muốn PvP reset civilization, A vẫn làm được bằng cách thêm logic reset theo `userId`, nhưng cần định nghĩa rõ "reset cái gì". Không tự chốt.

### 3.3. PvP defeat lifecycle

| Thành phần | Reset toàn bộ | Reset một phần (khuyến nghị kỹ thuật) | Giữ nguyên |
|---|---|---|---|
| WorldBase | Reset in-place (hiện tại) | Giữ như hiện tại | Giữ như hiện tại |
| WorldBuilding | Xóa (hiện tại) | Xóa | Xóa |
| WorldResearch | Xóa (hiện tại) | Xóa | Giữ |
| WorldExploration | Xóa (hiện tại) | Xóa | Giữ |
| Research queue | Clear (hiện tại) | Clear | Giữ hoặc clear tùy Owner |
| Civilization ownership | Giữ (theo A) | Giữ | Giữ |
| Civilization level | Mất | Giữ | Giữ |
| Milestone | Mất | Giữ | Giữ |
| Resources | 350/250 (hiện tại) | 350/250 | 350/250 |
| Reward ledger | Giữ (không xóa) | Giữ | Giữ |
| Trải nghiệm | Khắc nghiệt, khó phục hồi | Cân bằng | Dễ phục hồi, giảm giá trị thất bại |

**Khuyến nghị kỹ thuật:** Reset một phần (giữ Civilization/level/milestone, reset WorldResearch và queue như hiện tại) — nhưng đây là quyết định gameplay → `PENDING`.

### 3.4. Research cancellation & refund

- **Hiện tại:** PvP defeat clear pointer,WorldResearch bị xóa, **không hoàn tài nguyên** (A-05 CONFIRMED).
- Nếu Owner chọn hoàn: cần ledger `ResearchRefund` để tránh refund hai lần (worker retry + PvP reset cùng lúc).
- Thiết kế an toàn: trong transaction của PvP defeat, kiểm tra `activeResearchKey != null` → tạo refund row với unique `(attackId, userId, researchKey)` → cộng tài nguyên trong cùng tx. Worker research sau đó re-read base thấy pointer null → `false`, không ghi level, không refund lần hai.
- Nếu worker research commit ngay trước PvP tx: level được ghi rồi `worldResearch.deleteMany` xóa → vẫn nhất quán (không double, không stuck).
- **Không tự triển khai**; đưa vào Owner Approval D-03.

### 3.5. March Capacity

**Đã xác minh (CONFIRMED):**
- `MAX_TROOPS_PER_TYPE = 5000` (`src/lib/world.ts`)
- `MAX_TROOPS_PER_MARCH = 500` (`src/lib/world.ts`)
- `WORLD_MAP_MARCH_TROOP_LIMIT = 500` (`src/lib/world-map-objects.ts`)
- `WorldBase.marchActive: Boolean` + guard ở các đường dispatch/attack (3918, 4406, 4954)
- Validate: `troopCount > MAX_TROOPS_PER_MARCH` → 400

**Kết luận:** Đã có capacity hệ thống, nhưng là hằng số cố định và một march slot duy nhất. **Cái thiếu là khả năng nâng cấp theo người chơi**, không phải hệ thống.

**Thiết kế kiến trúc tương lai (PROPOSED, không triển khai):**
- Thay hằng số bằng hàm `worldMarchCapacity(civilizationBonuses, techLevels, buildingLevels)` trên server.
- Giữ `marchActive` làm một-march-at-a-time; bonus tăng max troops per march, không tăng số march đồng thời (tránh đụng luồng cancel/return hiện tại).
- Persia passive và Rome/Persia Unique Building cùng tác động một chỉ số → phải cộng dồn có giới hạn (`capacityMultiplier ≤ 1.50`).
- Dependency: Bonus Engine → Army dispatch → PvP attack → March resolution.

**Trạng thái blocker:** Chuyển từ `BLOCKED` sang `NEEDS OWNER APPROVAL` (D-11 trong bảng approval bổ sung? Không — giữ nguyên 10 quyết định của §2.4.9; march capacity là hệ thống nền đã tồn tại, chỉ cần Owner chọn có bật multiplier hay không → gộp vào D-05/D-08). Để đúng yêu cầu "đủ 10 quyết định", tôi giữ 10 ID như cũ và ghi rõ march capacity nằm trong D-05/D-08.

### 3.6. Reward Ledger & P2002

- Unique `(buildingId, level)` đảm bảo một reward cho một level của một building.
- `existingRewardKeys` đọc ngoài tx → TOCTOU lý thuyết, nhưng version guard trên `WorldBase` chặn concurrent grant phổ biến.
- Hướng xử lý an toàn (PROPOSED): trong catch của `$transaction`, nếu lỗi P2002 → đọc lại ledger, bỏ qua key đã tồn tại, retry với version mới. Giới hạn 5 lần như vòng lặp hiện tại.
- Không dùng `skipDuplicates` trên SQLite (đã ghi trong handoff); cân nhắc riêng cho PostgreSQL migration sau này.

### 3.7. Dependency Map

```mermaid
flowchart TD
    DB[Database Schema] --> WB[WorldBase]
    DB --> PC[PlayerCivilization]
    DB --> CR[CivilizationResearch]
    DB --> MP[CivilizationMilestoneProgress]
    WB --> WBLD[WorldBuilding + Grid Placement]
    WB --> WR[WorldResearch]
    WB --> EX[WorldExploration]
    WB --> RQ[Research Queue]
    PC --> BE[Bonus Engine]
    CR --> BE
    MP --> BE
    BE --> ARMY[Army / March]
    ARMY --> PVP[PvP]
    PVP --> WB
    WB --> RL[Reward Ledger]
    RL --> DB
    BE --> UI[Frontend]
    RQ --> UI
```

| Dependency | Trạng thái | Blocker |
|---|---|---|
| DB → WorldBase | VERIFIED | — |
| WorldBase → Research Queue | VERIFIED | Guard chống hạ cấp (Phase 3C) |
| PlayerCivilization → Bonus Engine | PROPOSED | Owner D-01, D-05 |
| CivilizationResearch → Bonus Engine | PROPOSED | Owner D-04, D-07 |
| Milestone → Reward | PROPOSED | Owner D-02, D-06 |
| Bonus Engine → Army/March | PROPOSED | March multiplier chưa duyệt |
| PvP → WorldResearch reset | VERIFIED | Owner D-03 (refund) |
| Reward Ledger → DB | VERIFIED | P2002 graceful handling |
| Frontend → Snapshot | VERIFIED | Owner D-10 (UI merge) |

---

## 4. Consolidated Blocker List

| ID | Blocker | Severity | Evidence | Required Action | Owner Approval | Status |
|---|---|---|---|---|---|---|
| B-01 | `upsert` level không điều kiện | MEDIUM | `processWorldResearch()` `update: { level }` | Thêm guard `current.level < target` trong Phase 3C | Không | **CONFIRMED** (guard cần thêm), không phải mất dữ liệu đã chứng minh |
| B-02 | P2002 reward ledger chưa graceful | MEDIUM | `advanceWorld()` không catch, không skipDuplicates | Catch P2002 + retry với fresh read | Không | **CONFIRMED** |
| B-03 | March capacity chỉ là hằng số | MEDIUM | Constants 500/5000 + `marchActive` | Thiết kế hàm capacity server-side nếu bật bonus | Có (D-05/D-08) | **RESOLVED AT ARCHITECTURE LEVEL** (hệ thống tồn tại) |
| B-04 | Ownership chưa chốt | HIGH | Phase 2.3 §3.1 PENDING | Chọn A/B/C | **Có (D-01)** | **PENDING APPROVAL** |
| B-05 | PvP reset civilization chưa chốt | HIGH | `worldResearch.deleteMany` VERIFIED | Chọn giữ/reset một phần/toàn bộ | **Có (D-02)** | **PENDING APPROVAL** |
| B-06 | Refund research bị hủy | MEDIUM | Không có refund trong `defenderData` | Chọn giữ/hoàn một lần | **Có (D-03)** | **PENDING APPROVAL** |
| B-07 | Greece research speed scope | MEDIUM | `startWorldResearch` duration calc | Chọn 1 hay 2 loại research | **Có (D-04)** | **PENDING APPROVAL** |
| B-08 | Rome infantry/PvP | HIGH | `calculateCounterPower` 2 call site | Có bật hay không | **Có (D-05)** | **PENDING APPROVAL** |
| B-09 | Cooldown/giới hạn/cost | MEDIUM | Chưa có config | Chốt thông số | **Có (D-06)** | **PENDING APPROVAL** |
| B-10 | Research history | LOW | `completedAt` đơn nhất | Giữ level cao nhất hay thêm bảng | **Có (D-07)** | **PENDING APPROVAL** |
| B-11 | Visual Variant vs Unique Building | MEDIUM | `WORLD_BUILDING_TYPES` 16 loại | Chọn giai đoạn đầu | **Có (D-08)** | **PENDING APPROVAL** |
| B-12 | `activeResearchStartedAt` trong 3A hay 3E | LOW | Field proposed, nullable | Chọn đưa ngay hay trì hoãn | **Có (D-09)** | **PENDING APPROVAL** |
| B-13 | Gộp 7 màn hình UI | LOW | `activeTab` hiện có 8 tab | Chọn 7 hay 5 màn hình | **Có (D-10)** | **PENDING APPROVAL** |
| B-14 | Snapshot scheduler tải | MEDIUM | 4+ call site `processScheduledWorldJobs` | Đo + rate limit; không đổi kiến trúc | Không | **CONFIRMED** (cần đo lường) |

---

## 5. Owner Approval Document

> Tất cả quyết định dưới đây đều ở trạng thái **PENDING**. Không quyết định thay Owner.

| Decision ID | Vấn đề | Bối cảnh | Phương án A | Phương án B | Ưu / nhược A | Ưu / nhược B | Tác động DB | Tác động Backend | Tác động Gameplay | Khuyến nghị kiến trúc sư | Ưu tiên | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **D-01** | Ownership Civilization | `User`–`WorldBase` 1-1; không có `worldBase.delete` | Thuộc `User` | Thuộc `WorldBase` | A: bền qua reset, đúng bản chất tài khoản. B: truy vấn ngắn nhưng mất tiến trình nếu base thay | 3 model dùng `userId` hay `baseId`; relation trên `User` hay `WorldBase` | Cầu nối `WorldBase.userId`; API lấy user từ session | Civ là tài khoản, không phải căn cứ | **A** | **BẮT BUỘC trước Phase 3** | PENDING |
| **D-02** | PvP defeat có reset civilization không | `worldResearch.deleteMany` và clear pointer đã VERIFIED | Giữ Civilization/level/milestone | Reset toàn bộ hoặc một phần | A: phục hồi nhanh, đầu tư dài hạn có giá trị. B: khắc nghiệt, dễ farm/chán | A: không thêm lệnh xóa. B: cần logic reset theo `userId` | A: không đổi. B: thêm logic trong PvP tx | Giữ hay mất tiến trình sau thua | **Reset một phần** (giữ civ, reset WorldResearch như hiện tại) | **BẮT BUỘC trước Phase 3** | PENDING |
| **D-03** | Hoàn tài nguyên research bị hủy do PvP | Hiện tại không hoàn (A-05) | Giữ không hoàn | Hoàn toàn bộ / một phần | A: đơn giản, tránh exploit. B: công bằng hơn nhưng cần ledger chống refund đôi | A: không đổi. B: thêm `ResearchRefund` unique `(attackId,userId,researchKey)` | A: không đổi. B: thêm logic trong PvP tx | Mất hay收回 tài nguyên đã chi | **Giữ hiện tại** | **BẮT BUỘC trước Phase 3** | PENDING |
| **D-04** | Greece research speed áp dụng phạm vi | `startWorldResearch` dùng `RESEARCH_SPEED`; config civ riêng | Chỉ WorldResearch | Cả WorldResearch + CivilizationResearch | A: an toàn, dễ cân bằng. B: đồng nhất nhưng tăng tốc civ | Không đổi schema | Thay đổi duration calc | Tốc độ phát triển civ | **A trước** | Có thể trì hoãn tới Phase 3C | PENDING |
| **D-05** | Rome infantry power ảnh hưởng PvP | `calculateCounterPower` có 2 call site PvP | Không bật | Bật | A: không đổi cân bằng. B: thêm chiều sâu nhưng thay đổi PvP | Không đổi schema | Bonus engine đọc PvP power | Ảnh hưởng trận đấu | **Không bật** | Có thể trì hoãn | PENDING |
| **D-06** | Cooldown / giới hạn đổi / chi phí | Chưa có config | 7 ngày / 3 lần / tài nguyên game, không A2Coin | Thông số khác | A: bảo thủ, chống swap bonus. B: linh hoạt hơn | Field đã có trong schema proposed | Logic switch | Tần suất đổi nền | **A** | **BẮT BUỘC trước Phase 3D** | PENDING |
| **D-07** | Research history | `completedAt` lưu lần gần nhất | Level cao nhất + `completedAt` | Bảng history riêng | A: tối giản. B: audit đầy đủ nhưng thêm bảng + migration | A: 3 model. B: 4 model | wave upsert level | Khác nhau khi audit | **A** | **BẮT BUỘC trước Phase 3A** | PENDING |
| **D-08** | Visual Variant hay Unique Building trước | `WORLD_BUILDING_TYPES` 16 loại, grid 1 plot | Visual Variant trước | Unique Building ngay | A: không đổi schema/placement. B: gameplay mới nhưng rủi ro | A: không thêm building type. B: thêm type + bonus effect | A: chỉ đổi model/material. B: đổi gameplay | Có/không công trình đặc trưng | **A** | **BẮT BUỘC trước Phase 3A** | PENDING |
| **D-09** | `activeResearchStartedAt` đưa vào 3A hay trì hoãn 3E | Field proposed, nullable | Đưa ngay vào schema | Trì hoãn tới UI | A: đủ dữ liệu timer từ đầu. B: ít cột hơn | A: thêm 1 cột. B: dùng `researchCompletesAt` | Không ảnh hưởng logic research | Timer UI đầy đủ hay không | **B (trì hoãn)** | **BẮT BUỘC trước Phase 3A** | PENDING |
| **D-10** | Gộp 7 màn hình UI | `activeTab` hiện có 8 tab | Giữ 7 màn hình | Gộp thành 5 | A: rõ ràng. B: ít code hơn | Không đổi DB | Không đổi backend | Luồng chơi | **B (gộp)** | Có thể trì hoãn tới Phase 3E | PENDING |

**Phân loại bắt buộc trước Phase 3:** D-01, D-02, D-03, D-06, D-07, D-08, D-09 (7 quyết định). Có thể trì hoãn: D-04, D-05, D-10 (3 quyết định).

---

## 6. Phase 3 Readiness Assessment

| Hạng mục | Trạng thái | Căn cứ |
|---|---|---|
| Source audit hoàn tất | PASS | Đã đọc schema, world.ts, API, components, migrations |
| Race/idempotency kỹ thuật | CONDITIONAL | Claim an toàn; guard chống hạ cấp & P2002 cần thêm ở 3C |
| March capacity | CONDITIONAL | Hệ thống tồn tại dưới dạng hằng số; multiplier chờ Owner |
| Schema proposal hợp lệ | CONDITIONAL | Phụ thuộc D-01, D-07, D-08, D-09 |
| Ownership & PvP lifecycle | BLOCKED | D-01, D-02, D-03 chưa chọn |
| Bonus gate | CONDITIONAL | D-04, D-05 chưa chọn; Persia/gameplay PvP giữ DISABLED |
| UI scope | CONDITIONAL | D-10 chưa chọn |
| Migration backward compatibility | PASS | Additive, `activeResearchType @default("WORLD")` bảo vệ row cũ |

### Kết luận: **NOT READY FOR PHASE 3**

**Căn cứ:** 7 quyết định bắt buộc (D-01, D-02, D-03, D-06, D-07, D-08, D-09) ảnh hưởng trực tiếp schema, ownership và lifecycle vẫn `PENDING`. Ngoài ra B-01 (guard chống hạ cấp) và B-02 (P2002 graceful) phải được đưa vào thiết kế Phase 3C trước khi bật CivilizationResearch. Không có bằng chứng mất dữ liệu CRITICAL, nhưng không thể viết migration cuối cùng khi ownership và lifecycle chưa được Owner chốt.

---

## 7. Recommended Next Actions

1. **Gửi Owner Approval Document** cho chủ dự án, ưu tiên 7 quyết định bắt buộc.
2. **Sửa tài liệu Phase 2.3/2.4** trong bản phát hành tiếp theo: điều chỉnh A-01 (bỏ nhận định guard đã có), A-03 (hạ mức độ P2002), A-04 (march capacity tồn tại dưới dạng hằng số) — không xóa lịch sử audit.
3. **Chuẩn bị Phase 3A checklist** với guard B-01/B-02 và relation field trên `User` (A-09).
4. **Đo tải `processScheduledWorldJobs`** (B-14) trước khi quyết định rate limit; giữ nguyên kiến trúc hiện tại.
5. **Không triển khai** Unique Building, PvP bonus hay march multiplier khi chưa có phê duyệt tương ứng.

---

## Tự rà soát cuối

- Không thêm tính năng gameplay mới ngoài phạm vi Civilization.
- Không tự chuyển `PENDING` thành `APPROVED`.
- Mọi nhận định kỹ thuật đều có file/function/constant cụ thể từ repository.
- Phát hiện INCORRECT (A-01, A-04) được ghi rõ, không che giấu.
- Không có source code, `schema.prisma`, migration hay database nào bị thay đổi. `git diff` rỗng; chỉ tạo mới file báo cáo này, không ghi đè tài liệu cũ.