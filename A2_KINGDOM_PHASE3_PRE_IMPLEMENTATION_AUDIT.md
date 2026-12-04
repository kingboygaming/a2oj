# A2 Kingdom — Phase 3 Pre-Implementation Audit

> **Trạng thái:** Chỉ audit, không triển khai. Không sửa source code, schema, migration hay database.
> **Phạm vi:** Đánh giá mức độ sẵn sàng triển khai Phase 3A–3E của Civilization System.
> **Ngày audit:** 2026-11-26 (theo môi trường; không tự gán ngày phê duyệt cho Owner).

---

## 1. Executive Summary

**Overall readiness: NOT READY FOR PHASE 3.**

Repository hiện tại khớp với các tài liệu audit: hệ thống World đã IMPLEMENTED, hệ thống Civilization chỉ là PROPOSED. Owner Approval Document vẫn ở trạng thái ban đầu: **D-01 đến D-10 đều `PENDING`**, không có lựa chọn `[x]`, Owner Notes trống, Decision Change Log chỉ có dòng “Chưa có”, Approval Matrix ghi “Chưa chọn”, Final Approval Gate ghi “Không có” required decisions approved.

Main blockers:
1. **7 quyết định bắt buộc chưa được phê duyệt**: D-01, D-02, D-03, D-06, D-07, D-08, D-09.
2. **Technical blockers còn OPEN**: B-01 (`worldResearch.upsert` thiếu guard chống giảm level), B-02 (P2002 reward ledger chưa graceful), B-14 (`processScheduledWorldJobs` chưa đo tải/rate limit).
3. **Không có Civilization model/API/UI nào trong source**: `prisma/schema.prisma`, `src/`, migrations đều không chứa Civilization.
4. **Phase 3A–3E bị chặn trực tiếp hoặc gián tiếp**: 3A chặn bởi D-01/D-02/D-07/D-08/D-09; 3C chặn thêm bởi B-01/B-02; 3D chặn bởi D-02/D-03/D-06; 3E chặn bởi D-10.

Recommended next action: **gửi lại Owner Approval Document cho Owner để phê duyệt 7 quyết định bắt buộc**, sau đó mới lập Phase 3A migration plan. Không tự chuyển quyết định sang APPROVED và không tự chuyển dự án sang READY.

---

## 2. Document Verification

| Tài liệu | Đường dẫn | Trạng thái xác minh | Ghi chú |
|---|---|---|---|
| Phase 2.5 Audit | `A2_KINGDOM_CIVILIZATION_PHASE2_5_AUDIT.md` | FOUND / VERIFIED | Có Consolidated Blocker List B-01…B-14, Owner Approval section, Phase 3 Readiness = NOT READY |
| Owner Approval | `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md` | FOUND / VERIFIED | D-01…D-10 đều `PENDING`; không có `[x]`; Owner Notes `[Để trống]` |
| Decision Change Log | Trong `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md`, mục `DECISION CHANGE LOG` | FOUND / VERIFIED | Chỉ có dòng “Chưa có / Chưa có phản hồi từ Owner”; không có ngày phê duyệt |
| Approval Matrix | Trong Owner Approval, mục `APPROVAL MATRIX` | FOUND / VERIFIED | “Owner Choice = Chưa chọn” cho cả 10 quyết định |
| Final Approval Gate | Trong Owner Approval, mục `FINAL APPROVAL GATE` | FOUND / VERIFIED | REQUIRED DECISIONS APPROVED = không có; PHASE 3 PERMITTED SCOPE = không có |
| Architecture Overview | `docs/architecture/ARCHITECTURE_OVERVIEW.md` | FOUND / VERIFIED | Có Decision-to-Architecture Mapping, Blocker Integration, Phase 3 Readiness |
| Architecture Changelog | `docs/architecture/ARCHITECTURE_CHANGELOG.md` | FOUND / VERIFIED | Có 2 entry; entry mới nhất ghi D-01…D-10 PENDING, SVG placeholder |
| Diagram Registry | `docs/architecture/diagrams/README.md` | FOUND / VERIFIED | Có `decision-impact-map.dot` và SVG placeholder |
| Decision Impact Map DOT | `docs/architecture/diagrams/decision-impact-map.dot` | FOUND / VERIFIED (từ lần sync trước) | Node D-01…D-10 thể hiện PENDING APPROVAL; không có APPROVED |
| Rendered SVG | `docs/architecture/diagrams/rendered/decision-impact-map.svg` | FOUND / VERIFIED | Được ghi rõ là PLACEHOLDER, không phải Graphviz render |
| Phase 3 planning document riêng | `**/*PHASE*`, `**/*APPROVAL*` | NOT FOUND (riêng) | Phase 3 nằm trong `A2_KINGDOM_CIVILIZATION_PHASE2_ARCHITECTURE.md` mục 2.4.8 và `ARCHITECTURE_OVERVIEW.md` mục 10–12; không có file `PHASE3_PLAN.md` riêng |

