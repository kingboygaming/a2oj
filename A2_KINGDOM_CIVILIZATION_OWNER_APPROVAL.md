# A2 KINGDOM — CIVILIZATION OWNER APPROVAL (TÀI LIỆU TƯƠNG TÁC)

> **Mục đích:** Chủ dự án (Owner) đọc từng quyết định, đánh dấu đúng một phương án, ghi chú nếu cần, rồi gửi lại file này. AI sẽ đọc lựa chọn, kiểm tra mâu thuẫn/phụ thuộc, cập nhật Approval Matrix và Final Approval Gate.
> **Nguồn quyết định:** `A2_KINGDOM_CIVILIZATION_PHASE2_5_AUDIT.md` mục 5 (D-01 … D-10). Không thêm hoặc xóa quyết định nào.
> **Trạng thái ban đầu:** Tất cả `PENDING`. Chưa có lựa chọn nào được ghi nhận; chưa có ngày phê duyệt nào được AI tự đặt.
> **Ràng buộc:** Tài liệu này chỉ dùng để phê duyệt. Không triển khai code, không sửa `schema.prisma`, không tạo migration, không thay đổi database.

---

## CÁCH OWNER PHẢN HỒI

1. Với mỗi quyết định, **đánh dấu đúng một ô** trong `Owner Decision` (`[x]`).
2. Nếu muốn giải thích hoặc yêu cầu chỉnh sửa, ghi vào `Owner Notes`.
3. Nếu có ngày phê duyệt, ghi rõ vào `Owner Notes` (ví dụ: `Ngày duyệt: 2026-11-27`). AI **không tự đặt ngày**.
4. Gửi lại toàn bộ file này cho AI. AI sẽ:
   - Đọc toàn bộ 10 lựa chọn.
   - Kiểm tra mâu thuẫn/phụ thuộc (xem `QUY TẮC KIỂM TRA`).
   - Liệt kê: đã duyệt / còn chờ / cần xem xét lại.
   - Cập nhật `APPROVAL MATRIX` và `FINAL APPROVAL GATE`.
   - Phân tích tác động schema / backend / gameplay / migration.
   - Xác định phần Phase 3 được phép tiếp tục.
5. AI **không tự suy diễn** lựa chọn từ thảo luận hay ghi chú mơ hồ.

---

## QUY TẮC CẬP NHẬT TRẠNG THÁI (AI PHẢI TUÂN THỦ)

| Điều kiện trong file Owner gửi lại | Trạng thái ghi nhận |
|---|---|
| Đúng 1 ô `[x]` được chọn, nội dung rõ ràng | `APPROVED` cho phương án đó |
| Không có ô nào được chọn, hoặc chọn trên 1 ô | `PENDING` (giữ nguyên, không đoán) |
| Owner ghi "xem xét lại" / "revisit" / "cần sửa" / "chưa chốt" trong Notes | `NEEDS REVISION` |
| Owner chọn khác khuyến nghị của kiến trúc sư | Vẫn `APPROVED` theo lựa chọn của Owner; ghi rõ trong Notes |
| Lựa chọn mâu thuẫn với quyết định khác (xem bảng phụ thuộc) | `CONFLICTING` và yêu cầu Owner làm rõ |
| Chưa có phản hồi lại từ Owner | `PENDING` cho tất cả |

**Bảo toàn lịch sử:**
- AI **không xóa** lựa chọn cũ; mỗi lần cập nhật ghi vào `DECISION CHANGE LOG` ở cuối file.
- Phân biệt `Initial Choice` (lần đầu) và `Revised Choice` (lần sửa).
- Chỉ ghi ngày nếu Owner cung cấp; nếu không, ghi `Không cung cấp`.
- Không tự chuyển dự án sang `READY` chỉ vì đã có lựa chọn — vẫn phải kiểm tra blocker kỹ thuật và dependency.

---

## QUYẾT ĐỊNH

### D-01 — Ownership của Civilization

**Bối cảnh:** `User`–`WorldBase` là quan hệ 1-1 (`WorldBase.userId @unique`, `onDelete: Cascade`). Không có lời gọi `worldBase.delete` trong repo; PvP defeat reset in-place. Ba model Civilization chưa tồn tại.

**Owner Decision:**
- [ ] Option A — Civilization thuộc `User` (`userId` trên cả 3 model). Giữ tiến trình qua base reset; đúng bản chất tài khoản.
- [ ] Option B — Civilization thuộc `WorldBase` (`baseId` trên cả 3 model). Truy vấn gameplay ngắn, nhưng tiến trình gắn với căn cứ.
- [ ] Option C — Ownership tách biệt: `PlayerCivilization.userId`, research/milestone có cả `userId` và `baseId` để audit theo căn cứ.

