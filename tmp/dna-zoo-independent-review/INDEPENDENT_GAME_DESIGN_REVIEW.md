# INDEPENDENT_GAME_DESIGN_REVIEW.md

## DNA ZOO — Đánh giá thiết kế độc lập (Concept Audit)

> **Vai trò:** Nhóm phản biện độc lập (Game Design, Systems/Economy, Art, Tech Art, UX, Production, Audit).  
> **Phạm vi:** Chỉ đọc/đánh giá tài liệu concept. Không sửa tài liệu gốc. Không code/prototype. Không sửa A2OJ.  
> **Nguồn đánh giá:** 10 tài liệu trong `tmp/dna-zoo-design/` + quan sát tối thiểu repo A2OJ (`package.json`, `README.md`, danh sách `src/app/*`).

---

## 1. Kết luận tổng thể

**Kết luận: ACCEPT WITH CONDITIONS**

Concept DNA ZOO **có tiềm năng** (REASONED): fantasy "ghép DNA để khám phá sinh vật + sở thú trưng bày" dễ hiểu, hợp web casual, có điểm khác biệt vừa đủ so với zoo/collection thuần. Tuy nhiên, concept hiện tại **chưa đủ chín để Owner chốt toàn bộ D1–D10** vì còn 5 lỗ hổng lớn: (1) vòng lặp quyết định người chơi còn mờ, (2) hệ kinh tế/nguồn DNA chưa đóng vòng, (3) vai trò sở thú chưa tạo gameplay thật, (4) quyết định 2.5D đang bị "thiên kiến khuyến nghị" dù chưa có evidence sản xuất, (5) MVP hơi ôm nhiều hạng mục nhưng thiếu định nghĩa "vertical slice có thể playtest".

## 2. Điểm mạnh đáng giữ

| Điểm mạnh | Vì sao đáng giữ | Phân loại |
|---|---|---|
| Fantasy lõi rõ: "DNA fusion -> discovery -> zoo showcase" | Dễ truyền đạt trong 1 câu, hợp audience học sinh/casual | REASONED |
| Tư duy anti-RNG thuần (trait/compatibility/codex hint) | Đúng hướng để tránh cảm giác xổ số vô nghĩa | REASONED |
| Đại Thú như mục tiêu milestone | Tạo đỉnh cảm xúc và mục tiêu dài hạn | REASONED |
| Nhận thức scope web/A2OJ | Có ý thức tách module, lazy-load, không nối reward học tập mặc định | VERIFIED (có trong docs) / REASONED |
| 10 tài liệu có cấu trúc quyết định Owner | Giúp chuyển sang quyết định có kiểm soát | VERIFIED |

## 3. Vấn đề lớn nhất (ưu tiên xử lý)

1. **Core loop chưa chứng minh "meaningful decision"** (Critical). Chọn 2 DNA + xem kết quả có nguy cơ thành "thử hết combo". 
2. **Economy & DNA acquisition loop chưa đóng** (Critical). Không rõ nhịp cấp DNA, chi phí fusion, sink/source, và lý do quay lại ngày 2.
3. **Zoo chưa có gameplay role đủ mạnh** (Major). Hiện nghiêng "inventory có hình".
4. **Visual decision chưa có bằng chứng sản xuất** (Major). 2.5D hợp lý trên giấy nhưng cần so sánh theo năng lực asset thực tế.
5. **MVP chưa được cắt thành vertical slice kiểm chứng giả thuyết** (Major).

## 4. Trả lời câu hỏi kết luận bắt buộc

### 4.1. Concept hiện tại có tiềm năng không?
**Có tiềm năng ở mức concept** (REASONED). Tiềm năng đến từ fantasy discovery + collection + zoo showcase. Chưa phải concept "đã chắc chắn fun" vì chưa có playtest/economy sim/prototype.