---

## 3. Owner Approval Status

Quy tắc áp dụng: đúng 1 ô `[x]` → APPROVED; không có ô → PENDING; nhiều ô → PENDING/CONFLICTING; Notes có “xem xét lại” → NEEDS REVISION. Kết quả grep trên Owner Approval: **không có dòng `- [x]` nào**. Các từ `APPROVED`, `CONFLICTING`, `NEEDS REVISION` chỉ xuất hiện trong quy tắc/hướng dẫn, không phải trạng thái thực tế.

| Decision ID | Owner Choice | Architect Recommendation | Approval Status | Owner Notes | Related blockers | Affected DB models | Affected backend modules | Affected gameplay | Dependent Phase 3 stages |
|---|---|---|---|---|---|---|---|---|---|
| D-01 Ownership | Chưa chọn | Option A — thuộc `User` | **PENDING** | Trống | B-04 | `User`, `WorldBase`, `PlayerCivilization`, `CivilizationResearch`, `CivilizationMilestoneProgress` (3 model cuối PROPOSED) | `getCurrentUser`, `WorldBase.userId @unique` | Civ là tài khoản hay căn cứ | 3A |
| D-02 PvP reset | Chưa chọn | Option A — giữ civ sau PvP | **PENDING** | Trống | B-05 | `WorldBase`, `WorldResearch`, `WorldBuildingReward`, civ models PROPOSED | `processWorldBaseAttacks` | Reset sau thua trận | 3A, 3D |
| D-03 Research refund | Chưa chọn | Option A — không hoàn | **PENDING** | Trống | B-06 | PROPOSED `ResearchRefund` nếu chọn B/C | PvP defeat tx, research worker | Hoàn/không hoàn tài nguyên research | 3D |
| D-04 Greece speed scope | Chưa chọn | Option A — chỉ `WorldResearch` | **PENDING** | Trống | B-07 | `WorldResearch`, PROPOSED `CivilizationResearch` | `startWorldResearch` duration calc | Tốc độ research civ | 3C |
| D-05 Rome infantry/PvP | Chưa chọn | Option A — không bật | **PENDING** | Trống | B-08 | Không đổi | `calculateCounterPower`, Bonus Engine PROPOSED | PvP power | 3B/3C bonus gate |
| D-06 Switch params | Chưa chọn | Option A — 7 ngày / 3 lần / tài nguyên game | **PENDING** | Trống | B-09 | `lastSwitchAt`, `switchCount`, `version` trên PROPOSED `PlayerCivilization` | Switch transaction | Tần suất đổi nền | 3D |
| D-07 Research history | Chưa chọn | Option A — level cao nhất + `completedAt` | **PENDING** | Trống | B-10 | `CivilizationResearch.level/completedAt` hoặc bảng history PROPOSED | Research completion upsert | Audit research | 3A, 3C |
| D-08 Visual Variant / Unique Building | Chưa chọn | Option A — Visual Variant trước | **PENDING** | Trống | B-11 | `WorldBuilding.buildingType` (16 loại hiện có), PROPOSED type mới | `world-buildings.ts`, `BuildingFactory.tsx`, `CastleSystem.tsx` | Có/không Unique Building | 3A, 3E |
| D-09 `activeResearchStartedAt` | Chưa chọn | Option B — trì hoãn | **PENDING** | Trống | B-12 | `WorldBase.activeResearchStartedAt` PROPOSED nullable | Snapshot timer | UI countdown | 3A, 3E |
| D-10 UI consolidation | Chưa chọn | Option B — gộp thành 5 | **PENDING** | Trống | B-13 | Không đổi | `WorldPageClient3D.activeTab` | Điều hướng UI | 3E |