**Owner Notes:**
[Để trống]

**Approval Status:** PENDING

**Thông tin kiến trúc (không phải lựa chọn):**
- Ưu/nhược A: bền qua reset, cascade trực tiếp từ `User`; B: dễ truy nhưng mất tiến trình nếu base thay thế; C: đầy đủ nhưng nhiều field và phức tạp hơn.
- Tác động DB: `userId` hay `baseId` trên 3 model; relation field trên `User` hoặc `WorldBase`.
- Tác động backend: API lấy `user.id` từ session; cầu nối `WorldBase.userId` cho gameplay.
- Tác động gameplay: civilization là tài khoản hay là căn cứ.
- Khuyến nghị kiến trúc sư: **Option A**.
- Mức độ: **BẮT BUỘC trước Phase 3** (ảnh hưởng trực tiếp schema/ownership).
- Ghi chú nguồn: Option C được lấy từ nghiên cứu ownership §3.2 của `PHASE2_5_AUDIT.md`, không phải quyết định mới.

---

### D-02 — PvP defeat có reset Civilization không

**Bối cảnh:** Đã xác minh `worldResearch.deleteMany({ where: { baseId } })`, clear `activeResearchKey/Level/researchCompletesAt`, tài nguyên defender về 350/250. Chưa có model Civilization để xóa.

**Owner Decision:**
- [ ] Option A — Giữ nguyên Civilization, level và milestone sau PvP defeat (chỉ reset `WorldResearch` và queue như hiện tại).
- [ ] Option B — Reset một phần: giữ nền đã chọn, nhưng reset research/milestone ở mức do Owner quy định trong Notes.
- [ ] Option C — Reset toàn bộ tiến trình Civilization sau thua trận.

**Owner Notes:**
[Để trống]

**Approval Status:** PENDING

**Thông tin kiến trúc (không phải lựa chọn):**
- Ưu/nhược A: phục hồi nhanh, đầu tư dài hạn có giá trị; B: cân bằng nhưng phải định nghĩa rõ phần reset; C: khắc nghiệt, dễ gây bỏ cuộc.
- Tác động DB: A không thêm lệnh xóa; B/C cần logic reset theo ownership.
- Tác động backend: thêm/xóa logic trong transaction PvP defeat.
- Tác động gameplay: giá trị thất bại và tốc độ phục hồi.
- Khuyến nghị kiến trúc sư: **Option A** (giữ tiến trình CivilizationWorldResearch vẫn reset như hiện tại).
- Mức độ: **BẮT BUỘC trước Phase 3** (ảnh hưởng lifecycle).
- Ghi chú nguồn: A/B/C là phần tách của phương án gốc "Giữ / Reset toàn bộ hoặc một phần" trong bảng D-02; không thêm quyết định mới.

---

### D-03 — Hoàn tài nguyên research bị hủy do PvP

**Bối cảnh:** Hiện tại PvP defeat clear pointer research nhưng **không hoàn** tài nguyên đã chi (`defenderData` đặt tài nguyên cố định 350/250, không có refund).

**Owner Decision:**
- [ ] Option A — Giữ hành vi hiện tại: không hoàn tài nguyên.
- [ ] Option B — Hoàn toàn bộ tài nguyên research đang chạy.
- [ ] Option C — Hoàn một phần tài nguyên (tỷ lệ do Owner quy định trong Notes).

**Owner Notes:**
[Để trống]

**Approval Status:** PENDING

**Thông tin kiến trúc (không phải lựa chọn):**
- Ưu/nhược A: đơn giản, tránh exploit; B/C: công bằng hơn nhưng cần ledger chống refund đôi.
- Tác động DB: B/C cần bảng ledger khóa `(attackId, userId, researchKey)` (chưa tồn tại).
- Tác động backend: thêm logic trong transaction PvP defeat; phải chặn worker research ghi level sau khi refund.
- Tác động gameplay: mất hay收回 tài nguyên đã đầu tư.
- Khuyến nghị kiến trúc sư: **Option A**.
- Mức độ: **BẮT BUỘC trước Phase 3** (ảnh hưởng backend/lifecycle).
- Ghi chú nguồn: B/C là phần tách của phương án gốc "Hoàn toàn bộ / một phần".

---

### D-04 — Phạm vi Greece research speed