### 4.2. Gameplay nào đáng giữ nhất?
**Đáng giữ nhất: Fusion-first discovery với luật trait đọc được + Codex hint + Titan discovery chain.** (REASONED)  
Không đáng giữ nguyên hiện trạng: "zoo management" đang quá mờ; cần nâng thành "zoo goals/contracts" nhẹ hoặc giữ thật nhỏ nhưng có mục tiêu.

### 4.3. Điểm yếu lớn nhất là gì?
**Điểm yếu lớn nhất: người chơi chưa có quyết định chiến lược rõ ràng ngoài việc thử combo.** Nếu không sửa, game sẽ nhanh nhàm sau 20–40 phút. (REASONED, ASSUMPTION về retention do chưa playtest)

### 4.4. Phương án 2D/2.5D/3D nào thực sự phù hợp?
**Phù hợp nhất cho MVP: 2D (ưu tiên tốc độ/content) hoặc 2D+fake-depth/parallax (2D có chiều sâu)**.  
**2.5D isometric** là phương án tốt nếu team có art discipline và muốn "cảm giác sở thú" mạnh hơn, nhưng **không nên chốt vội**.  
**3D full** không phù hợp MVP. (REASONED; chi tiết bảng trọng số ở `VISUAL_DIRECTION_DECISION_REVIEW.md`)

### 4.5. Art direction nào nên được ưu tiên?
Ưu tiên **A "Whimsical Bio-Lab"** cho MVP, nhưng phải bổ sung "signature" để tránh generic cute mobile. Biến thể **A+C (Bio-Lab trong công viên sinh thái kỳ ảo)** là hướng mở rộng tốt nếu style bible được kiểm soát. (REASONED)

### 4.6. MVP nên thay đổi ra sao?
Giữ core fusion/codex/save, nhưng cắt/bẻ lại thành **vertical slice 1 biome + 8–10 DNA + 12–18 discoveries + 0–1 Titan tiến trình**; thêm hệ thống "zoo contract/appeal goal" rất nhỏ để tạo mục tiêu; làm rõ duplicate->shard và DNA acquisition. (REASONED)

### 4.7. Owner cần quyết định điều gì trước tiên?
Thứ tự: **D1 (trụ cột gameplay) → D4 (fusion luôn có giá trị?) → D10 (MVP slice) → D2 (visual mode theo năng lực team) → D3 (art) → D7 (tích hợp A2OJ hay tách)**. D8 nên chốt sớm theo hướng "không nối reward học tập ở MVP". (REASONED)

## 5. Điều kiện để chuyển sang bước tiếp theo

Chỉ nên chuyển sang Owner Decision Workshop / detailed design khi hoàn thành các điều kiện:
- Có spec 1 trang cho **core decision loop** (người chơi quyết định gì trước/sau khi bấm Fuse?).
- Có sơ đồ **economy loop** (nguồn DNA/Coins/RP, sink, nhịp quay lại).
- Có quyết định rõ **duplicate/byproduct**.
- Có quyết định **visual mode theo constraint team thật** (không chỉ sở thích thẩm mỹ).
- Có **vertical slice MVP** kiểm chứng được trong playtest giấy/prototype nội bộ (không cần code public).

## 6. Nhận định phân loại

- **VERIFIED:** 10 tài liệu concept tồn tại; A2OJ là Next.js app có routes gồm `chess`, `battle`, `gacha`, `world`...; `package.json` có `three`, `@react-three/fiber`, `@react-three/drei`; repo có AGENTS rule Next.js.
- **REASONED:** Các đánh giá về fun/retention/scope/production risk dựa trên nội dung tài liệu và thực tiễn thiết kế game web casual.
- **ASSUMPTION:** Audience chính là học sinh A2OJ; team sản xuất nhỏ/vừa; không có budget art 3D lớn; thiết bị người chơi có máy yếu.
- **UNKNOWN:** Năng lực art/engineering thực tế của team; ngân sách; thời gian; mức ưu tiên DNA ZOO trong A2OJ; dữ liệu hành vi học sinh.