Kết luận: **0/10 APPROVED, 10/10 PENDING, 0 CONFLICTING, 0 NEEDS REVISION.**

---

## 4. Technical Blocker Status

| Blocker | Trạng thái thực tế | Bằng chứng (source/schema) | Đối chiếu báo cáo cũ | Phương án xử lý | Điều kiện hoàn thành |
|---|---|---|---|---|---|
| B-01 Research upsert guard | **OPEN** | `src/lib/world.ts` `processWorldResearch()` line ~2841–2853: `worldResearch.upsert({ create: { level: candidate.activeResearchLevel }, update: { level: candidate.activeResearchLevel } })` — không có `current.level < target` | Khớp Phase 2.5 A-01/A-02: source fact CONFIRMED, exploit path NEEDS INVESTIGATION | Thêm guard `current.level < targetLevel` trong transaction Phase 3C | Có test chứng minh worker cũ không hạ cấp level |
| B-02 Reward ledger P2002 | **OPEN** | `src/lib/world.ts` `advanceWorld()` line ~973–984 đọc `existingRewardKeys` ngoài tx; line ~1044–1057 `createMany` trong tx; không có catch P2002 trong hàm này | Khớp Phase 2.5 A-03: CONFIRMED thiếu catch, severity MEDIUM | Catch P2002 → đọc lại ledger → retry fresh version; cân nhắc `skipDuplicates` cho PostgreSQL (SQLite không dùng) | Có test concurrent reward không duplicate, không lỗi 500 |
| B-03 March capacity | **PARTIALLY RESOLVED (architecture level)** | `src/lib/world.ts`: `MAX_TROOPS_PER_TYPE = 5000`, `MAX_TROOPS_PER_MARCH = 500`; `src/lib/world-map-objects.ts`: `WORLD_MAP_MARCH_TROOP_LIMIT = 500`; `WorldBase.marchActive` | Khớp Phase 2.5 A-04: hệ thống tồn tại dạng hằng số, không phải “không có” | Thiết kế hàm capacity server-side nếu Owner bật multiplier (D-05/D-08) | Có hàm capacity thay hằng số; vẫn giữ một march-active slot |
| B-04 Ownership | **BLOCKED BY OWNER DECISION** | Owner Approval D-01 PENDING | Khớp | Chờ Owner chọn D-01 | D-01 APPROVED |
| B-05 PvP reset | **BLOCKED BY OWNER DECISION** | Owner Approval D-02 PENDING; `processWorldBaseAttacks()` đã xóa `WorldResearch`, clear pointer, reset resources | Khớp | Chờ Owner chọn D-02 | D-02 APPROVED |
| B-06 Refund | **BLOCKED BY OWNER DECISION** | Owner Approval D-03 PENDING; `defenderData` không refund | Khớp | Chờ Owner chọn D-03; nếu B/C thì thiết kế ledger | D-03 APPROVED |
| B-07 Greece speed scope | **BLOCKED BY OWNER DECISION** | D-04 PENDING; `startWorldResearch()` dùng `RESEARCH_SPEED` | Khớp | Chờ Owner chọn D-04 | D-04 APPROVED hoặc ghi rõ defer tới 3C |
| B-08 Rome infantry/PvP | **BLOCKED BY OWNER DECISION** | D-05 PENDING; `calculateCounterPower()` có 2 call site PvP | Khớp | Giữ DISABLED cho tới khi APPROVED | D-05 APPROVED nếu muốn bật |
| B-09 Switch params | **BLOCKED BY OWNER DECISION** | D-06 PENDING | Khớp | Chờ Owner chọn thông số | D-06 APPROVED |
| B-10 Research history | **BLOCKED BY OWNER DECISION** | D-07 PENDING | Khớp | Chờ Owner chọn giữ level cao nhất hay bảng history | D-07 APPROVED |
| B-11 Building variant | **BLOCKED BY OWNER DECISION** | D-08 PENDING; `WORLD_BUILDING_TYPES` có 16 loại | Khớp | Chờ Owner chọn Visual Variant hay Unique Building | D-08 APPROVED |
| B-12 `startedAt` field | **BLOCKED BY OWNER DECISION** | D-09 PENDING; schema không có field này | Khớp | Chờ Owner chọn đưa vào 3A hay trì hoãn | D-09 APPROVED |
| B-13 UI merge | **BLOCKED BY OWNER DECISION** | D-10 PENDING; `WorldPageClient3D.activeTab` có 8 tab hiện tại | Khớp | Chờ Owner chọn 7 hay 5 màn hình | D-10 APPROVED hoặc defer tới 3E |
| B-14 Scheduler load | **OPEN / NEEDS MEASUREMENT** | Grep `processScheduledWorldJobs(` thấy 6 call sites: cron route + `loadWorldSnapshot` + 4 action/`world.ts` sites (lines 3032, 3769, 3860, 4357) | Khớp Phase 2.5 A-07/B-14: CONFIRMED cần đo | Giữ kiến trúc; đo thời gian + cân nhắc rate limit | Có số liệu đo và quyết định rate limit |
| A-02 Level downgrade path | **NEEDS INVESTIGATION** | Phase 2.5 ghi không có đường đi confirmed làm stored level > target trong khi pointer khớp | Khớp | Theo dõi khi implement B-01 | Có test/path analysis bổ sung nếu cần |

