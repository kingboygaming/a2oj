# ZOO_MANAGEMENT_DESIGN.md

## DNA ZOO — Thiết kế quản lý sở thú (Draft)

> **Trạng thái:** Draft khám phá.  
> **Câu hỏi trung tâm:** Quản lý sở thú là gameplay chính hay nền hỗ trợ cho DNA fusion?

---

## 1. Kết luận đề xuất

**Đề xuất (PENDING):** Zoo Management là **hệ thống nền hỗ trợ quan trọng** ở MVP, không phải simulation chính.

Lý do:
- DNA fusion là điểm khác biệt của concept.
- Management quá sâu sẽ đẩy scope sang tycoon/sim, khó MVP web.
- Nhưng nếu không có zoo, game mất fantasy "sở thú" và nơi để sinh vật có ý nghĩa.

Mô hình phù hợp: **Showcase + Light Management + Progression Gate**.

## 2. Vai trò của sở thú trong trải nghiệm

| Vai trò | Người chơi cảm nhận | Cơ chế |
|---|---|---|
| Showcase | "Đây là bộ sưu tập của mình" | Đặt sinh vật vào khu trưng bày |
| Progression | "Sở thú lớn hơn = mở được thứ mới" | Mở slot/khu vực bằng Coins/RP |
| Economy nhẹ | "Sinh vật tạo tài nguyên" | Income theo thời gian/mốc |
| Context cho fusion | "Mình cần biome phù hợp" | Habitat match/fusion unlock |
| Emotional anchor | Sinh vật có "nhà" | Idle behavior, trang trí nhẹ |

## 3. Cấu trúc sở thú

### 3.1. Zoo layout

Đề xuất cấu trúc theo khu (zone/biome):

```text
Zoo
├─ Entrance / Hub
├─ Biome Zone A (Forest)
├─ Biome Zone B (Coast/Desert/...)
├─ Research Lab (Fusion)
├─ Storage / Nursery
└─ Titan Exhibit (late game)
```

### 3.2. Khu vực sinh sống (Habitats)

Mỗi habitat có:
- Biome type.
- Số slot sinh vật.
- Yêu cầu mở khóa.
- Mức comfort cho từng loại sinh vật.
- Decoration slots (optional).

| Habitat | Phù hợp cho | Ghi chú MVP |
|---|---|---|
| Forest Enclosure | Nature, Plant-beast | Có |
| Rocky/Desert Enclosure | Earth, Armored | Có |
| Aqua/Coast Enclosure | Water | Có/Optional |
| Sky Aerie | Air, Wing | Future/Optional |
| Titan Sanctuary | Đại Thú | Có nếu có Đại Thú |

## 4. Quản lý sinh vật

### 4.1. Hành động quản lý cơ bản

| Hành động | Mô tả | MVP |
|---|---|---:|
| Place | Đặt sinh vật vào habitat | Có |
| Move | Chuyển sinh vật giữa habitat/storage | Có |
| Store | Cất vào storage | Có |
| Rename | Đặt tên cá nhân | Optional |
| View info | Xem trait, rarity, lore, income | Có |
| Feed/Care | Tương tác chăm sóc nhẹ | Optional (có thể chỉ cosmetic) |
| Release/Convert | Đổi sinh vật trùng thành shard/resource | Có (nếu có duplicate) |

### 4.2. Giới hạn số lượng

Cần giới hạn để tạo quyết định và kiểm soát performance:

- Mỗi habitat có slot giới hạn.
- Storage có giới hạn (mở rộng bằng Coins).
- Sở thú có cap theo level.

**PENDING:** cap cụ thể. Nguyên tắc: đủ rộng để vui, không vô hạn gây lag/loãng mục tiêu.

### 4.3. Nhu cầu sinh vật (Comfort)

Đề xuất hệ thống comfort đơn giản 3 mức: **Good / OK / Poor**.

Comfort ảnh hưởng bởi:
- Đúng biome.
- Không quá đông.
- Có decoration cơ bản phù hợp (optional).

Ảnh hưởng:
- Good: income/appeal bình thường hoặc +bonus nhỏ.
- OK: bình thường.
- Poor: giảm nhẹ income/appeal, có icon nhắc nhở.

Không dùng hệ "đói/chết" phức tạp cho MVP (tránh stress và maintenance nặng).

## 5. Zoo economy (nhẹ)

### 5.1. Nguồn thu