**Bối cảnh:** `startWorldResearch()` dùng `RESEARCH_SPEED` để tính duration. CivilizationResearch sẽ dùng chung queue nhưng config riêng.

**Owner Decision:**
- [ ] Option A — Chỉ áp dụng cho `WorldResearch` (giữ nguyên phạm vi hiện tại).
- [ ] Option B — Áp dụng cho cả `WorldResearch` và `CivilizationResearch`.

**Owner Notes:**
[Để trống]

**Approval Status:** PENDING

**Thông tin kiến trúc (không phải lựa chọn):**
- Ưu/nhược A: an toàn, dễ cân bằng; B: đồng nhất nhưng tăng tốc phát triển Civilization.
- Tác động DB: không đổi.
- Tác động backend: thay đổi duration calc cho	type tương ứng.
- Tác động gameplay: tốc độ nghiên cứu Civilization.
- Khuyến nghị kiến trúc sư: **Option A trước**.
- Mức độ: **Có thể trì hoãn tới Phase 3C**.

---

### D-05 — Rome infantry power có ảnh hưởng PvP không

**Bối cảnh:** `calculateCounterPower()` được dùng trong 2 luồng PvP (`processWorldBaseAttacks`). Bật bonus sẽ thay đổi kết quả trận đấu.

**Owner Decision:**
- [ ] Option A — Không bật bonus infantry power của Rome (giữ disabled).
- [ ] Option B — Bật bonus infantry power, áp dụng vào tính sức mạnh PvP.

**Owner Notes:**
[Để trống]

**Approval Status:** PENDING

**Thông tin kiến trúc (không phải lựa chọn):**
- Ưu/nhược A: không đổi cân bằng PvP hiện tại; B: thêm chiều sâu nhưng thay đổi kết quả trận đấu.
- Tác động DB: không đổi.
- Tác động backend: Bonus Engine phải đọc bonus trong `calculateCounterPower`.
- Tác động gameplay: trực tiếp tới PvP.
- Khuyến nghị kiến trúc sư: **Option A (không bật)**.
- Mức độ: **Có thể trì hoãn**; bonus giữ `DISABLED` cho đến khi Owner chọn B.

---

### D-06 — Cooldown, giới hạn số lần đổi và chi phí

**Bối cảnh:** Chưa có config switching. Bonus swap theo tình huống là rủi ro cân bằng.

**Owner Decision:**
- [ ] Option A — 7 ngày cooldown / tối đa 3 lần / chi phí tài nguyên game, **không dùng A2Coin**.
- [ ] Option B — Thông số khác do Owner quy định trong Notes (bắt buộc ghi rõ cooldown, số lần, chi phí).

**Owner Notes:**
[Để trống]

**Approval Status:** PENDING

**Thông tin kiến trúc (không phải lựa chọn):**
- Ưu/nhược A: bảo thủ, chống khai thác bonus; B: linh hoạt nhưng cần con số cụ thể.
- Tác động DB: field `lastSwitchAt`, `switchCount` đã có trong schema đề xuất.
- Tác động backend: logic switch trong transaction.
- Tác động gameplay: tần suất đổi nền.
- Khuyến nghị kiến trúc sư: **Option A**.
- Mức độ: **BẮT BUỘC trước Phase 3D** (switching).

---

### D-07 — Lịch sử nghiên cứu nhiều level

**Bối cảnh:** Thiết kế hiện tại lưu `level` cao nhất + `completedAt` gần nhất (giống `WorldResearch`). Chưa có bảng history.

**Owner Decision:**
- [ ] Option A — Giữ level cao nhất + `completedAt`, không thêm bảng history.
- [ ] Option B — Thêm bảng history riêng lưu từng lần hoàn thành.

**Owner Notes:**
[Để trống]

**Approval Status:** PENDING

**Thông tin kiến trúc (không phải lựa chọn):**
- Ưu/nhược A: tối giản; B: audit đầy đủ nhưng thêm bảng + migration + logic ghi.
- Tác động DB: A giữ 3 model; B thành 4 model.
- Tác động backend: B cần upsert history trong cùng transaction.
- Tác động gameplay: khác nhau khi kiểm tra lịch sử, không đổi bonus.
- Khuyến nghị kiến trúc sư: **Option A**.
- Mức độ: **BẮT BUỘC trước Phase 3A** (schema).

---

### D-08 — Visual Variant hay Unique Building trước

**Bối cảnh:** `WORLD_BUILDING_TYPES` có 16 loại, grid placement 1 plot/ông. Unique Building cần thêm building type và gameplay effect.