Không blocker nào được đánh dấu RESOLVED chỉ vì tài liệu có đề xuất giải pháp. B-03 chỉ RESOLVED ở mức “hệ thống nền tồn tại”, không phải “capacity upgradeable đã triển khai”.

---

## 5. Phase 3 Dependency Matrix

| Giai đoạn | Dependencies | Blockers liên quan | Readiness | Lý do |
|---|---|---|---|---|
| 3A — Database Foundation | D-01 ownership, D-02 PvP lifecycle, D-07 history, D-08 building variant, D-09 `startedAt`; schema additive & migration safety | B-04, B-05, B-10, B-11, B-12 | **BLOCKED** | 5 quyết định bắt buộc chưa APPROVED. Không có model Civilization trong schema; chưa được phép tạo migration. Thiết kế schema mismatch nếu Owner chọn khác khuyến nghị. |
| 3B — Backend Foundation | 3A hoàn tất; service architecture, ownership validation, transaction boundaries, authorization | B-01/B-02 liên quan gián tiếp; B-04…B-13 | **BLOCKED** | Phụ thuộc 3A; chưa có model/config; API `getCurrentUser` đã có nhưng chưa có endpoint Civilization. |
| 3C — Research System | 3A + 3B; shared queue, CivResearch, completion guard, offline scheduler | B-01 **OPEN**, B-02 **OPEN**, B-07 (D-04) | **BLOCKED** | Source `processWorldResearch` chưa có guard; `advanceWorld` chưa graceful P2002; D-04 PENDING. Không được bật CivilizationResearch khi blockers chưa xử lý. |
| 3D — Progression System | 3B + 3C; milestone, cooldown, PvP interactions, march capacity progression | B-05, B-06, B-08 (D-02, D-03, D-06), B-03 partially | **BLOCKED** | D-02/D-03/D-06 PENDING; march capacity upgradeable chưa được phê duyệt; `worldResearch.deleteMany` hiện có sẽ tương tác với civ progression theo quyết định D-02. |
| 3E — Frontend | 3B–3D; tab/screens, API integration, loading/error states | B-11, B-12, B-13 (D-08, D-09, D-10) | **BLOCKED** | D-10 PENDING; D-08/D-09 ảnh hưởng nội dung màn hình; chưa có API để integrate. |