| Nguồn | Điều kiện | Loại |
|---|---|---|
| Creature income | Sinh vật đang đặt trong habitat | Coins/RP nhỏ theo chu kỳ |
| Discovery reward | Lần đầu khám phá sinh vật | RP/Coins |
| Mission reward | Hoàn thành nhiệm vụ | Coins/RP/DNA |
| Visitor tickets (optional) | Zoo appeal đủ cao | Coins |

### 5.2. Chi phí

| Hạng mục | Tài nguyên |
|---|---|
| Mở habitat slot | Coins |
| Mở biome mới | Coins + điều kiện khám phá |
| Nâng Lab | RP |
| Mua DNA pack | RP/Coins |
| Mở storage | Coins |

### 5.3. Appeal / Zoo Rating

`Zoo Appeal` là chỉ số tổng hợp đơn giản:
- Số sinh vật trưng bày.
- Độ hiếm.
- Habitat match.
- Có Đại Thú hay không.
- Decoration (future).

Appeal dùng để:
- Mở khóa khu mới.
- Tăng visitor income (nếu có).
- Hiển thị progression.

## 6. Khách tham quan (Visitors) — có nên có?

### Phương án

| Phương án | Mô tả | MVP |
|---|---|---:|
| Không có visitor | Chỉ quản lý + collection | Có thể |
| Visitor abstract | Chỉ có chỉ số appeal/ticket income | Có (nhẹ) |
| Visitor NPC đi lại | NPC đi trong sở thú, phản ứng sinh vật | Không |
| Visitor requests/contracts | Khách đưa nhiệm vụ | Future |

**Khuyến nghị:** MVP dùng **visitor abstract** (appeal -> income). Không mô phỏng NPC đi lại để tránh cost art/perf.

## 7. Tương tác với sinh vật

Tương tác nên rẻ nhưng tạo cảm xúc:

- Click/tap sinh vật: reaction animation + sound cue (optional).
- Mở info card: trait, DNA nguồn, ngày khám phá.
- "Favorite" sinh vật để ghim ngoài khu trưng bày chính.
- Ảnh/chụp card sinh vật (future/social PENDING).

Không cần minigame chăm sóc phức tạp ở MVP.

## 8. Mở rộng sở thú

### Progression mở khóa

| Milestone | Mở khóa |
|---|---|
| Bắt đầu | 1 habitat nhỏ + Lab tier 1 |
| 5 discoveries | Habitat slot + DNA pack |
| 10 discoveries | Biome thứ 2 |
| First rare/mutant | Lab upgrade |
| Titan progress 50% | Titan Sanctuary blueprint |
| First Đại Thú | Titan Sanctuary active |

*Chỉ là ví dụ nhịp.*

## 9. UI/UX quản lý sở thú (nguyên tắc)

- Nhìn thấy được sinh vật đang ở đâu ngay.
- Chuyển Lab <-> Zoo <-> Codex trong 1–2 click.
- Không bắt người chơi đi qua nhiều menu để làm 1 hành động.
- Mỗi habitat hiển thị rõ: slot, comfort, income, biome.
- Drag-drop hoặc tap-to-place đều được, nhưng phải có cách dùng trên mobile/touch.

## 10. Đánh giá độ phức tạp

| Hệ thống | Giá trị | Độ phức tạp | MVP |
|---|---:|---:|---:|
| Habitat slots | Cao | Thấp | Có |
| Comfort match | Trung bình | Thấp | Có |
| Income tick | Cao | Thấp | Có |
| Visitor abstract | Trung bình | Thấp | Có |
| Decoration grid | Trung bình | Trung bình | Optional |
| Visitor NPC simulation | Thấp cho MVP | Cao | Không |
| Zoo tycoon sâu (staff, pathfinding) | Thấp cho concept này | Rất cao | Không |

## 11. Rủi ro & giảm thiểu

| Rủi ro | Giảm thiểu |
|---|---|
| Zoo trở thành bảng menu | Có map/zones trực quan, sinh vật idle |
| Quản lý quá nặng | Bỏ hunger/stress phức tạp, dùng comfort 3 mức |
| Player bị kẹt vì thiếu slot | Cho storage cơ bản + nhiệm vụ mở slot sớm |
| Quá nhiều tài nguyên | Chỉ Coins + RP ở MVP |

## 12. Quyết định cần Owner chốt

- Zoo management là support hay main?
- Có visitor NPC hay chỉ abstract?
- Có cơ chế care/hunger không?
- Có cho sinh vật "chết"/mất không? (khuyến nghị: **không**)
- Có trang trí tự do (grid decoration) ở MVP không?