**Owner Decision:**
- [ ] Option A — Visual Variant trước (chỉ đổi model/material theo Civilization, không đổi schema).
- [ ] Option B — Unique Building ngay (thêm building type có gameplay effect).

**Owner Notes:**
[Để trống]

**Approval Status:** PENDING

**Thông tin kiến trúc (không phải lựa chọn):**
- Ưu/nhược A: ít rủi ro, không đụng placement; B: gameplay mới nhưng cần schema + bonus + kiểm trùng march capacity.
- Tác động DB: A không đổi; B thêm building type/config.
- Tác động backend: A chỉ render; B thêm build/upgrade validation.
- Tác động gameplay: có/không công trình đặc trưng.
- Khuyến nghị kiến trúc sư: **Option A**.
- Mức độ: **BẮT BUỘC trước Phase 3A** (quyết định có thêm building type không).

---

### D-09 — `activeResearchStartedAt` đưa vào Phase 3A hay trì hoãn

**Bối cảnh:** Field proposed, nullable. Research vẫn chạy được chỉ với `researchCompletesAt`.

**Owner Decision:**
- [ ] Option A — Đưa `activeResearchStartedAt` vào schema ngay từ Phase 3A.
- [ ] Option B — Trì hoãn tới Phase 3E (dùng `researchCompletesAt` cho timer trước mắt).

**Owner Notes:**
[Để trống]

**Approval Status:** PENDING

**Thông tin kiến trúc (không phải lựa chọn):**
- Ưu/nhược A: đủ dữ liệu timer từ đầu; B: ít cột hơn, migration nhỏ hơn.
- Tác động DB: A thêm 1 cột nullable trên `WorldBase`.
- Tác động backend: không ảnh hưởng logic completion.
- Tác động gameplay: timer hiển thị đầy đủ hay chỉ countdown đến completesAt.
- Khuyến nghị kiến trúc sư: **Option B (trì hoãn)**.
- Mức độ: **BẮT BUỘC trước Phase 3A** (quyết định schema).

---

### D-10 — Gộp 7 màn hình UI hay giữ nguyên

**Bối cảnh:** `WorldPageClient3D.activeTab` hiện có 8 tab; thiết kế Civilization đề xuất 7 màn hình.

**Owner Decision:**
- [ ] Option A — Giữ 7 màn hình riêng biệt.
- [ ] Option B — Gộp thành 5 màn hình (Overview + Bonuses; Progress + Unique Buildings).

**Owner Notes:**
[Để trống]

**Approval Status:** PENDING

**Thông tin kiến trúc (không phải lựa chọn):**
- Ưu/nhược A: rõ ràng từng chức năng; B: ít code hơn, luồng gọn hơn.
- Tác động DB: không đổi.
- Tác động backend: không đổi.
- Tác động gameplay: cách người chơi điều hướng.
- Khuyến nghị kiến trúc sư: **Option B (gộp)**.
- Mức độ: **Có thể trì hoãn tới Phase 3E**.

---

## APPROVAL MATRIX

| Decision ID | Owner Choice | Architect Recommendation | Status | Phase 3 Impact |
|---|---|---|---|---|
| D-01 | Chưa chọn | Option A — Thuộc `User` | PENDING | Schema/ownership — chặn 3A |
| D-02 | Chưa chọn | Option A — Giữ civ sau PvP | PENDING | Lifecycle/PvP — chặn 3A/3D |
| D-03 | Chưa chọn | Option A — Không refund | PENDING | Backend/PvP — chặn 3D |
| D-04 | Chưa chọn | Option A — Chỉ WorldResearch | PENDING | Bonus engine — trì hoãn 3C |
| D-05 | Chưa chọn | Option A — Không bật PvP | PENDING | PvP balance — bonus giữ DISABLED |
| D-06 | Chưa chọn | Option A — 7 ngày / 3 lần / tài nguyên game | PENDING | Switching — chặn 3D |
| D-07 | Chưa chọn | Option A — Không thêm history | PENDING | Schema — chặn 3A |
| D-08 | Chưa chọn | Option A — Visual Variant trước | PENDING | Schema/placement — chặn 3A |
| D-09 | Chưa chọn | Option B — Trì hoãn `activeResearchStartedAt` | PENDING | Schema — chặn 3A |
| D-10 | Chưa chọn | Option B — Gộp thành 5 màn hình | PENDING | UI — trì hoãn 3E |

> Bảng này sẽ được AI cập nhật sau khi Owner gửi lại file đã chọn. Không tự động điền lựa chọn.

---