---

## 6. Repository Consistency

| Kiểm tra | Kết quả | Bằng chứng |
|---|---|---|
| Owner Approval Doc khớp Phase 2.5 | PASS | Cả hai ghi D-01…D-10 PENDING; Architect recommendation nhất quán (A cho hầu hết, B cho D-09/D-10) |
| Architecture Overview khớp Owner Approval | PASS | `ARCHITECTURE_OVERVIEW.md` mục 10 ghi tất cả PENDING; mục 11 ghi blocker classification; mục 12 NOT READY |
| Decision Impact Map khớp Owner Approval | PASS (với hạn chế render) | DOT dùng node D01…D10 màu cam PENDING APPROVAL; không có node APPROVED; SVG là placeholder có nhãn rõ ràng |
| Schema khớp tài liệu | PASS | `prisma/schema.prisma` có 53 models, 4 enums; không có `Civilization`, `PlayerCivilization`, `CivilizationResearch`, `activeResearchType`, `activeResearchStartedAt`, `ResearchRefund` |
| Migration khớp tài liệu | PASS | Không có migration Civilization; lệnh tìm kiếm trong `prisma/migrations` trả “NO_CIVILIZATION_MIGRATION” |
| Source code khớp tài liệu | PASS | `grep -R civilization src` → No matches; không có API `/api/world/civilization/*`; không có UI tab civilization |
| Research keys khớp tài liệu | PASS | `src/lib/world-research.ts`: 4 keys `MILITARY_TIER`, `PRODUCTION_EFFICIENCY`, `RESEARCH_SPEED`, `FIELD_MEDICINE` |
| WorldBase fields khớp tài liệu | PASS | `WorldBase` có `activeResearchKey/Level/researchCompletesAt`, `marchActive`, `version`; không có field proposed Civilization |
| Scheduler call sites khớp tài liệu | PASS | 6 call sites của `processScheduledWorldJobs` như bảng B-14 |
| Git working tree | Có thay đổi chưa track | 17 file untracked đều là tài liệu thiết kế/Graphviz audit; `git diff` rỗng |

Repository consistency nhìn chung PASS; không có tài liệu nào bị phát hiện lỗi thời so với source về mặt trạng thái implement. Điểm cần lưu ý: Phase 3 Planning document riêng không tồn tại; Phase 3 scope nằm rải trong Phase 2 architecture và Architecture Overview.

---

## 7. Permitted Implementation Scope

**Không có implementation scope nào được phép thực hiện ngay.**

Được phép tiếp tục (documentation/planning only):
- Gửi Owner Approval Document cho Owner để phê duyệt D-01…D-10, ưu tiên 7 quyết định bắt buộc.
- Cập nhật Owner Approval khi Owner gửi lại file có lựa chọn hợp lệ.
- Cập nhật Architecture Docs/Graphviz khi có thay đổi được xác nhận từ Owner/source.
- Chuẩn bị checklistPhase 3A trên giấy (không tạo migration, không sửa schema).
- Đo/quantify B-14 nếu có quy trình đo không làm thay đổi code/database.

Không được phép:
- Tạo Prisma model/migration/Civilization schema.
- Sửa `src/lib/world.ts`, API, UI, auth, A2Coin.
- Tạo endpoint/UI Civilization.
- Bật bonus PvP, Unique Building, march multiplier.
- Chuyển bất kỳ quyết định nào từ PENDING sang APPROVED.
- Chuyển dự án sang READY.

---

## 8. Required Actions

### P0 — Blocking
1. Owner phê duyệt D-01 (ownership) — chặn 3A/schema.
2. Owner phê duyệt D-02 (PvP reset) — chặn 3A/3D lifecycle.
3. Owner phê duyệt D-03 (refund) — chặn 3D backend/PvP.
4. Owner phê duyệt D-06 (cooldown/limit/cost) — chặn 3D switching.
5. Owner phê duyệt D-07 (research history) — chặn 3A schema.
6. Owner phê duyệt D-08 (Visual Variant vs Unique Building) — chặn 3A schema/placement.
7. Owner phê duyệt D-09 (`activeResearchStartedAt`) — chặn 3A schema.

### P1 — Required before implementation
8. Xử lý B-01: thiết kế/implement guard `current.level < targetLevel` trong Phase 3C trước khi bật CivilizationResearch.
9. Xử lý B-02: graceful P2002 trong reward ledger trước khi bật reward/milestone liên quan.
10. Cập nhật Owner Approval Matrix/FILE nếu Owner phê duyệt; kiểm tra conflict theo quy tắc đã định.
11. Cập nhật Architecture Docs/Graphviz nếu có thay đổi thực tế từ Owner decisions.
12. Cài đặt Graphviz hoặc renderer khác để thay SVG placeholder bằng render thật (không block gameplay nhưng block validation đầy đủ).

### P2 — Can be deferred
13. D-04 Greece research speed scope — defer tới Phase 3C, nhưng phải chốt trước khi bật bonus.
14. D-05 Rome infantry/PvP — giữ DISABLED nếu chưa duyệt.
15. D-10 UI consolidation — chốt trước Phase 3E.
16. B-14 scheduler load measurement — đo và quyết định rate limit trước khi scale.
17. A-02 level downgrade path — theo dõi thêm khi implement B-01.

---

## 9. Final Approval Gate

### REQUIRED DECISIONS APPROVED
Không có. (D-01, D-02, D-03, D-06, D-07, D-08, D-09 vẫn `PENDING`.)

### PENDING DECISIONS
D-01, D-02, D-03, D-04, D-05, D-06, D-07, D-08, D-09, D-10 — tất cả.

### CONFLICTING DECISIONS
Không có (chưa có lựa chọn nào để tạo mâu thuẫn).

### NEEDS REVISION
Không có.

### TECHNICAL BLOCKERS
- OPEN: B-01, B-02, B-14.
- PARTIALLY RESOLVED (architecture level): B-03.
- BLOCKED BY OWNER DECISION: B-04…B-13.
- NEEDS INVESTIGATION: A-02.

### PHASE 3 PERMITTED SCOPE
**Không có implementation scope.** Chỉ documentation/planning được phép.

### OVERALL READINESS
**NOT READY FOR PHASE 3.**

---

## 10. Recommended Next Step

**Gửi lại `A2_KINGDOM_CIVILIZATION_OWNER_APPROVAL.md` cho Owner và yêu cầu đánh dấu đúng một phương án cho 10 quyết định D-01…D-10, ưu tiên 7 quyết định P0 (D-01, D-02, D-03, D-06, D-07, D-08, D-09).** Sau khi nhận file đã chọn, kiểm tra conflict, cập nhật Approval Matrix/FILE, rồi mới đánh giá lại Phase 3A. Không tự phê duyệt thay Owner.

---

## Xác nhận cuối

- Git working tree: có 17 file Markdown/DOT/SVG chưa track; `git diff` rỗng.
- Không có source code, `schema.prisma`, migration hay database change nào trong audit này.
- Không thay đổi Owner Approval; không tự chuyển PENDING sang APPROVED.
- Mọi kết luận quan trọng đều có file path, function, model, field hoặc grep result kiểm chứng trong báo cáo.
- Không tạo lại Graphviz diagram; chỉ đọc và đối chiếu.