## FINAL APPROVAL GATE (TRẠNG THÁI HIỆN TẠI)

### REQUIRED DECISIONS APPROVED
Không có. (D-01, D-02, D-03, D-06, D-07, D-08, D-09 bắt buộc nhưng chưa được duyệt.)

### PENDING DECISIONS
D-01, D-02, D-03, D-04, D-05, D-06, D-07, D-08, D-09, D-10 — tất cả.

### CONFLICTING DECISIONS
Không có (chưa có lựa chọn nào để kiểm tra mâu thuẫn).

### NEEDS REVISION
Không có.

### PHASE 3 PERMITTED SCOPE
**Không có.** Phase 3A bị chặn bởi D-01, D-02, D-07, D-08, D-09. Ngoài ra, ngay cả khi Owner duyệt, vẫn phải đóng các blocker kỹ thuật B-01 (guard chống giảm level) và B-02 (P2002 reward ledger) trong thiết kế Phase 3C; không tự chuyển dự án sang `READY` chỉ vì có lựa chọn.

---

## QUY TẮC KIỂM TRA MÂU THUẬN / PHỤ THUỘC (AI ÁP DỤNG KHI ĐỌC LẠI FILE)

| Tổ hợp lựa chọn | Cách xử lý |
|---|---|
| D-01 = Option B (thuộc `WorldBase`) + D-02 = Option C (reset toàn bộ) | Đánh dấu `CONFLICTING`: cần Owner làm rõ "reset toàn bộ" có xóa luôn ownership/model không |
| D-01 = Option C (tách biệt) + D-08 = Option B (Unique Building ngay) | Cảnh báo phụ thuộc: cần định nghĩa Unique Building thuộc User hay base trước khi migrate |
| D-03 = Option B/C (refund) + D-02 = Option A (giữ civ) | Không mâu thuẫn, nhưng bắt buộc thiết kế ledger chống refund đôi |
| D-08 = Option B + D-05 = Option B | Cảnh báo: cả bonus passive lẫn Unique Building có thể cùng tác động một chỉ số; cần cap cộng dồn rõ |
| D-04 = Option B + D-07 = Option A | Không mâu thuẫn; ghi rõ research speed áp dụng cho cả queue dùng chung |
| D-09 = Option A (thêm cột ngay) + D-10 = Option B (gộp UI) | Không mâu thuẫn; cột nullable không bắt UI dùng ngay |
| Bất kỳ ô nào chọn >1 hoặc 0 ô | Giữ `PENDING`, không đoán |

---

## TÁC ĐỘNG KHI OWNER GỬI LẠI FILE (AI PHẢI BÁO CÁO)

1. **Đã duyệt:** liệt kê Decision ID + phương án được chọn.
2. **Còn chờ:** liệt kê Decision ID vẫn `PENDING`.
3. **Cần xem xét lại:** liệt kê Decision ID `NEEDS REVISION` / `CONFLICTING` kèm lý do.
4. **Cập nhật Approval Matrix:** điền `Owner Choice` và `Status`.
5. **Phân tích tác động:** schema (model/field/relation), backend (API/transaction/bonus), gameplay (PvP/switch/research), migration (additive hay cần bảng mới).
6. **Phase 3 được phép tiếp tục:** chỉ liệt kê các sub-phase mà mọi dependency đã `APPROVED` và blocker kỹ thuật đã có hướng xử lý; nếu còn blocker, ghi rõ `BLOCKED` thay vì `READY`.

---

## DECISION CHANGE LOG

> AI chỉ **thêm** dòng mới ở đây; không xóa hoặc sửa dòng cũ.

| Ngày (do Owner cung cấp) | Decision ID | Initial Choice | Revised Choice | Trạng thái mới | Ghi chú |
|---|---|---|---|---|---|
| Chưa có | — | — | — | — | Chưa có phản hồi từ Owner; tất cả quyết định ở trạng thái ban đầu `PENDING`. |

---

## TỰ KIỂM TRA

- Giữ đúng 10 quyết định D-01 … D-10; không thêm/xóa quyết định.
- Mỗi quyết định có Owner Decision, Owner Notes trống và Approval Status `PENDING`.
- Không tự đặt ngày phê duyệt; không tự suy diễn lựa chọn.
- Option C chỉ được dùng cho các quyết định có third option trong nghiên cứu (D-01, D-02, D-03); các quyết định còn lại chỉ có A/B.
- Không triển khai code, không sửa schema, không tạo migration, không thay đổi database.
- Không tự chuyển dự án sang `READY`.
